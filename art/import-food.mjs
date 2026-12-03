import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const sharp = require(process.env.NIGHT_MARKET_SHARP || 'sharp');
const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFile(path.join(root, file), 'utf8');
const themeContext = {};
vm.runInNewContext(await read('src/night-market-stalls.js'), themeContext);
const ids = Object.keys(themeContext.gameTheme.foods).map(Number);
const files = [];
for (const folder of ['art/ciyi-samples', 'art/incoming/food']) {
  for (const name of await fs.readdir(path.join(root, folder))) {
    if (/^\d+-[^/]+\.png$/.test(name)) files.push({ id: Number(name.split('-')[0]), path: path.join(root, folder, name) });
  }
}
if (files.length !== ids.length || new Set(files.map(file => file.id)).size !== ids.length ||
    ids.some(id => !files.some(file => file.id === id))) {
  throw new Error('Food files must contain exactly one PNG per theme ID');
}

const bundle = await read('assets/main/index.js');
const match = bundle.match(/e\("CfgBall",(\[.*?\])\);/);
if (!match) throw new Error('Cannot find Cocos food mapping');
const balls = vm.runInNewContext(match[1]);
const frames = JSON.parse(await read('assets/icon/import/03/0385f5494.json'))[5].map(item => item[0][0]);
const atlas = path.join(root, 'assets/icon/native/13/1385f5494.png');
const atlasSize = await sharp(atlas).metadata();
const layers = [];

for (const { id, path: source } of files) {
  const frame = frames.find(item => item.name === balls[id]?.name);
  const info = await sharp(source).metadata();
  if (!frame || info.width !== 1024 || info.height !== 1024 || !info.hasAlpha) {
    throw new Error('Invalid image or missing Cocos frame for food ' + id);
  }
  const { x, y, width, height } = frame.rect;
  const packedWidth = frame.rotated ? height : width;
  const packedHeight = frame.rotated ? width : height;
  if (x + packedWidth > atlasSize.width || y + packedHeight > atlasSize.height) {
    throw new Error('Frame out of bounds for food ' + id);
  }
  const image = await sharp(source).trim({ background: '#00000000', threshold: 8 })
    .resize(width, height, { fit: 'contain', background: '#00000000' })
    .png().toBuffer();
  const input = frame.rotated ? await sharp(image).rotate(90).png().toBuffer() : image;
  const clear = await sharp({ create: {
    width: packedWidth, height: packedHeight, channels: 4, background: '#000000',
  } }).png().toBuffer();
  layers.push({ input: clear, left: x, top: y, blend: 'dest-out' }, { input, left: x, top: y });
}

const output = await sharp(atlas).ensureAlpha().composite(layers).png().toBuffer();
await fs.writeFile(atlas, output);
console.log(`Imported ${files.length} food sprites into the Cocos atlas`);
