import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require(process.env.NIGHT_MARKET_SHARP || 'sharp');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = (file) => path.join(root, file);
const read = (file) => fs.readFile(out(file), 'utf8');
const outline = '#35232b';
const group = (body) => {
  const palette = [...new Set(Array.from(body.matchAll(/fill="(#[0-9a-f]{6})"/g), match => match[1]))];
  const shade = (color, target, amount) => '#' + Array.from({ length: 3 }, (_, index) => {
    const channel = parseInt(color.slice(1 + index * 2, 3 + index * 2), 16);
    return Math.round(channel + (target[index] - channel) * amount).toString(16).padStart(2, '0');
  }).join('');
  const gradients = palette.map(color => `<linearGradient id="ink${color.slice(1)}" x1="15%" y1="0%" x2="85%" y2="100%"><stop stop-color="${shade(color, [255, 233, 186], .29)}"/><stop offset=".49" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, [52, 20, 25], .24)}"/></linearGradient>`).join('');
  const painted = body.replace(/fill="(#[0-9a-f]{6})"/g, (_, color) => `fill="url(#ink${color.slice(1)})"`);
  return `<defs>${gradients}</defs><g stroke="${outline}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${painted}</g>`;
};
const face = (x, y) => `<g transform="translate(${x} ${y})" fill="${outline}"><circle cx="-6" r="1.8"/><circle cx="6" r="1.8"/><path d="M-2 3q2 3 4 0" fill="none" stroke="${outline}" stroke-width="1.3"/></g>`;
const food = {
  '宝剑': group('<path d="M17 87 83 13" stroke="#e8b36a" stroke-width="7"/><path fill="#bd4c36" d="m25 61 15-4 8 13-13 10z"/><path fill="#f08145" d="m40 44 14-5 9 11-13 14z"/><path fill="#a83332" d="m55 29 15-7 9 13-14 12z"/><path fill="none" stroke="#ffd573" d="m32 66 7-3m10-13 6-5m8-11 6-4"/>') + face(52, 52),
  '兔子': group('<path fill="#ffe7b0" d="m73 58 11 12q10-2 11 5 3 5-5 8-1 9-7 8-7-1-6-10L65 72z"/><path fill="#d96531" d="M19 22q20-20 43-7 25 15 16 43-5 22-22 21Q8 73 13 42q1-11 6-20Z"/><path fill="none" stroke="#ffbf61" d="M23 37q6-15 22-16m13 40 8-9"/><path stroke="#9f402c" d="m25 53 5 4m17-22 5 4m2 17 5 4"/>') + face(40, 58),
  '炮竹': group('<path fill="#5fa566" d="M9 88q14-35 53-38-11 31-24 39zm0 0q7-31 24-43l8 39z"/><path fill="#ffc94f" d="M20 72Q17 48 65 14 88-1 89 24 89 43 51 77 32 90 20 72z"/><path fill="none" stroke="#da842d" stroke-width="2.5" d="m29 55 19 20m-9-32 20 19m-8-30 20 17m-9-27 19 14M31 73l44-50M25 66l44-48M41 78l41-45"/>') + face(50, 53),
  '臭屁猪': group('<path fill="#ffe6b7" d="M11 60 24 86 72 88 89 61 68 69 28 68z"/><path fill="#ee8f43" d="M17 57q1-34 33-39 32 1 36 35 0 27-34 25-37 2-35-21z"/><path fill="none" stroke="#7e3833" d="M25 44q10 4 18-5t18-4q9 4 17-1"/><path fill="none" stroke="#fff3ce" stroke-width="2.6" d="m27 47 10-4 8 1 10-9 8 5 9-5"/><path stroke="#6b9858" stroke-width="2.7" d="m30 53 2-2m35-2 3 1m-17-22 1 3"/>') + face(52, 59),
  '宝箱': group('<path fill="#e36449" d="M9 46 21 31 82 30 92 47 82 81 20 82z"/><path fill="#fff1c9" d="m9 46 16 11 51 1 16-11-15-19-51 1z"/><path fill="#844b3b" d="m21 42 11-11 15 4 4 13-15 5zm27 4 13-13 17 4 4 12-17 7z"/><path fill="#bd754f" d="m24 41 10-9 12 3-9 9zm28 3 10-10 13 4-11 8z"/><path stroke="#95ad63" d="m36 40 4 2m25 0 5-1"/>') + face(50, 68),
  '魔棒': group('<path d="M19 91 80 8" stroke="#f3c583" stroke-width="7"/><circle cx="34" cy="69" r="14" fill="#e84643"/><circle cx="50" cy="48" r="14" fill="#f74e49"/><circle cx="66" cy="27" r="14" fill="#e83744"/><path fill="none" stroke="#ffb39a" stroke-width="3" d="M28 66q1-5 7-5m9-16q1-5 7-5m9-16q1-5 7-5"/>') + face(51, 51),
  '书包': group('<path fill="none" stroke="#f08c72" stroke-width="6" d="m60 27 5-14 15-6"/><path fill="#eeb650" d="m21 36 58 1-9 52q-17 9-39 0z"/><path fill="#a75a38" d="m24 61 52 3-6 25q-17 9-39 0z"/><path fill="#fff0b6" d="m19 30 60 1 4 12-67-1z"/><circle fill="#f6df6b" cx="67" cy="55" r="10" stroke-width="2"/><path d="m64 48 5 14m-9-4 13-7" stroke="#c98a42" stroke-width="2"/>') + face(47, 68),
  '冰淇淋2': group('<path fill="#d98952" d="m25 49 49 1-22 44q-3 5-6 0z"/><path fill="none" stroke="#f8c778" stroke-width="2.5" d="m37 60 24 10m-19 0 14 7m-18-2 22-14"/><path fill="#fce6df" d="M24 56Q11 47 27 38q-3-12 12-17-2-13 14-15 1 9 13 14 9 4 7 14 18 12 4 23-22 9-53-1z"/><path fill="none" stroke="#e59ab3" stroke-width="3" d="M30 37q20 8 41-3m-31-12q9 3 19 0"/>') + face(50, 49),
};
const snack = (shapes, x = 50, y = 58) => group(shapes) + face(x, y);
Object.assign(food, {
  // 铁板烧烤
  '弓箭2': snack('<path fill="#dd784b" d="M27 11q29-8 46 23L62 68 39 78 16 61z"/><path fill="none" d="M35 78 25 91m20-13-3 15m11-17 7 14m0-18 15 13"/><path fill="none" stroke="#ffd281" d="m27 36 35 4m-39 7 35 5"/>', 43, 62),
  '冰糕': snack('<path fill="#bd4546" d="M16 68 64 16q12-11 22 0t0 24L41 85Q20 98 15 83z"/><path fill="none" stroke="#ffd291" d="m30 61 16 10m-5-25 16 10m-3-26 17 10"/>', 69, 32),
  '飞机': snack('<path fill="#ee964b" d="M8 63q5-19 28-19 7-32 40-30 24 9 8 36L53 75q-31 22-45-12z"/><path fill="none" stroke="#ffe09a" d="M41 45q6-19 25-20M21 63l17-6"/>', 59, 43),
  '雨伞': snack('<path fill="#88a953" d="M60 28 58 14 71 8l5 15 12 4-10 17-18-7z"/><path fill="#894b86" d="M67 29q24 5 15 30-14 30-42 35Q12 98 12 76q1-19 37-33z"/><path fill="none" stroke="#db9dc0" d="M28 74q6-15 29-25"/>', 55, 66),
  '猫爪': snack('<path fill="#f6bd82" d="m38 47-7 40q17 13 35 0l-4-40z"/><path fill="#a96a4c" d="M7 49q7-36 42-39 37 0 44 39-39 18-86 0z"/><path fill="none" stroke="#ffe7bb" d="m48 16-9 9 9 8-10 10m20-25 8 9-8 9"/>', 50, 48),
  '拖拉机': snack('<path fill="#e66b56" d="M22 66 9 53l16-5-9-13 22 4q22-32 46-15 21 15-2 37-23 26-60 5z"/><path fill="none" stroke="#ffd0a1" d="m44 38 11 18m0-25 11 16m0-19 12 13"/><path fill="none" d="M84 27 92 9m-3 24 8-10"/>', 74, 48),
  '趴地猪': snack('<path fill="#f6c47a" d="M10 57q0-22 20-33l48-11q15 1 14 21L80 70 27 87Q8 84 10 57z"/><path fill="#ffe5af" d="m14 47 56-18 16-3-7 31-55 21z"/><path stroke="#c77b4a" d="m28 48 42-15m-40 24 42-16"/>', 53, 63),
  '黄色风车': snack('<ellipse cx="50" cy="67" rx="43" ry="22" fill="#829b9a"/><path fill="#c3d6cb" d="m8 61 12-26 67 1 6 27-12 14-63-1z"/><path fill="#914956" d="M24 61Q27 30 45 24l11 33zm22 1q11-37 29-33l5 34z"/><path stroke="#f2bd82" d="m34 48 6-14m18 16 10-13"/>'),
  // 冰饮甜品
  '机器人': snack('<path fill="#e8b67e" d="m22 35 56 1-9 52q-18 9-38 0z"/><path fill="#facb97" d="M17 29h66v14H17z"/><path stroke="#815b9b" d="m62 28 5-13 11-5"/><g fill="#76444e" stroke-width="2"><circle cx="41" cy="76" r="4"/><circle cx="52" cy="82" r="4"/><circle cx="61" cy="73" r="4"/></g>', 50, 57),
  '球': snack('<path fill="#72a674" d="M13 53 30 27 70 23 89 53 77 88 28 92z"/><path fill="#f0e9b4" d="m13 53 17-26 40-4 19 30-35 9z"/><path fill="#a3745e" d="m39 42 17-9 12 8-12 9z"/><path fill="none" stroke="#eda769" d="M53 42 66 12l15-5"/>', 51, 73),
  '熊': snack('<path fill="#75bad5" d="m12 56 19 31 41 1 16-32z"/><path fill="#dcf6eb" d="M12 56 19 42 32 39 39 24 53 13 71 30 82 39 88 56 64 67 33 67z"/><path fill="none" stroke="#ce80b5" d="M29 46q11 9 20 1l19-12m-22 8 9 13 15 2"/>', 51, 71),
  '网球': snack('<path fill="#f7bd58" d="M18 49 28 76q22 24 43 0l10-27z"/><ellipse fill="#aa5a43" cx="50" cy="47" rx="33" ry="15"/><path fill="none" stroke="#ffd696" d="M28 47q18-12 43-3"/>', 50, 69),
  '球2': snack('<path fill="#e5b6ce" d="m11 48 11 31q30 17 56 0l11-31z"/><ellipse fill="#fff3dc" cx="50" cy="48" rx="39" ry="16"/><path fill="none" stroke="#f19eb4" d="M48 36q-9-11-15-1m24 2 10-6"/>', 50, 69),
  '棒棒糖': snack('<path fill="#f4cb8a" d="m46 71 10 1 1 21-10 1z"/><rect x="26" y="10" width="48" height="65" rx="19" fill="#f58aa4"/><path fill="#f6c65e" stroke="none" d="M29 35h42v12H29z"/><path fill="#69b6ba" stroke="none" d="M29 47h42v14H29z"/><path stroke="#fff0c9" stroke-width="3" d="M35 27q1-7 8-9"/>', 50, 55),
  '金猪': snack('<path fill="#73ad66" d="m8 43 84 1q-5 41-39 44Q17 87 8 43z"/><path fill="#f76b71" d="m9 38 83 1-7 18q-35 21-70-2z"/><path stroke-width="2.7" d="m20 44 3 3m43-3 2 4m9-3 2 2m-43-4 2 2"/>', 51, 68),
  '奶茶猪': snack('<path fill="#f4bd55" d="m24 32 53 1-8 54q-16 8-37 0z"/><path fill="#ffe4a5" d="M18 29h65v14H18z"/><path stroke="#6e9f80" d="m62 30 3-18 13-6"/><path fill="#e88745" d="m33 53 9-6 8 8-7 8zm19 6 11-8 7 7-9 9z"/>', 51, 77),
  // 蒸笼点心
  '沙滩球': snack('<path fill="#f3dec0" d="M10 61q0-19 34-37l6-12 9 12q31 17 31 36 0 24-39 26-39-2-41-25z"/><path fill="none" stroke="#bd8767" d="m50 25-16 23m16-23-4 23m7-23 6 23m-4-23 17 22"/>', 49, 65),
  '沙滩球2': snack('<path fill="#e7b369" d="m19 44 9 36q22 14 43 1l11-37z"/><path fill="#f6d273" d="M17 42q7-18 24-12 9-12 22-1 13 0 20 13-16 17-66 0z"/><circle cx="55" cy="37" r="6" fill="#e67b56" stroke-width="2"/>', 50, 63),
  '游泳圈': snack('<path fill="#f5c0ad" d="M8 62q4-13 20-19Q42 9 58 19q6 10 14 15 15 8 20 27-4 22-42 23Q16 84 8 62z"/><path fill="none" stroke="#fff1d9" d="M18 62q8-13 25-17t17-17m-29 43q28 8 47-7"/>', 52, 61),
  '木马': snack('<path fill="#f3d8a4" d="M8 63q2-16 17-24l13-20 19 1 14 12q20 7 22 26-4 23-42 25Q14 82 8 63z"/><path fill="none" stroke="#b87659" d="M34 42 49 25l7 14m-36 8 11 4m40-10 10 8"/>', 50, 62),
  '架子1': snack('<path fill="#d98c4d" d="M12 67 57 18q12-12 25 0t0 26L38 89Q21 99 13 88z"/><path fill="#f2ba71" d="m17 59 29-30 20 18-29 31z"/><path fill="none" stroke="#af603f" d="m28 49 18 16m-8-26 18 16"/>', 42, 54),
  '粽子': snack('<path fill="#779963" d="M8 63 36 23 77 24l16 37-26 25-38-2z"/><path fill="none" stroke="#e2c484" d="m26 38 51 32m-62-16 54 29M72 27 30 82"/><path fill="#f8ddb0" d="m36 23 41 1-8 27-34-3z"/>', 54, 39),
  '地球仪': snack('<circle cx="50" cy="51" r="36" fill="#c98d5f"/><g fill="#fff0b3" stroke="none"><circle cx="33" cy="30" r="2"/><circle cx="49" cy="26" r="2"/><circle cx="66" cy="34" r="2"/><circle cx="30" cy="52" r="2"/><circle cx="71" cy="55" r="2"/><circle cx="39" cy="70" r="2"/><circle cx="60" cy="71" r="2"/></g>', 51, 47),
  '蛋黄猪': snack('<path fill="#bd794a" d="m14 52 11 24 11 8 14-4 13 5 14-8 9-24z"/><path fill="#edac5e" d="M11 52 19 35l13-6 17-7 17 7 15 5 9 18-9 12-16 7-18-3-15 3-14-8z"/><ellipse fill="#f9d868" cx="50" cy="47" rx="28" ry="14" stroke-width="2"/>', 52, 44),
});

