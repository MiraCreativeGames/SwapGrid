import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(fs.readFileSync(root + 'assets/audio/config.json', 'utf8'));
const rate = 24000;
const music = [
  [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 76, 74, 72],
  [72, 76, 79, 81, 79, 76, 74, 76, 74, 77, 81, 84, 81, 79, 77, 74],
];
const effects = {
  btnClick: [72], 'a倒计时': [81, 81], 'a通关失败': [67, 64, 60],
  'a摇晃扭蛋': [65, 74, 69, 77, 72], 'a通关成功': [72, 76, 79, 84],
  'a合并': [74, 79, 86], 'a移出道具': [72, 67, 64], 'a冰冻道具': [84, 88, 91],
  'a抓到猪音效': [79, 83, 88], 'a获得金币1': [81, 84, 88],
  'a家园解锁': [67, 74, 79, 84], 'a消除': [72, 81],
  '点击消除物': [69], '点猪的音效': [72, 76], 'a获得金币': [76, 84],
};

function clip(notes, step, loops, accompaniment) {
  const buffer = Buffer.alloc(Math.round(notes.length * step * rate) * 2);
  const beat = Math.round(step * rate);
  for (let i = 0; i < buffer.length / 2; i++) {
    const index = Math.floor(i / beat) % notes.length;
    const time = (i % beat) / rate;
    const freq = 440 * 2 ** ((notes[index] - 69) / 12);
    const sin = hz => Math.sin(2 * Math.PI * hz * time);
    const envelope = Math.min(1, time / .008) * Math.exp(-time * 10) * Math.min(1, Math.max(0, step - time) / .015);
    const lead = (sin(freq) + .29 * sin(freq * 2) + .08 * sin(freq * 3)) * envelope;
    const bass = accompaniment ? (sin(freq / 4) + .2 * sin(freq / 2)) * envelope * .46 : 0;
    const sample = lead * (loops ? .15 : .32) + bass * .14;
    buffer.writeInt16LE(Math.round(sample * 32767), i * 2);
  }
  return buffer;
}

for (const [index, [name]] of Object.entries(config.paths)) {
  const dirname = config.uuids[index].slice(0, 2);
  const directory = root + 'assets/audio/native/' + dirname;
  const files = fs.readdirSync(directory).filter(file => file.endsWith('.mp3'));
  if (files.length !== 1) throw new Error('Ambiguous audio asset ' + name);
  const score = name === '主界面音乐' ? music[0] : name === '游戏内音乐' ? music[1] : null;
  const samples = score ? clip([...score, ...score, ...score, ...score], name === '主界面音乐' ? .31 : .25, true, true)
    : clip(effects[name], effects[name].length === 1 ? .14 : .12, false, false);
  const result = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(rate), '-ac', '1',
    '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '64k', directory + '/' + files[0]], { input: samples });
  if (result.status !== 0) throw new Error(result.stderr?.toString() || String(result.error));
}
