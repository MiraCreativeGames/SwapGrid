(() => {
  const theme = globalThis.gameTheme;
  const objects = theme.stalls.flat();
  if (new Set(objects).size !== objects.length || objects.some(id => !theme.foods[id]) ||
      theme.scenes.length !== theme.stalls.length || new Set(theme.collection).size !== 12 ||
      theme.collection.some(id => !objects.includes(id)) ||
      theme.firstLevelExtras.some(id => !objects.includes(id) || theme.stalls[0].includes(id))) {
    throw new Error('Invalid theme configuration: ' + theme.id);
  }

  const opening = [[30,60],[36,70],[45,80],[54,90],[63,95],[72,105],[81,110],[90,120],[102,130],[114,140]];
  const preserved = ['curLevel', 'passRewardedArr'];
  const archived = ['unlockedCollectArr', 'unlockedDecs', 'curUseDec', 'unlockedHome', 'rankData'];
  const prefix = theme.id + ':';
  const versionKey = prefix + 'saveVersion';
  const parse = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return fallback;
    }
  };
  const count = (value, fallback) => Number.isSafeInteger(value) && value >= 0 ? value : fallback;
  const store = (key, value) => localStorage.setItem(prefix + key, JSON.stringify(value));
  const itemId = id => {
    const index = theme.collection.indexOf(id);
    return index === -1 ? null : index + 4;
  };
  function migrate() {
    if (parse(versionKey, 0) >= 1) return;
    const old = Object.fromEntries([...preserved, ...archived, 'itemDic'].map(key => [key, parse('zxz_' + key, null)]));
    if (theme.id === 'night-market') {
      store('legacy', Object.fromEntries([...archived, 'itemDic'].map(key => [key, old[key]])));
      store('curLevel', Math.max(1, count(old.curLevel, 1)));
      const milestones = Array.isArray(old.passRewardedArr) ? old.passRewardedArr : [];
      const claimed = [];
      while (claimed.length < 7 && milestones.includes(claimed.length)) claimed.push(claimed.length);
      store('passRewardedArr', claimed);
      store('itemDic', Object.fromEntries([0, 1, 2, 3].map(key => [key, count(old.itemDic?.[key], key ? 1 : 0)])));
      for (const key of Object.keys(localStorage).filter(key => /^zxz_.*(bgm|sfx|vibrat)/i.test(key))) {
        const value = parse(key, null);
        if ([0, 1, true, false].includes(value)) store(key.slice(4), Number(value));
      }
    }
    localStorage.setItem(versionKey, '1');
  }

  let run = 0;
  let recordedRun = 0;
  const tips = [
    '点三份同款小吃即可消除', '先点堆在表面的小吃', '留意暂存栏的七个格子',
    '冰袋可以暂停倒计时', '摊主帮找可以凑齐一组', '打包盒可以清空暂存栏',
    '先处理已经入槽的小吃', '留一格给新出现的小吃', '适时用道具腾出空间', '完成本关可领取首档奖励',
  ];
  globalThis.gameBase = {
    migrate,
    configure(levels) {
      opening.forEach(([objects, time], index) => {
        const group = objects / 3;
        Object.assign(levels[index], { group, pigGroup: 0, pairGroup: Math.ceil(group * .8), time });
      });
    },
    generate(items, level, group, stagger, intro) {
      const index = (level - 1) % theme.stalls.length;
      const extras = intro ? theme.firstLevelExtras : theme.stalls[(index + 1) % theme.stalls.length].slice(0, 4);
      const ids = [...theme.stalls[index], ...extras];
      const candidates = ids.map(id => items[id]);
      if (candidates.some(item => !item)) throw new Error('Missing collision or sprite item for ' + ids.join(','));
      const shuffle = array => {
        for (let i = array.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
      };
      const triples = [];
      let pool = [];
      for (let i = 0; i < group; i++) {
        if (!pool.length) pool = shuffle(candidates.slice());
        const item = pool.pop();
        triples.push([item, item, item]);
      }
      if (intro) return shuffle(triples.flat());
      const ordered = triples.slice(0, stagger);
      const mixed = shuffle(triples.slice(stagger).flat());
      return triples.flatMap((_, index) => (index % 2 === 0 && ordered.length) || !mixed.length
        ? (ordered.shift() ?? []) : mixed.splice(0, 3));
    },
    scene(index) { return theme.scenes[index] ?? theme.scenes[0]; },
    itemId,
    collectionItems(items, collectionType, iconBundle) {
      theme.collection.forEach((id, index) => {
        items[index + 4] = { id: index + 4, name: theme.foods[id], type: collectionType,
          bundle: iconBundle, icon: 'ball/' + theme.collectionFrames[index] };
      });
      return items;
    },
    startRun() { run++; },
    record(mode, level, result) {
      if (recordedRun === run) return;
      recordedRun = run;
      const previous = this.records();
      if (result === 'win' && mode === 'challenge') previous.challenges++;
      if (result === 'win' && mode === 'normal') previous.highest = Math.max(previous.highest, level);
      previous.recent.unshift({ mode, level, result });
      previous.recent = previous.recent.slice(0, 10);
      store('records', previous);
    },
    records() {
      const value = parse(prefix + 'records', {});
      return { highest: count(value.highest, Math.max(0, parse(prefix + 'curLevel', 1) - 1)),
        challenges: count(value.challenges, 0), recent: Array.isArray(value.recent) ? value.recent : [] };
    },
    read(value, fallback) {
      try { return value == null ? fallback : JSON.parse(value); }
      catch (error) { if (error instanceof SyntaxError) return fallback; throw error; }
    },
    tip(level) {
      const text = tips[level - 1];
      const key = 'tutorial:' + level;
      if (!text || parse(prefix + key, false)) return null;
      store(key, true);
      return text;
    },
    openRecords() {
      const records = this.records();
      showDialog('闯关记录', [
        '最高已通关 ' + records.highest + ' 关 · 完成挑战 ' + records.challenges + ' 次',
        ...records.recent.map(entry => (entry.mode === 'normal' ? '开摊' : '限时挑战') +
          ' · 第 ' + entry.level + ' 关 · ' + (entry.result === 'win' ? '通关' : '收摊')),
        ...(records.recent.length ? [] : ['暂无结算记录']),
      ], [['关闭', 'close']]);
    },
    async openPuzzle() {
      let index = 0;
      const progress = parse(prefix + 'unlockedHome', {});
      for (;;) {
        const puzzle = theme.puzzles[index];
        const revealed = progress[index] ?? [];
        const available = index === 0 || progress[index - 1]?.length === 9;
        const grid = document.createElement('div');
        grid.className = 'theme-puzzle';
        for (let tile = 0; tile < 9; tile++) {
          const piece = document.createElement('div');
          if (revealed.includes(tile)) {
            piece.style.backgroundImage = 'url("' + puzzle.image + '")';
            piece.style.backgroundPosition = (tile % 3) * 50 + '% ' + Math.floor(tile / 3) * 50 + '%';
          }
          grid.append(piece);
        }
        const actions = [['关闭', 'close']];
        if (index > 0) actions.unshift(['上一幅', 'previous']);
        if (index + 1 < theme.puzzles.length) actions.unshift(['下一幅', 'next']);
        if (available && revealed.length < 9 && ItemMgr.getCnt(0) >= 1111) actions.unshift(['解锁一块', 'unlock']);
        const action = await showDialog('夜市拼图 · ' + puzzle.name, [
          revealed.length + ' / 9 · 摊位币 ' + ItemMgr.getCnt(0),
          available ? (revealed.length === 9 ? '已拼齐' : '解锁一块需 1,111 币') : '先拼齐上一幅',
          grid,
        ], actions);
        if (action === 'close' || !action) return;
        if (action === 'previous') index--;
        if (action === 'next') index++;
        if (action === 'unlock' && ItemMgr.getCnt(0) >= 1111) {
          const remaining = Array.from({ length: 9 }, (_, tile) => tile).filter(tile => !revealed.includes(tile));
          const piece = remaining[Math.floor(Math.random() * remaining.length)];
          ItemMgr.updateItem(0, -1111);
          progress[index] = [...revealed, piece];
          store('unlockedHome', progress);
          AudioMgr.constructor.playSfx('a家园解锁');
        }
      }
    },
    demoAd(placement) {
      if (document.querySelector('.theme-dialog[open]')) return Promise.resolve(false);
      const labels = { revive: '续摊', get_skill: '领取道具', reward_double: '奖励翻倍',
        gashapon_free_two: '扭蛋双抽', win_multi_coin: '结算翻倍' };
      return showDialog('演示广告', [labels[placement] ?? '领取奖励'],
        [['完成播放', 'complete'], ['取消', 'cancel'], ['模拟失败', 'failure']])
        .then(action => { if (action === 'failure') throw new Error('Demo ad unavailable'); return action === 'complete'; });
    },
  };
  function showDialog(title, lines, actions) {
    const dialog = document.createElement('dialog');
    dialog.className = 'theme-dialog';
    const heading = document.createElement('h2');
    heading.textContent = title;
    dialog.append(heading);
    for (const line of lines) {
      if (line instanceof Node) {
        dialog.append(line);
        continue;
      }
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      dialog.append(paragraph);
    }
    const form = document.createElement('div');
    form.className = 'theme-dialog-actions';
    for (const [label, action] of actions) {
      const button = document.createElement('button');
      button.textContent = label;
      button.type = 'button';
      button.addEventListener('click', () => dialog.close(action));
      form.append(button);
    }
    dialog.append(form);
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve(dialog.returnValue);
      }, { once: true });
      dialog.showModal();
    });
  }
  gameBase.migrate();
  document.title = theme.title;
})();