const tools = {
  '5f73b844-807a-4d2b-b90d-e007ddc6bdc9': group('<rect x="14" y="13" width="72" height="74" rx="14" fill="#64cee5"/><path d="M24 29h52M24 71h52" stroke="#e1f7ef"/><path d="M50 35v30M35 50h30M39 39l22 22m0-22L39 61" stroke="#edfbf9" stroke-width="3"/>'),
  '2738c880-2f60-4d34-89f6-067585158a1b': group('<path d="M23 78q-11-8 8-23l40-30m-48 53q0 12 15 4l42-30" fill="none" stroke="#ed784b" stroke-width="10"/><path d="m68 23 10-6 7 9-9 9m1 14 11-5 6 8-9 8" fill="#fff1bb"/><circle cx="77" cy="39" r="12" fill="#eeb84d"/>'),
  '7647e6a6-b653-4626-9580-d8faae17d12e': group('<path fill="#e96049" d="m12 42 35-13 42 13-10 36-29 11-29-12z"/><path fill="#fff1ce" d="m12 42 35 12 42-12-7-15-35 9-27-10z"/><path fill="#ffb762" d="m47 54 3 35 29-11 10-36z"/><path d="m59 66 13-4" stroke="#fff1ce"/>'),
};

const svg = (body, box = '0 0 100 100') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${box.split(' ')[2]}" height="${box.split(' ')[3]}">${body}</svg>`);
const render = (body, width, height, box) => sharp(svg(body, box), { density: 144 })
  .resize(width, height, { fit: 'fill' }).png().toBuffer();

