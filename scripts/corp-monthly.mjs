// 军团月榜：从 EVE Ref 全服击杀存档统计收录军团的月度活跃，写私有存档与公开月度数据，并刷新上榜军团快照。
// 统计口径、名次与存储取舍在 corp-ranking.mjs；本文件只管下载、解包、读写与命令行。
// EVE Ref 存档是官方允许整包下载的数据集，不走取材限流；zKillboard 与 ESI 的快照请求经 research/request-guard.mjs。
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { corpUnwritten } from './activity.mjs';
import { loadCorps } from './corp-workbench.mjs';
import {
  EVEREF_KILLMAILS, archiveMonth, createJsonSplitter, createMonthTally, isMonth, mergePublic, monthDays, monthOf,
  needsPrevious, previousMonth, rankMonth, statsFromArchive, zoneOf, zoneTable,
} from './corp-ranking.mjs';
import { SNAPSHOT_HEADERS, SNAPSHOT_REQUESTS, applySnapshot, corpSnapshot, monthIskDestroyed } from './corp-snapshot.mjs';
import { createRequestGuard } from './research/request-guard.mjs';
import { requireKb, resolve } from './workspace.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
export const PUBLIC_FILE = 'src/_data/corpMonthly.json';
export const ARCHIVE_DIR = 'docs/corp-activity';
export const ZONE_FILE = 'scripts/data/system-zones.json';
const NAMES = 'src/_data/entityNames.json';
const REFERENCE_DATA = 'https://data.everef.net/reference-data/reference-data-latest.tar.xz';
const POCHVEN_REGION = 10000070;
const HEADERS = { 'User-Agent': 'CEVE-History corp-monthly' };
const DAY_ATTEMPTS = 2;

export const HELP = `军团月榜
  npm run corps:monthly -- run [--month YYYY-MM] [--no-refresh]
      统计上一个自然月（或指定月份），写私有存档 ${ARCHIVE_DIR}/YYYY-MM.json 与公开数据 ${PUBLIC_FILE}；
      公开数据缺前一个月时先从私有存档取，没有再一并统计。--no-refresh 不刷新上榜军团的 ESI 与 zKB 快照。
  npm run corps:monthly -- systems
      从 EVE Ref 参考数据重新生成星系区域表 ${ZONE_FILE}。`;

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};
const log = message => console.error(message);

export function parseArgs(args, now = new Date()) {
  const [command, ...rest] = args;
  if (!['run', 'systems'].includes(command)) return { command: 'help' };
  const options = { command, month: previousMonth(monthOf(now)), refresh: true };
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === '--month' && command === 'run') options.month = rest[++i];
    else if (rest[i] === '--no-refresh' && command === 'run') options.refresh = false;
    else throw new Error(`未知参数：${rest[i]}`);
  }
  if (!isMonth(options.month)) throw new Error(`月份须为 YYYY-MM：${options.month}`);
  if (options.month >= monthOf(now)) throw new Error(`${options.month} 还没过完，只能统计已结束的月份`);
  return options;
}

async function fetchOk(url, init = {}) {
  const response = await fetch(url, { ...init, headers: { ...HEADERS, ...init.headers }, signal: AbortSignal.timeout(180000) });
  if (!response.ok) throw new Error(`下载失败：HTTP ${response.status} ${url}`);
  return response;
}

// 把下载流交给系统 tar 解包到标准输出；Ubuntu 的 GNU tar 与 Windows 自带的 bsdtar 都认这组参数。
async function untar(response, flags, member, onChunk) {
  const tar = spawn('tar', [flags, '-', ...(member ? [member] : [])], { stdio: ['pipe', 'pipe', 'pipe'] });
  let stderr = '';
  tar.stderr.setEncoding('utf8').on('data', text => { stderr += text; });
  tar.stdout.setEncoding('utf8').on('data', onChunk);
  const exit = new Promise((done, fail) => {
    tar.on('error', fail);
    tar.on('close', code => (code === 0 ? done() : fail(new Error(`tar 解包失败（退出码 ${code}）：${stderr.trim()}`))));
  });
  Readable.fromWeb(response.body).on('error', error => tar.stdin.destroy(error)).pipe(tar.stdin);
  await exit;
}

