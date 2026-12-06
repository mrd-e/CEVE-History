// 军团月榜：击杀记录的统计口径、区域归类、存储取舍、综合分与名次。纯逻辑，不联网、不读写文件；CLI 在 corp-monthly.mjs。
export const RANK_WEIGHTS = { pilots: 0.4, kills: 0.4, intensity: 0.2 };
// 人均出勤的分母下限：一两个号刷出的离谱人均按 5 人摊薄。
export const INTENSITY_MIN_PILOTS = 5;
export const RANK_MIN_PILOTS = 5;
export const RANK_LIMIT = 50;
// 一场战斗：同一星系里前后相隔不超过 1 小时的击杀记录。出勤按场算，一场打出再多条记录也只算一次。
export const BATTLE_GAP_MINUTES = 60;
export const ZONE_KEYS = ['high', 'low', 'null', 'wh', 'pochven'];
export const EVEREF_KILLMAILS = 'https://data.everef.net/killmails/';

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
export const isMonth = value => MONTH.test(value ?? '');

const monthIndex = month => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;
const monthFromIndex = index => `${Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`;
export const previousMonth = month => monthFromIndex(monthIndex(month) - 1);
export const monthOf = date => date.toISOString().slice(0, 7);
export const daysInMonth = month => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
export const monthEnd = month => `${month}-${String(daysInMonth(month)).padStart(2, '0')}`;
export const monthDays = month => Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);

// tar -O 把存档里的 JSON 首尾相接输出，没有分隔符。按括号深度切出顶层对象，字符串里的括号与转义不计。
export function createJsonSplitter(onText) {
  let pending = '';
  let depth = 0;
  let inString = false;
  let escaped = false;
  return {
    push(chunk) {
      const text = pending + chunk;
      let start = depth ? 0 : -1;
      for (let i = pending.length; i < text.length; i += 1) {
        const char = text[i];
        if (inString) {
          if (escaped) escaped = false;
          else if (char === '\\') escaped = true;
          else if (char === '"') inString = false;
        } else if (char === '"') {
          inString = true;
        } else if (char === '{') {
          if (depth === 0) start = i;
          depth += 1;
        } else if (char === '}') {
          depth -= 1;
          if (depth === 0) {
            onText(text.slice(start, i + 1));
            start = -1;
          } else if (depth < 0) {
            throw new Error('JSON 流括号不配对');
          }
        } else if (depth === 0 && !/\s/.test(char)) {
          throw new Error(`JSON 流在对象之间出现意外字符：${char}`);
        }
      }
      pending = depth ? text.slice(start) : '';
    },
    end() {
      if (depth || inString) throw new Error('JSON 流在对象中途结束');
    },
  };
}

// 星系区域：J 空间按 ID 段判为虫洞，深渊等其他空间不计；新伊甸星系查生成表，表外的交给 resolve 兜底。
export function zoneOf(systemId, table, resolve) {
  if (systemId >= 31000000 && systemId < 32000000) return 'wh';
  if (systemId < 30000000 || systemId >= 31000000) return null;
  for (const key of ['high', 'low', 'null', 'pochven']) {
    if (table[key]?.has(systemId)) return key;
  }
  return resolve ? resolve(systemId) : 'null';
}

export const zoneTable = json => Object.fromEntries(['high', 'low', 'null', 'pochven'].map(key => [key, new Set(json?.[key] ?? [])]));