if (process.argv.includes('--review')) {
  const samples = [
    ['臭屁猪', '章鱼烧'], ['魔棒', '糖葫芦'], ['弓箭2', '烤鱿鱼'], ['雨伞', '烤茄子'],
    ['机器人', '珍珠奶茶'], ['棒棒糖', '彩虹冰棒'], ['沙滩球', '小笼包'], ['蛋黄猪', '蛋挞'],
  ];
  const tiles = samples.map(([key, label], index) => {
    const x = (index % 4) * 220;
    const y = Math.floor(index / 4) * 222 + 72;
    return `<g transform="translate(${x} ${y})">
      <path d="M17 201h186" stroke="#56928a" stroke-width="1"/>
      <ellipse cx="110" cy="149" rx="71" ry="16" fill="#122f32" opacity=".56"/>
      <g transform="translate(24 4) scale(1.72)">${food[key]}</g>
      <text x="110" y="188" text-anchor="middle" font-family="PingFang SC, sans-serif" font-size="21" fill="#fff1c8">${label}</text>
    </g>`;
  }).join('');
  const board = `<rect width="880" height="530" fill="#204e4b"/>
    <path d="M0 0h880v12H0z" fill="#e27755"/>
    <text x="32" y="53" font-family="PingFang SC, sans-serif" font-size="27" font-weight="bold" fill="#fff1c8">夜市摊翻了 · 小吃样图</text>${tiles}`;
  await fs.writeFile(out('art/night-market-review.png'), await render(board, 880, 530, '0 0 880 530'));
  process.exit(0);
}