async function readDay(day) {
  const killmails = [];
  const splitter = createJsonSplitter(text => {
    const { killmail_id, killmail_time, victim, attackers, solar_system_id } = JSON.parse(text);
    killmails.push({ killmail_id, killmail_time, victim, attackers, solar_system_id });
  });
  const response = await fetchOk(`${EVEREF_KILLMAILS}${day.slice(0, 4)}/killmails-${day}.tar.bz2`);
  await untar(response, '-xjOf', null, chunk => splitter.push(chunk));
  splitter.end();
  // 存档内顺序不保证按时间；归场次要求按时间先后送入累加器。
  return killmails.sort((a, b) => a.killmail_time.localeCompare(b.killmail_time) || a.killmail_id - b.killmail_id);
}

// 迟到的击杀会原地补进旧文件，所以只查每天都有条数，不比对总数。
async function assertMonthComplete(month) {
  const totals = await (await fetchOk(`${EVEREF_KILLMAILS}totals.json`)).json();
  const missing = monthDays(month).filter(day => !(totals[day.replaceAll('-', '')] > 0));
  if (missing.length) throw new Error(`EVE Ref 存档未齐，缺 ${missing.join('、')}；稍后重跑`);
}

// 表外的新伊甸星系（新开星系）向 ESI 查一次安全等级，当次运行内缓存。
function createSystemResolver(json) {
  const cache = new Map();
  return {
    cache,
    async prepare(systemIds, table) {
      for (const id of systemIds) {
        if (cache.has(id) || zoneOf(id, table, () => 'unknown') !== 'unknown') continue;
        const system = await json(`https://esi.evetech.net/latest/universe/systems/${id}/?datasource=tranquility`);
        cache.set(id, system.security_status >= 0.45 ? 'high' : system.security_status > 0 ? 'low' : 'null');
      }
    },
    zone: id => cache.get(id),
  };
}

async function computeMonth(month, scope, table, resolver) {
  await assertMonthComplete(month);
  const tally = createMonthTally(scope);
  let count = 0;
  for (const day of monthDays(month)) {
    let killmails;
    for (let attempt = 1; !killmails; attempt += 1) {
      try { killmails = await readDay(day); }
      catch (error) {
        if (attempt >= DAY_ATTEMPTS) throw error;
        log(`${day}：${error.message}，重试`);
      }
    }
    await resolver.prepare(new Set(killmails.map(mail => mail.solar_system_id)), table);
    for (const mail of killmails) tally.add(mail, zoneOf(mail.solar_system_id, table, resolver.zone));
    count += killmails.length;
    log(`${day}：${killmails.length} 条`);
  }
  log(`${month}：共 ${count} 条击杀记录`);
  return tally.result();
}

// 统计范围：全部军团档案（含待写）加上名称表已标华人的军团；排名池只看已上线军团页。
export function corpPools(corps, names) {
  const scope = new Set(corps.map(({ archive }) => archive.corp.id));
  for (const [id, entry] of Object.entries(names?.corporations ?? {})) if (entry.chinese) scope.add(Number(id));
  const pool = new Set(corps.filter(({ body }) => !corpUnwritten(body)).map(({ archive }) => archive.corp.id));
  return { scope, pool };
}

async function refreshRanked(month, stats, ranking, corps) {
  const ranked = [...ranking].filter(([, item]) => item.rank).sort((a, b) => a[1].rank - b[1].rank);
  const request = createRequestGuard({ limit: ranked.length * SNAPSHOT_REQUESTS + 20 });
  const json = async url => {
    const response = await request(url, { headers: SNAPSHOT_HEADERS });
    if (!response.ok) throw new Error(`取数失败：HTTP ${response.status} ${url}`);
    return response.json();
  };
  const byId = new Map(corps.map(item => [item.archive.corp.id, item]));
  const today = new Date().toISOString().slice(0, 10);
  const failed = [];
  for (const [id] of ranked) {
    const { slug, archive } = byId.get(id);
    try {
      const snapshot = await corpSnapshot(id, { json, today });
      const isk = monthIskDestroyed(snapshot.stats, month);
      if (isk !== null) stats.get(id).isk = isk;
      writeJson(path.join(ROOT, 'src/corps', slug, `${slug}.json`), applySnapshot(archive, snapshot));
      log(`${slug}：快照已刷新`);
    } catch (error) {
      failed.push(slug);
      log(`${slug}：快照刷新失败，保留旧快照（${error.message}）`);
    }
  }
  return failed;
}