// 一个月的累加器。pool 是统计范围（军团 ID 集合）；只认有角色 ID 的驾驶员，NPC 与建筑不计人数和出勤。
// 记录须按击杀时间先后送入（跨天也接着送），才能把同一星系相隔不久的记录归成一场战斗。
export function createMonthTally(pool) {
  const corps = new Map();
  const lastInSystem = new Map();
  const gap = BATTLE_GAP_MINUTES * 60000;
  let battleCount = 0;
  const entry = id => {
    if (!corps.has(id)) corps.set(id, { roster: new Map(), battles: new Set(), kills: 0, losses: 0, zones: {} });
    return corps.get(id);
  };
  const appear = (corp, character, battle) => {
    if (!corp.roster.has(character)) corp.roster.set(character, new Set());
    corp.roster.get(character).add(battle);
  };
  const battleOf = killmail => {
    const time = Date.parse(killmail.killmail_time);
    if (Number.isNaN(time)) throw new Error(`击杀记录缺少时间：${killmail.killmail_id ?? '未知 ID'}`);
    const last = lastInSystem.get(killmail.solar_system_id);
    const battle = last && Math.abs(time - last.time) <= gap ? last.battle : ++battleCount;
    lastInSystem.set(killmail.solar_system_id, { time: Math.max(time, last?.time ?? time), battle });
    return battle;
  };
  return {
    add(killmail, zone) {
      const battle = battleOf(killmail);
      const victimCorp = killmail.victim?.corporation_id;
      const touched = new Set();
      const attacking = new Set();
      for (const attacker of killmail.attackers ?? []) {
        if (!pool.has(attacker.corporation_id) || !attacker.character_id) continue;
        appear(entry(attacker.corporation_id), attacker.character_id, battle);
        attacking.add(attacker.corporation_id);
        touched.add(attacker.corporation_id);
      }
      if (pool.has(victimCorp)) {
        const corp = entry(victimCorp);
        corp.losses += 1;
        if (killmail.victim.character_id) appear(corp, killmail.victim.character_id, battle);
        touched.add(victimCorp);
      }
      // 误伤本团只算损失，不算击杀。
      for (const id of attacking) if (id !== victimCorp) corps.get(id).kills += 1;
      for (const id of touched) {
        corps.get(id).battles.add(battle);
        if (zone) corps.get(id).zones[zone] = (corps.get(id).zones[zone] ?? 0) + 1;
      }
    },
    result() {
      return new Map([...corps].map(([id, corp]) => {
        const sorties = [...corp.roster].map(([character, battles]) => [character, battles.size]);
        return [id, {
          pilots: corp.roster.size,
          kills: corp.kills,
          losses: corp.losses,
          battles: corp.battles.size,
          sorties: sorties.reduce((sum, [, count]) => sum + count, 0),
          zones: ZONE_KEYS.reduce((zones, key) => (corp.zones[key] ? { ...zones, [key]: corp.zones[key] } : zones), {}),
          roster: Object.fromEntries(sorties.sort((a, b) => b[1] - a[1] || a[0] - b[0])),
        }];
      }));
    },
  };
}

// 人均出勤：每个活跃角色平均参加几场战斗。
export const intensityOf = ({ pilots, sorties }) => sorties / Math.max(pilots, INTENSITY_MIN_PILOTS);
const round1 = value => Math.round(value * 10) / 10;

// 单项得分：按数值本身对数折算到 0–100，当月该项最高的军团记 100。
// 对数让差距按“翻了几倍”计：多一倍就多一截分，但十倍的体量也不会把别人压成零。
export const metricScore = (value, max) => (max > 0 ? 100 * Math.log1p(value) / Math.log1p(max) : 0);

// 综合分 = Σ 权重 × 单项得分。stats：军团 ID → 当月数字；pool：参与排名的军团（已上线军团页）。返回 ID → { score, rank, position }。
export function rankMonth(stats, pool) {
  const active = [...pool].filter(id => stats.get(id)?.pilots > 0).map(id => ({ id, ...stats.get(id) }));
  const metrics = { pilots: item => item.pilots, kills: item => item.kills, intensity: intensityOf };
  const max = Object.fromEntries(Object.entries(metrics).map(([key, pick]) => [key, Math.max(0, ...active.map(pick))]));
  const scored = active.map(item => ({
    ...item,
    score: round1(Object.entries(RANK_WEIGHTS)
      .reduce((sum, [key, weight]) => sum + weight * metricScore(metrics[key](item), max[key]), 0)),
  }));
  scored.sort((a, b) => b.score - a.score || b.pilots - a.pilots || b.kills - a.kills || a.id - b.id);
  let ranked = 0;
  return new Map(scored.map((item, index) => {
    const eligible = ranked < RANK_LIMIT && item.pilots >= RANK_MIN_PILOTS;
    if (eligible) ranked += 1;
    return [item.id, { score: item.score, rank: eligible ? ranked : null, position: index + 1 }];
  }));
}

// 名次升降：本月未上榜不论升降；上月未上榜记新上榜。
export function rankChange(rank, previousRank) {
  if (!rank) return null;
  if (!previousRank) return { kind: 'new', by: 0 };
  if (rank === previousRank) return { kind: 'same', by: 0 };
  return rank < previousRank ? { kind: 'up', by: previousRank - rank } : { kind: 'down', by: rank - previousRank };
}

