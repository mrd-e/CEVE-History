// 生成宋体模式用的字体切片：读者在页眉选“宋”时才加载（默认黑体不下载任何字库）。
// Noto Serif SC（SIL Open Font License 1.1）只出 400 一个字重，粗体由浏览器加粗；按本站用字频率每 100 字切一片 woff2，
// 浏览器按 unicode-range 只下载当页用到的切片。字集 = 本站已用字 ∪ GB2312，新收的生僻字不在其中时该字回退系统宋体。
// 一次性工具，不接入构建与 CI；字形缺得多了再跑一次（源字体为 Noto Serif SC 可变字体）：
//   npm i --no-save subset-font && npm run build && node scripts/make-fonts.mjs <NotoSerifSC-VF.ttf>
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const source = process.argv[2];
if (!source) {
  console.error('用法：node scripts/make-fonts.mjs <NotoSerifSC-VF.ttf>');
  process.exit(1);
}
let subsetFont;
try {
  ({ default: subsetFont } = await import('subset-font'));
} catch {
  console.error('缺 subset-font：先运行 npm i --no-save subset-font');
  process.exit(1);
}

const OUT_DIR = 'src/assets/fonts/serif';
const CSS = 'src/assets/css/fonts.css';
const FAMILY = 'Yeshi Serif';
const WEIGHT = 400;
const SLICE = 100;

const isWanted = ch => /[\p{Script=Han}　-〿！-～—…“”‘’·]/u.test(ch);
const isHan = ch => /\p{Script=Han}/u.test(ch);

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'pagefind') yield* htmlFiles(p); }
    else if (e.name.endsWith('.html')) yield p;
  }
}

const freq = new Map();
for await (const file of htmlFiles('_site')) {
  const text = (await readFile(file, 'utf8')).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
  for (const ch of text) if (isWanted(ch)) freq.set(ch, (freq.get(ch) || 0) + 1);
}
if (!freq.size) {
  console.error('_site 为空：先 npm run build');
  process.exit(1);
}

const gb = new TextDecoder('gb2312');
const gbChars = [];
for (let hi = 0xb0; hi <= 0xf7; hi++) {
  for (let lo = 0xa1; lo <= 0xfe; lo++) {
    const ch = gb.decode(Uint8Array.of(hi, lo));
    if ([...ch].length === 1 && isHan(ch)) gbChars.push(ch);
  }
}

// 次数相同按码位排，同样的站点才生成同样的切片，文件名不无故变化
const used = [...freq].sort((a, b) => b[1] - a[1] || a[0].codePointAt(0) - b[0].codePointAt(0)).map(([ch]) => ch);
const usedSet = new Set(used);
const punct = used.filter(ch => !isHan(ch));
const han = [...used.filter(isHan), ...gbChars.filter(ch => !usedSet.has(ch))];

const ascii = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i));
const slices = [];
for (let at = 0; at < han.length; at += SLICE) slices.push(han.slice(at, at + SLICE));
slices[0] = [...ascii, ...punct, ...slices[0]];

function unicodeRange(chars) {
  const cps = [...new Set(chars.map(c => c.codePointAt(0)))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++;
    const hex = n => n.toString(16);
    out.push(j > i ? `U+${hex(cps[i])}-${hex(cps[j])}` : `U+${hex(cps[i])}`);
    i = j;
  }
  return out.join(',');
}

const font = await readFile(source);
await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });
const faces = [];
let total = 0;
for (const [i, chars] of slices.entries()) {
  const buf = await subsetFont(font, chars.join(''), {
    targetFormat: 'woff2',
    variationAxes: { wght: WEIGHT },
    preserveNameIds: [0, 1, 2, 3, 4, 5, 6, 13, 14], // 保留版权与 OFL 许可声明
  });
  const name = `${WEIGHT}-${String(i).padStart(2, '0')}-${createHash('sha1').update(buf).digest('hex').slice(0, 8)}.woff2`;
  await writeFile(path.join(OUT_DIR, name), buf);
  total += buf.length;
  faces.push(`@font-face{font-family:"${FAMILY}";font-style:normal;font-weight:${WEIGHT};font-display:swap;src:url("../fonts/serif/${name}") format("woff2");unicode-range:${unicodeRange(chars)}}`);
}
await writeFile(CSS, `/* 由 scripts/make-fonts.mjs 生成，勿手改。宋体模式字体：Noto Serif SC ${WEIGHT}，SIL Open Font License 1.1。 */\n${faces.join('\n')}\n`);
console.log(`${slices.length} 片，${han.length} 个汉字（本站已用 ${used.length - punct.length}），共 ${(total / 1024).toFixed(0)} KB`);
