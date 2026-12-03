import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const target = fileURLToPath(new URL('../assets/main/index.js', import.meta.url));
const original = fs.readFileSync(target, 'utf8');
const lines = original.split('\n');
function edit(module, transform, revision = module) {
  const prefix = 'System.register("chunks:///_virtual/' + module + '.ts",';
  const index = lines.findIndex(line => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing module ' + module);
  const tag = '/* game-base:' + revision + ' */';
  if (!lines[index].includes(tag)) lines[index] = transform(lines[index]) + tag;
}
function replace(line, before, after) {
  const parts = line.split(before);
  if (parts.length !== 2) throw new Error('Unexpected bundle code: ' + before);
  return parts.join(after);
}
function section(line, start, end, value) {
  const from = line.indexOf(start);
  const to = line.indexOf(end, from + start.length);
  if (from < 0 || to < 0 || line.indexOf(start, from + 1) >= 0) throw new Error('Unexpected section ' + start);
  return line.slice(0, from) + value + line.slice(to);
}

edit('GameMgr', line => {
  line = section(line, 'i.generateBallData=function', 'i.printBallData=function',
    'i.generateBallData=function(group,featured,stagger){this.ballData=gameBase.generate(M,this.GameLevelId,group,stagger,this.Mode===d.Normal&&this.CurLevel===1)},');
  return replace(line, 'var stall=nightMarketStall(this.GameLevelId);for(var pair of [["Bg","bg"],["BottomBg","dk"]])',
    'var stall=gameBase.scene(Number(localStorage.getItem(gameTheme.id+":curUseDec")));for(var pair of [["Bg",stall.background],["BottomBg",stall.counter]])')
    .replace('pair[1]+stall.index', 'pair[1]')
    .replace('y.Is_Test_Level=!1,this.ballData=[]', 'gameBase.startRun(),y.Is_Test_Level=!1,this.ballData=[]')
    .replace('var e=0,t=null;if(y.Is_Test_Level)', 'gameBase.configure(S);var e=0,t=null;if(y.Is_Test_Level)');
});
edit('StorageUtil', line => replace(line, 'return"zxz_"+t', 'return gameTheme.id+":"+t')
  .replaceAll('a?JSON.parse(a):', 'a?gameBase.read(a,e):'));
edit('CfgItem', line => {
  const open = line.indexOf('e("CfgItem",[');
  const close = line.indexOf(']);', open);
  if (open < 0 || close < 0) throw new Error('Missing item table');
  return replace(line, line.slice(open, close + 2),
    line.slice(open, close + 2).replace('e("CfgItem",[', 'e("CfgItem",gameBase.collectionItems([').replace(/\]\)$/, '],o.Collection,i.Icon))'));
});
edit('Stage', line => replace(replace(line,
  'H.isType(l,z.Pig))){var c=l-71;W.add(c),F.playSfx("a抓到猪音效")}',
  'gameBase.itemId(l)!==null)){var c=gameBase.itemId(l);if(!W.has(c))W.add(c),F.playSfx("a抓到猪音效")}'),
  'H.isType(i,z.Pig)){var c=i-71;W.add(c),F.playSfx("a抓到猪音效")}',
  'gameBase.itemId(i)!==null){var c=gameBase.itemId(i);if(!W.has(c))W.add(c),F.playSfx("a抓到猪音效")}')
  .replace('M.Active=!1,P.open(x.Game),', 'M.Active=!1,P.open(x.Game),T.Mode===w.Normal&&(function(tip){if(tip)P.open(x.Toast,tip)})(gameBase.tip(T.CurLevel)),'));
edit('DecItem', line => replace(line, '"累计捕捉"+t+"/"+i+"只猪"', '"招牌菜 "+t+"/"+i+" 道"'));
edit('UIWin', line => replace(line, 'this.isProcessing=!1,b.stopBgm()', 'gameBase.record("normal",v.CurLevel,"win"),this.isProcessing=!1,b.stopBgm()'));
edit('UISuperWin', line => replace(line, 'p.Pause=!0,this.coinItem', 'gameBase.record("challenge",2,"win"),p.Pause=!0,this.coinItem'));
edit('UIFail', line => replace(line, 's.stopBgm(),s.playSfx', 'gameBase.record(c.Mode===0?"normal":"challenge",c.GameLevelId,"loss"),s.stopBgm(),s.playSfx'));
edit('UIMain', line => replace(line, 'r.onBtnRankClick=function(){this.open(u.Rank)}', 'r.onBtnRankClick=function(){gameBase.openRecords()}'));
edit('PassRewardMgr', line => replace(line, 'r.getReward=function(){var r=', 'r.getReward=function(){if(this.isAllGet()||!this.canGetReward())return;var r='));
edit('UIPassReward', line => replace(line, 'this.lbProgress.string=i+"/"+r', 'this.lbProgress.string=i+"/"+r+" · "+b.CurData.coinCnt+" 币 · "+b.CurData.skillCnt+" 道具"'));
edit('PlatformAdapter', line => section(line, 'e.showRewardedAd=function', 'e.showInterstitial=function',
  'e.showRewardedAd=function(placement){return gameBase.demoAd(placement)},'));
edit('UIGashapon', line => {
  const fn = 'function roll(){var x=v.getRandReward();if(x.itemId>=4&&I.getCnt(x.itemId)>0)return {itemId:0,cnt:100};return x}';
  return replace(line.replaceAll('v.getRandReward()', 'roll()'), 'var s=n.prototype;', 'var s=n.prototype;' + fn);
});
edit('UIMain', line => replace(line,
  'r.onBtnHomeClick=function(){this.close(),this.open(u.Home)}',
  'r.onBtnHomeClick=function(){gameBase.openPuzzle().finally(()=>this.coinItem.init(C.CurCoin))}'), 'home-puzzle');
edit('CollectItem', line => replace(line,
  'this.btn.interactable=r&&(a||o)', 'this.btn.interactable=r'), 'collection-details');
edit('Stage', line => replace(line,
  '!T.Pause&&this.ballBox.IsEmpty)switch',
  '!T.Pause&&this.ballBox.IsEmpty&&!this.ballBox.waitBalls.length&&!T.ballData.length&&!T.curIdArr.length)switch'), 'settlement-queue');

const result = lines.join('\n');
new Function(result);
if (process.argv.includes('--check')) {
  if (result !== original) throw new Error('Bundle wiring needs to be applied');
} else if (result !== original) fs.writeFileSync(target, result);