const METRIC_KEYS = ['pilots', 'kills', 'losses', 'battles', 'sorties'];
export const publicEntry = ({ pilots, kills, losses, battles, sorties, zones, isk }) => ({
  pilots, kills, losses, battles, sorties, zones, ...(Number.isFinite(isk) ? { isk } : {}),
});

// 较上月增减；上月无战报时为 null，页面写“上月无战报”。
export function monthOverMonth(current, previous) {
  if (!current || !previous) return null;
  const change = Object.fromEntries(METRIC_KEYS.map(key => [key, current[key] - previous[key]]));
  return { ...change, intensity: round1(intensityOf(current) - intensityOf(previous)) };
}

// 公开文件只留最新一期与它的前一个自然月；更早的月份删掉，只在私有存档里。
export function mergePublic(store, month, entries, updated) {
  const corps = {};
  for (const [id, months] of Object.entries(store?.corps ?? {})) corps[id] = { ...months };
  for (const months of Object.values(corps)) delete months[month];
  for (const [id, stats] of entries) (corps[id] ??= {})[month] = publicEntry(stats);
  const latest = [...(store?.months ?? []), month].sort().at(-1);
  const keep = new Set([latest, previousMonth(latest)]);
  const months = [...new Set([...(store?.months ?? []), month])].filter(item => keep.has(item)).sort();
  for (const [id, byMonth] of Object.entries(corps)) {
    for (const key of Object.keys(byMonth)) if (!keep.has(key)) delete byMonth[key];
    if (!Object.keys(byMonth).length) delete corps[id];
  }
  return { updated, source: EVEREF_KILLMAILS, months, corps: sortKeys(corps) };
}

const sortKeys = object => Object.fromEntries(Object.entries(object).sort(([a], [b]) => Number(a) - Number(b)));

// 目标月的前一个月不在公开文件里时，先补齐它，升降才有对照。
export const needsPrevious = (store, month) => !store?.months?.includes(previousMonth(month));

// 私有库存档：当时的数字、冻结的分数与名次、角色出场名单。日后收录范围或权重变了也不改写。
export function archiveMonth({ month, generated, pool, stats, ranking }) {
  const corps = {};
  for (const [id, item] of [...stats].sort((a, b) => a[0] - b[0])) {
    const ranked = ranking.get(id);
    corps[id] = { ...publicEntry(item), score: ranked?.score ?? null, rank: ranked?.rank ?? null, roster: item.roster };
  }
  return { month, generated, source: EVEREF_KILLMAILS, pool: [...pool].sort((a, b) => a - b), corps };
}

export const statsFromArchive = archive => new Map(Object.entries(archive?.corps ?? {})
  .map(([id, item]) => [Number(id), publicEntry(item)]));

export const statsFromPublic = (store, month) => new Map(Object.entries(store?.corps ?? {})
  .filter(([, months]) => months[month])
  .map(([id, months]) => [Number(id), months[month]]));

// 构建期给每家军团用的月度摘要：本期与上期数字、名次、升降、较上月；活跃与区域判定用两期合计。
export function corpBoard(store, pool) {
  const months = store?.months ?? [];
  const month = months.at(-1) ?? '';
  if (!month) return { month: '', corps: new Map() };
  const previous = previousMonth(month);
  const current = statsFromPublic(store, month);
  const before = statsFromPublic(store, previous);
  const ranking = rankMonth(current, pool);
  const previousRanking = months.includes(previous) ? rankMonth(before, pool) : new Map();
  const corps = new Map();
  for (const id of pool) {
    const stats = current.get(id) ?? null;
    const last = before.get(id) ?? null;
    const ranked = ranking.get(id) ?? null;
    const zones = {};
    for (const item of [stats, last]) {
      for (const [key, count] of Object.entries(item?.zones ?? {})) zones[key] = (zones[key] ?? 0) + count;
    }
    corps.set(id, {
      month,
      stats: stats && { ...stats, intensity: round1(intensityOf(stats)) },
      score: ranked?.score ?? null,
      rank: ranked?.rank ?? null,
      position: ranked?.position ?? null,
      change: rankChange(ranked?.rank, previousRanking.get(id)?.rank),
      versus: months.includes(previous) ? monthOverMonth(stats, last) : null,
      previousQuiet: months.includes(previous) && !last,
      lastActive: stats ? month : last ? previous : '',
      asOf: monthEnd(month),
      zones,
    });
  }
  return { month, corps };
}
