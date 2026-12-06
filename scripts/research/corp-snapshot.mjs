// 把 ESI 军团资料与 zKillboard 战绩写进军团档案的 esi、zkb，人工字段不动。取数核心在 scripts/corp-snapshot.mjs。
// node scripts/research/corp-snapshot.mjs <短名…|--all> [--esi-only]
// --esi-only 只刷新 ESI，不请求 zKillboard。
import fs from 'node:fs';
import path from 'node:path';
import { SNAPSHOT_HEADERS, SNAPSHOT_REQUESTS, applySnapshot, corpSnapshot } from '../corp-snapshot.mjs';
import { createRequestGuard } from './request-guard.mjs';

const root = path.resolve(import.meta.dirname, '../../src/corps');
const args = process.argv.slice(2);
const esiOnly = args.includes('--esi-only');
const named = args.filter(arg => !arg.startsWith('--'));
if (!named.length && !args.includes('--all')) {
  console.error('用法：node scripts/research/corp-snapshot.mjs <短名…|--all> [--esi-only]');
  process.exit(2);
}
const slugs = args.includes('--all')
  ? fs.readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name)
  : named;
const today = new Date().toISOString().slice(0, 10);
const request = createRequestGuard({ limit: slugs.length * SNAPSHOT_REQUESTS });

async function json(url) {
  const response = await request(url, { headers: SNAPSHOT_HEADERS });
  if (!response.ok) throw new Error(`取数失败：HTTP ${response.status} ${url}`);
  return response.json();
}

for (const slug of slugs) {
  const file = path.join(root, slug, `${slug}.json`);
  if (!fs.existsSync(file)) throw new Error(`没有军团档案：${file}`);
  const archive = JSON.parse(fs.readFileSync(file, 'utf8'));
  const next = applySnapshot(archive, await corpSnapshot(archive.corp.id, { json, today, esiOnly }));
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`${slug}：快照已写入`);
}