async function replace(file, body, box) {
  const { width, height } = await sharp(out(file)).metadata();
  const png = await render(body, width, height, box);
  const image = sharp(png);
  const buffer = file.endsWith('.jpg') ? await image.jpeg({ quality: 91 }).toBuffer()
    : file.endsWith('.webp') ? await image.webp({ quality: 92 }).toBuffer() : png;
  await fs.writeFile(out(file), buffer);
}

async function replaceFrames(atlas, descriptor, replacements) {
  const frames = JSON.parse(await read(descriptor))[5];
  const size = await sharp(out(atlas)).metadata();
  const layers = [];
  for (const [[frame]] of frames) {
    const art = replacements[frame.name];
    if (!art) continue;
    const { x, y, width, height } = frame.rect;
    const w = frame.rotated ? height : width;
    const h = frame.rotated ? width : height;
    if (x + w > size.width || y + h > size.height) throw new Error(frame.name);
    const blank = await sharp({ create: { width: w, height: h, channels: 4, background: '#000' } }).png().toBuffer();
    const upright = typeof art === 'string'
      ? await render(art, width, height, art.includes('</text>') ? '0 0 180 150' : undefined)
      : await render(art.body, width, height, art.box);
    const input = frame.rotated ? await sharp(upright).rotate(90).png().toBuffer() : upright;
    layers.push({ input: blank, left: x, top: y, blend: 'dest-out' }, { input, left: x, top: y });
  }
  if (layers.length !== Object.keys(replacements).length * 2) throw new Error(`Missing sprite frame in ${atlas}`);
  await fs.writeFile(out(atlas), await sharp(out(atlas)).ensureAlpha().composite(layers).png().toBuffer());
}