export async function runMonthly({ month, refresh }) {
  requireKb(ROOT);
  const zoneFile = path.join(ROOT, ZONE_FILE);
  if (!fs.existsSync(zoneFile)) throw new Error(`缺星系区域表 ${ZONE_FILE}，先运行 npm run corps:monthly -- systems`);
  const table = zoneTable(readJson(zoneFile));
  const publicFile = path.join(ROOT, PUBLIC_FILE);
  let store = fs.existsSync(publicFile) ? readJson(publicFile) : null;
  const corps = loadCorps(ROOT);
  const { scope, pool } = corpPools(corps, readJson(path.join(ROOT, NAMES)));
  const archiveFile = target => resolve(ROOT, `${ARCHIVE_DIR}/${target}.json`);
  const esi = createRequestGuard({ limit: 200 });
  const resolver = createSystemResolver(async url => {
    const response = await esi(url, { headers: SNAPSHOT_HEADERS });
    if (!response.ok) throw new Error(`取数失败：HTTP ${response.status} ${url}`);
    return response.json();
  });

  const months = [];
  if (needsPrevious(store, month)) {
    const previous = previousMonth(month);
    if (fs.existsSync(archiveFile(previous))) {
      store = mergePublic(store, previous, statsFromArchive(readJson(archiveFile(previous))), new Date().toISOString());
      log(`${previous}：取自私有存档`);
    } else {
      months.push(previous);
    }
  }
  months.push(month);

  const summary = { month, failed: [] };
  for (const target of months) {
    const stats = await computeMonth(target, scope, table, resolver);
    const ranking = rankMonth(stats, pool);
    if (target === month && refresh) summary.failed = await refreshRanked(target, stats, ranking, corps);
    const generated = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    // 先写私有存档，再写公开文件：公开数据更新了就不会再重跑，存档不能落后。
    writeJson(archiveFile(target), archiveMonth({ month: target, generated, pool: scope, stats, ranking }));
    store = mergePublic(store, target, stats, generated);
    writeJson(publicFile, store);
    summary.ranking = ranking;
    summary.stats = stats;
  }
  if (resolver.cache.size) log(`有 ${resolver.cache.size} 个星系不在区域表里，已按 ESI 归类；请运行 systems 重新生成区域表`);
  return { ...summary, corps };
}

// 区域表：高安（≥0.45）、低安（>0）、00 与波赫文（星域 10000070）各列星系 ID；J 空间与深渊按 ID 段判断，不入表。
export function systemZones(systems) {
  const zones = { high: [], low: [], null: [], pochven: [] };
  for (const system of systems) {
    const id = system.solar_system_id;
    if (!(id >= 30000000 && id < 31000000)) continue;
    const key = system.region_id === POCHVEN_REGION ? 'pochven'
      : system.security_status >= 0.45 ? 'high' : system.security_status > 0 ? 'low' : 'null';
    zones[key].push(id);
  }
  for (const list of Object.values(zones)) list.sort((a, b) => a - b);
  return zones;
}

async function buildSystems() {
  let text = '';
  await untar(await fetchOk(REFERENCE_DATA), '-xJOf', 'solar_systems.json', chunk => { text += chunk; });
  const data = JSON.parse(text);
  const zones = systemZones(Array.isArray(data) ? data : Object.values(data));
  writeJson(path.join(ROOT, ZONE_FILE), { source: REFERENCE_DATA, generated: new Date().toISOString().slice(0, 10), ...zones });
  return zones;
}

function printBoard({ month, ranking, stats, corps, failed }) {
  const slugOf = new Map(corps.map(({ slug, archive }) => [archive.corp.id, slug]));
  const ranked = [...ranking].filter(([, item]) => item.rank).sort((a, b) => a[1].rank - b[1].rank);
  console.log(`${month} 月榜：${ranked.length} 家上榜，${[...stats.values()].filter(item => item.pilots).length} 家有活动`);
  for (const [id, item] of ranked) {
    const { pilots, kills, battles, sorties } = stats.get(id);
    console.log(`${String(item.rank).padStart(2)}. ${slugOf.get(id)}  综合 ${item.score}  活跃 ${pilots}  击杀 ${kills}  参战 ${battles} 场  出勤 ${sorties} 人次`);
  }
  if (failed.length) console.log(`快照刷新失败：${failed.join('、')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.command === 'help') {
      console.log(HELP);
      if (process.argv[2] && process.argv[2] !== '--help') process.exitCode = 2;
    } else if (options.command === 'systems') {
      const zones = await buildSystems();
      console.log(`区域表已生成：高安 ${zones.high.length}、低安 ${zones.low.length}、00 ${zones.null.length}、波赫文 ${zones.pochven.length}`);
    } else {
      printBoard(await runMonthly(options));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = process.exitCode || (/^(未知参数|月份须为|.*还没过完)/.test(error.message) ? 2 : 1);
  }
}