await import('./import-food.mjs');

for (const [id, art] of Object.entries(tools)) {
  await replace(`assets/icon/native/${id.slice(0, 2)}/${id}.png`, art);
}
const toolButton = (art, label) => `<rect x="4" y="5" width="172" height="140" rx="29" fill="#a64b45"/>
  <rect x="4" y="3" width="172" height="132" rx="27" fill="#f9c875" stroke="#753c42" stroke-width="5"/>
  <path d="M20 28q0-12 15-12h110" fill="none" stroke="#ffebaf" stroke-width="4"/>
  <g transform="translate(45 7) scale(.9)">${art}</g>
  <text x="90" y="123" text-anchor="middle" font-family="PingFang SC, sans-serif" font-weight="bold" font-size="24" fill="#572e3b">${label}</text>`;
const [icePack, tongs, box] = Object.values(tools);
await replaceFrames('assets/game/native/19/191886e46.png', 'assets/game/import/09/091886e46.json', {
  btn_bd: toolButton(icePack, '冰袋'),
  btn_yc: toolButton(tongs, '摊主帮找'),
  btn_cq: toolButton(box, '打包盒'),
});
const uiText = (text, x, y, size, fill = '#fff3d7') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="PingFang SC, sans-serif" font-weight="bold" font-size="${size}" fill="${fill}">${text}</text>`;
const wording = (value, size = 29, fill) => ({
  body: uiText(value, 90, 35, size, fill),
  box: '0 0 180 48',
});
const frontButton = (value, fill) => ({
  body: `<rect x="5" y="8" width="342" height="92" rx="20" fill="#432c35"/><rect x="5" y="4" width="342" height="87" rx="20" fill="${fill}" stroke="#f6bf78" stroke-width="4"/>${uiText(value, 176, 60, 40)}`,
  box: '0 0 352 104',
});
const resultPanel = (heading, accent, illustration) => ({
  body: `<rect x="13" y="115" width="526" height="516" rx="34" fill="#202e39" stroke="#f1bd7d" stroke-width="5"/>
  <path fill="${accent}" stroke="#f5cb8a" stroke-width="5" d="M63 70h426l24 25-13 83H52L40 95z"/>
  ${uiText(heading, 276, 140, 60)}${illustration}`,
  box: '0 0 552 664',
});
await replaceFrames('assets/ui/native/1f/1f9daff19.png', 'assets/ui/import/0f/0f9daff19.json', {
  'btn_开始游戏': frontButton('开摊', '#ad5146'),
  'btn_终极模式': frontButton('限时挑战', '#386c66'),
});
await replaceFrames('assets/ui/native/19/1983de175.png', 'assets/ui/import/09/0983de175.json', {
  tc_sb: resultPanel('今天收摊了', '#ac524d',
    `<g transform="translate(155 251) rotate(-9 116 116) scale(2.4)">${box}</g>
    ${uiText('明天再开摊', 276, 544, 29, '#e7bc92')}`),
  tcyx: wording('回到摊位'),
  cxtz: wording('再试一次'),
});
await replaceFrames('assets/ui/native/1b/1b9c6e2b7.png', 'assets/ui/import/0b/0b9c6e2b7.json', {
  '游戏胜利_dk': resultPanel('这一摊收好了', '#356860',
    `<g transform="translate(161 195) rotate(-15 58 58) scale(1.12)">${food['魔棒']}</g>
    <g transform="translate(283 191) rotate(15 59 59) scale(1.18)">${food['臭屁猪']}</g>`),
  dblq: wording('翻倍领取'),
  ptlq: wording('领取奖励'),
});
await replaceFrames('assets/ui/native/12/1294fa635.png', 'assets/ui/import/02/0294fa635.json', {
  '复活': wording('继续', 39),
  fuhuo: wording('续摊', 39),
  icon_saoba: box,
});
const token = group('<circle cx="50" cy="53" r="42" fill="#ad622e"/><circle cx="50" cy="47" r="39" fill="#ffd068"/><path fill="#ffec9e" d="m50 21 8 15 17 3-12 12 2 17-15-8-15 8 2-17-12-12 17-3z"/>');
await replaceFrames('assets/ui/native/17/17754ccc4.png', 'assets/ui/import/07/07754ccc4.json', { zzb: token });
await replace('assets/icon/native/54/54bd28bf-e03c-4b48-8719-96a6ece3df15.png', token);
await replace('assets/ui/native/12/128a07df-0ca2-4997-adfe-741044679fa4.png', food['臭屁猪']);
await replace('assets/ui/native/20/20e910e0-8a0c-4a70-836c-305608be0326.png',
  ['臭屁猪', '宝箱', '臭屁猪'].map((key, index) =>
    `<g transform="translate(${160 * index} 200) rotate(-90) scale(1.85 1.55)">${food[key]}</g>`).join(''),
  '0 0 480 213');

const sign = (y, size = 65) => `<text x="360" y="${y}" text-anchor="middle" font-family="PingFang SC, sans-serif" font-size="${size}" font-weight="900" fill="#fff4d0" stroke="#512c30" stroke-width="5" paint-order="stroke">夜市摊翻了</text>`;
const awning = `<path fill="#e66b54" d="M0 0h720v120Q675 154 630 120Q585 154 540 120Q495 154 450 120Q405 154 360 120Q315 154 270 120Q225 154 180 120Q135 154 90 120Q45 154 0 120z"/><path fill="#f9dda8" d="M0 0h90v120Q45 154 0 120zm180 0h90v120q-45 34-90 0zm180 0h90v120q-45 34-90 0zm180 0h90v120q-45 34-90 0z"/><path fill="none" stroke="#903d3d" stroke-width="7" d="M0 18h720M4 111h712" opacity=".8"/>`;
const stall = `<defs><linearGradient id="counter" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#193b48"/><stop offset="1" stop-color="#2c5b5c"/></linearGradient><pattern id="mat" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 0h48v48" fill="none" stroke="#c3db9f" stroke-width="1" opacity=".14"/></pattern></defs><rect width="720" height="1600" fill="url(#counter)"/><rect x="18" y="35" width="684" height="1510" rx="40" fill="url(#mat)" stroke="#db9260" stroke-width="3" opacity=".44"/><path d="M24 145h672m-672 1250h672" stroke="#83a28a" stroke-width="2" opacity=".25"/>${awning}<path d="M45 137v30m630-30v30" stroke="#f4bf73" stroke-width="4"/><path d="M25 172q20-22 40 0v12H25zm630 0q20-22 40 0v12h-40z" fill="#f8cd78"/>`;
await replace('assets/game/native/2b/2bb11ea2-0322-414b-aaa1-0902f17ce821.jpg', stall, '0 0 720 1600');
const tray = `<rect x="2" y="2" width="716" height="140" rx="20" fill="#375f5b" stroke="#f6bd78" stroke-width="5"/><path fill="#b65849" d="M0 146h720v178H0z"/><path fill="#de8659" d="M0 153h720v13H0z"/><path stroke="#8b4444" stroke-width="4" d="M80 180v144m180-144v144m180-144v144m180-144v144" opacity=".57"/>`;
await replace('assets/game/native/12/12bada12-8d27-495f-9532-fdb988d9c1e9.png', tray, '0 0 720 324');
const scenes = [
  {
    bg: '72/7267cbad-9e33-4e34-bc46-94b619c91b24.jpg',
    base: '4c/4c60234a-c906-4369-a7aa-6825319855f6.png',
    palette: ['#3c282b', '#62433e', '#e9824c', '#f8c178', '#5a4b48', '#a64e3d'],
    detail: '<path fill="none" stroke="#e2a365" opacity=".62" stroke-width="3" d="M35 220q32 28 0 53t0 65m645-118q-32 28 0 53t0 65M29 400v909m662-909v909"/>',
    label: '铁板烧烤',
  },
  {
    bg: '18/187f530b-2340-48b6-b668-ca0eff8239af.jpg',
    base: 'aa/aa67d541-2cf2-4a09-a114-e303f45ceb97.png',
    palette: ['#22404e', '#376777', '#71c8d7', '#e7edc8', '#3d7580', '#42748d'],
    detail: '<path fill="none" stroke="#b2e4de" opacity=".62" stroke-width="3" d="m24 280 14-13 14 13-14 13zm644 0 14-13 14 13-14 13zM22 370v934m676-934v934m-684-756h29m634 0h29"/>',
    label: '冰饮甜品',
  },
  {
    bg: 'ae/ae7b9a8b-9cf4-4b90-958b-618e6cd31f7d.jpg',
    base: '54/54224976-e1ac-4480-86ed-17ac915ecd1f.png',
    palette: ['#26334c', '#444761', '#9e7184', '#f8d899', '#64544e', '#a06450'],
    detail: '<path fill="none" stroke="#deb67d" opacity=".61" stroke-width="3" d="M17 268q28-40 45 6m596 0q17-46 45-6M19 375v930m682-930v930M31 405v867m658-867v867"/>',
    label: '蒸笼点心',
  },
];
for (const { bg, base, palette, detail, label } of scenes) {
  const [dark, light, stripe, cream, holder, fascia] = palette;
  const market = stall.replace('#193b48', dark).replace('#2c5b5c', light)
    .replace('#e66b54', stripe).replace('#f9dda8', cream);
  const banner = `<rect x="253" y="222" width="214" height="47" rx="10" fill="${dark}" stroke="${stripe}" stroke-width="3"/>
    <text x="360" y="254" text-anchor="middle" font-family="PingFang SC, sans-serif" font-size="30" font-weight="bold" fill="${cream}">${label}</text>`;
  await replace(`assets/game/native/${bg}`, market + detail + banner, '0 0 720 1600');
  await replace(`assets/game/native/${base}`, tray.replace('#375f5b', holder).replace('#b65849', fascia)
    .replace('#de8659', stripe).replace('#f6bd78', cream), '0 0 720 324');
}
await replace('assets/resources/native/3a/3a30180c-de65-4c73-adbe-dbc8acb91fa7.png',
  `<path fill="#ce5347" stroke="#fff1bd" stroke-width="6" d="M90 42h540l25 27-20 98H85L65 69z"/>${sign(129, 84)}`, '0 0 720 200');
const cover = `${stall}<path fill="#c04f43" stroke="#f0b875" stroke-width="8" d="M44 234h632l12 210H32z"/>${sign(360, 104)}
  ${Object.values(food).slice(0, 8).map((art, i) => `<g transform="translate(${66 + i % 2 * 310} ${493 + Math.floor(i / 2) * 235}) scale(2.65)">${art}</g>`).join('')}
  <path fill="#d5644b" d="M0 1480h720v120H0z"/>`;
await replace('cover.webp', cover, '0 0 720 1600');
const home = `${stall}<path fill="#ad5551" d="M0 850h720v750H0z"/><path stroke="#dc8966" stroke-width="12" d="M0 850h720"/>
  <path stroke="#713e45" stroke-width="4" opacity=".55" d="M90 1600l100-748m85 748 37-748m144 748-32-748m200 748L510 852"/>
  <path fill="#ba5245" stroke="#f7c988" stroke-width="8" d="M57 265h606l10 173H47z"/>${sign(378, 91)}
  <ellipse cx="360" cy="878" rx="265" ry="74" fill="#36272b" opacity=".31"/>
  <path fill="#bb654d" stroke="#422b33" stroke-width="9" d="M83 734q26-66 277-70t277 70l-28 128q-249 82-498 0z"/>
  <ellipse cx="360" cy="737" rx="272" ry="102" fill="#f2c788" stroke="#583838" stroke-width="10"/>
  <ellipse cx="360" cy="737" rx="238" ry="82" fill="#773d37" stroke="#e4ab70" stroke-width="5"/>
  <g transform="translate(142 608) rotate(-12 98 98) scale(1.8)">${food['兔子']}</g>
  <g transform="translate(285 593) scale(1.75)">${food['臭屁猪']}</g>
  <g transform="translate(417 567) rotate(12 82 82) scale(1.55)">${food['书包']}</g>
  <g transform="translate(350 709) rotate(22 72 72) scale(1.42)">${food['魔棒']}</g>
  <g transform="translate(233 730) rotate(12 63 63) scale(1.35)">${food['宝箱']}</g>`;
await replace('assets/ui/native/a6/a6292962-0e14-4724-a6ae-927f766b5e80.jpg', home, '0 0 720 1600');
const loading = `${stall}<g transform="translate(160 590) scale(4)">${food['臭屁猪']}</g>`;
await replace('assets/resources/native/e9/e94d70d1-448f-4a50-9c6e-e40c3c90eea5.jpg', loading, '0 0 720 1600');
