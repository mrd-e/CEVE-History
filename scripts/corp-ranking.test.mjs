import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATTLE_GAP_MINUTES, RANK_LIMIT, RANK_MIN_PILOTS, RANK_WEIGHTS, INTENSITY_MIN_PILOTS,
  archiveMonth, corpBoard, createJsonSplitter, createMonthTally, intensityOf, mergePublic, monthDays,
  metricScore, monthOverMonth, needsPrevious, previousMonth, rankChange, rankMonth, statsFromArchive, zoneOf, zoneTable,
} from './corp-ranking.mjs';

const US = 100;
const THEM = 200;
const pool = new Set([US, THEM]);
const pilot = (character_id, corporation_id) => ({ character_id, corporation_id });
const T0 = Date.parse('2026-11-15T12:00:00Z');
// minutes：距 T0 的分钟数；同一星系相隔 60 分钟以内归同一场。
const mail = (victim, attackers, solar_system_id = 30000001, minutes = 0) => ({
  killmail_time: new Date(T0 + minutes * 60000).toISOString(), victim, attackers, solar_system_id,
});

test('常量与规格一致：权重 40/40/20，5 人下限，前 50 名，一场战斗以 60 分钟为界', () => {
  assert.deepEqual(RANK_WEIGHTS, { pilots: 0.4, kills: 0.4, intensity: 0.2 });
  assert.equal(BATTLE_GAP_MINUTES, 60);
  assert.equal(INTENSITY_MIN_PILOTS, 5);
  assert.equal(RANK_MIN_PILOTS, 5);
  assert.equal(RANK_LIMIT, 50);
});

test('切分器：首尾相接的对象逐个切出，跨块与字符串里的括号、转义都不干扰', () => {
  const out = [];
  const splitter = createJsonSplitter(text => out.push(JSON.parse(text)));
  const stream = '{"a":"}{"}\n{"b":"\\"{"}{"c":{"d":[1,{"e":2}]}}';
  for (let i = 0; i < stream.length; i += 3) splitter.push(stream.slice(i, i + 3));
  splitter.end();
  assert.deepEqual(out, [{ a: '}{' }, { b: '"{' }, { c: { d: [1, { e: 2 }] } }]);
});

test('切分器：流在对象中途结束或夹杂字符时报错', () => {
  const half = createJsonSplitter(() => {});
  half.push('{"a":1');
  assert.throws(() => half.end(), /中途结束/);
  assert.throws(() => createJsonSplitter(() => {}).push('{"a":1}x'), /意外字符/);
});

test('区域：高安、低安、00、波赫文查表，J 空间为虫洞，深渊不计，表外交给兜底', () => {
  const table = zoneTable({ high: [30000142], low: [30002813], null: [30004759], pochven: [30000021] });
  assert.equal(zoneOf(30000142, table), 'high');
  assert.equal(zoneOf(30002813, table), 'low');
  assert.equal(zoneOf(30004759, table), 'null');
  assert.equal(zoneOf(30000021, table), 'pochven');
  assert.equal(zoneOf(31000005, table), 'wh');
  assert.equal(zoneOf(32000100, table), null);
  assert.equal(zoneOf(30099999, table, () => 'low'), 'low');
});

test('一条击杀三名本团驾驶员：击杀加 1、参战 1 场、出勤 3 人次、区域加 1、三人都算活跃', () => {
  const tally = createMonthTally(pool);
  tally.add(mail(pilot(9, 999), [pilot(1, US), pilot(2, US), pilot(3, US), pilot(4, 999), pilot(5, 999)]), 'null');
  const us = tally.result().get(US);
  assert.equal(us.kills, 1);
  assert.equal(us.losses, 0);
  assert.equal(us.battles, 1);
  assert.equal(us.sorties, 3);
  assert.equal(us.pilots, 3);
  assert.deepEqual(us.zones, { null: 1 });
});

test('误伤队友：计损失和出勤，不计击杀；同一条记录的区域只算一次', () => {
  const tally = createMonthTally(pool);
  tally.add(mail(pilot(2, US), [pilot(1, US)]), 'low');
  const us = tally.result().get(US);
  assert.equal(us.kills, 0);
  assert.equal(us.losses, 1);
  assert.equal(us.sorties, 2);
  assert.deepEqual(us.zones, { low: 1 });
});

test('NPC 攻击方与无角色的受害建筑不计人数，统计范围外的军团不记录', () => {
  const tally = createMonthTally(pool);
  tally.add(mail({ corporation_id: US }, [{ corporation_id: 500021 }, pilot(7, THEM)]), 'wh');
  tally.add(mail(pilot(8, 999), [pilot(6, 999)]), 'high');
  const result = tally.result();
  assert.deepEqual(result.get(US), { pilots: 0, kills: 0, losses: 1, battles: 1, sorties: 0, zones: { wh: 1 }, roster: {} });
  assert.equal(result.get(THEM).kills, 1);
  assert.equal(result.has(999), false);
});

test('一场战斗：同一星系相隔 1 小时内的记录归一场，一人一场只算一次出勤', () => {
  const tally = createMonthTally(pool);
  tally.add(mail(pilot(90, 999), [pilot(1, US), pilot(2, US)], 30000001, 0));
  tally.add(mail(pilot(91, 999), [pilot(1, US)], 30000001, 50));
  tally.add(mail(pilot(92, 999), [pilot(1, US)], 30000001, 100));
  const us = tally.result().get(US);
  assert.equal(us.kills, 3);
  assert.equal(us.battles, 1);
  assert.equal(us.sorties, 2);
  assert.deepEqual(us.roster, { 1: 1, 2: 1 });
});

test('一场战斗：换星系或间隔超过 1 小时另算一场，跨午夜照样连上', () => {
  const tally = createMonthTally(pool);
  tally.add(mail(pilot(90, 999), [pilot(1, US)], 30000001, 0));
  tally.add(mail(pilot(91, 999), [pilot(1, US)], 30000002, 10));
  tally.add(mail(pilot(92, 999), [pilot(1, US)], 30000001, 61));
  tally.add(mail(pilot(93, 999), [pilot(1, US)], 30000003, 715));
  tally.add(mail(pilot(94, 999), [pilot(1, US)], 30000003, 745));
  const us = tally.result().get(US);
  assert.equal(us.battles, 4);
  assert.equal(us.sorties, 4);
  assert.deepEqual(us.roster, { 1: 4 });
});

test('击杀记录缺时间时报错', () => {
  const tally = createMonthTally(pool);
  assert.throws(() => tally.add({ killmail_id: 7, victim: pilot(1, US), attackers: [], solar_system_id: 30000001 }), /缺少时间：7/);
});

test('单项得分按数值对数折算：最高者 100、零为 0，每翻一倍加分相同', () => {
  assert.equal(metricScore(1407, 1407), 100);
  assert.equal(metricScore(0, 1407), 0);
  assert.equal(metricScore(5, 0), 0);
  const step = metricScore(63, 1000) - metricScore(31, 1000);
  assert.ok(Math.abs(metricScore(127, 1000) - metricScore(63, 1000) - step) < 1e-9);
});

test('人均出勤按场：出勤人次 ÷ 活跃人数，不足 5 人按 5 人计', () => {
  assert.equal(intensityOf({ pilots: 2, sorties: 30 }), 6);
  assert.equal(intensityOf({ pilots: 30, sorties: 270 }), 9);
});

const stats = entries => new Map(entries.map(([id, pilots, kills, sorties]) => [id, { pilots, kills, losses: 0, battles: 1, sorties, zones: {} }]));

test('综合分按数值算：40% 人数 + 40% 击杀 + 20% 人均出勤，各项对当月最高值对数折算', () => {
  const data = stats([[1, 1407, 8612, 13739], [2, 162, 2283, 2091]]);
  const ranking = rankMonth(data, new Set(data.keys()));
  const topIntensity = 2091 / 162;
  const expect = (pilots, kills, sorties) => Math.round((0.4 * metricScore(pilots, 1407) + 0.4 * metricScore(kills, 8612)
    + 0.2 * metricScore(sorties / pilots, topIntensity)) * 10) / 10;
  assert.equal(ranking.get(1).score, expect(1407, 8612, 13739));
  assert.equal(ranking.get(2).score, expect(162, 2283, 2091));
});

test('人数与击杀都明显领先的团，不会只因人均出勤低被反超', () => {
  const field = [[9, 1407, 8612, 13739], [8, 71, 900, 2279]];
  const data = stats([...field, [1, 256, 3103, 1780], [2, 162, 2283, 2091]]);
  const ranking = rankMonth(data, new Set(data.keys()));
  assert.ok(ranking.get(1).rank < ranking.get(2).rank);
});

test('人均出勤仍有分量：人数相近时出勤高的团排前', () => {
  const data = stats([[9, 1407, 8612, 13739], [1, 200, 2000, 1000], [2, 200, 2000, 3000]]);
  const ranking = rankMonth(data, new Set(data.keys()));
  assert.ok(ranking.get(2).rank < ranking.get(1).rank);
});

test('名次：活跃不足 5 人不上榜，只排前 50，第 51 名未上榜，同分按人数、击杀、ID', () => {
  const data = stats([
    ...Array.from({ length: 51 }, (_, i) => [1000 + i, 100 - i, 1000 - i * 10, (100 - i) * 10]),
    [9, 3, 5000, 900],
  ]);
  const ranking = rankMonth(data, new Set(data.keys()));
  assert.equal(ranking.get(1000).rank, 1);
  assert.equal(ranking.get(1049).rank, 50);
  assert.equal(ranking.get(1050).rank, null);
  assert.equal(ranking.get(9).rank, null);
  const tie = rankMonth(stats([[3, 10, 10, 100], [2, 10, 10, 100]]), new Set([2, 3]));
  assert.equal(tie.get(2).rank, 1);
  assert.equal(tie.get(3).rank, 2);
});

test('名次只在排名池内排，无活动的军团没有名次', () => {
  const data = stats([[1, 10, 10, 100], [2, 20, 20, 200]]);
  const ranking = rankMonth(data, new Set([1, 3]));
  assert.equal(ranking.get(1).rank, 1);
  assert.equal(ranking.has(2), false);
  assert.equal(ranking.has(3), false);
});

test('升降：上升 3 名、下降、持平、新上榜，本月未上榜不论', () => {
  assert.deepEqual(rankChange(12, 15), { kind: 'up', by: 3 });
  assert.deepEqual(rankChange(15, 12), { kind: 'down', by: 3 });
  assert.deepEqual(rankChange(7, 7), { kind: 'same', by: 0 });
  assert.deepEqual(rankChange(12, null), { kind: 'new', by: 0 });
  assert.equal(rankChange(null, 3), null);
});

test('较上月增减；上月无战报时不给增减', () => {
  const now = { pilots: 50, kills: 100, losses: 20, battles: 30, sorties: 400 };
  const before = { pilots: 40, kills: 120, losses: 20, battles: 25, sorties: 300 };
  assert.deepEqual(monthOverMonth(now, before), { pilots: 10, kills: -20, losses: 0, battles: 5, sorties: 100, intensity: 0.5 });
  assert.equal(monthOverMonth(now, null), null);
});

test('月份工具：上月、跨年与当月天数', () => {
  assert.equal(previousMonth('2026-01'), '2025-12');
  assert.equal(monthDays('2028-02').length, 29);
  assert.equal(monthDays('2026-11').at(-1), '2026-11-30');
});

const entry = pilots => ({ pilots, kills: 1, losses: 0, battles: 1, sorties: pilots, zones: { null: 1 } });

test('公开文件写入新一期后只剩两期', () => {
  let store = mergePublic(null, '2026-10', new Map([[US, entry(5)]]), 't1');
  store = mergePublic(store, '2026-11', new Map([[US, entry(6)]]), 't2');
  store = mergePublic(store, '2026-12', new Map([[THEM, entry(7)]]), 't3');
  assert.deepEqual(store.months, ['2026-11', '2026-12']);
  assert.deepEqual(Object.keys(store.corps[US]), ['2026-11']);
  assert.equal(store.corps[THEM]['2026-12'].pilots, 7);
  assert.equal(store.updated, 't3');
});

test('重算最新一期只替换该月，上月不动；没出现的军团删掉该月条目', () => {
  let store = mergePublic(null, '2026-10', new Map([[US, entry(5)]]), 't1');
  store = mergePublic(store, '2026-11', new Map([[US, entry(6)], [THEM, entry(3)]]), 't2');
  store = mergePublic(store, '2026-11', new Map([[US, entry(9)]]), 't3');
  assert.deepEqual(store.months, ['2026-10', '2026-11']);
  assert.equal(store.corps[US]['2026-10'].pilots, 5);
  assert.equal(store.corps[US]['2026-11'].pilots, 9);
  assert.equal(store.corps[THEM], undefined);
});

test('缺前一期时判定要先补齐', () => {
  assert.equal(needsPrevious(null, '2026-11'), true);
  assert.equal(needsPrevious({ months: ['2026-09'] }, '2026-11'), true);
  assert.equal(needsPrevious({ months: ['2026-10'] }, '2026-11'), false);
});

test('私有存档含冻结名次与名单，公开数据不含角色 ID；从存档还原的数字与直接统计一致', () => {
  const tally = createMonthTally(pool);
  for (let i = 0; i < 6; i += 1) tally.add(mail(pilot(90 + i, 999), [pilot(1 + i, US), pilot(2 + i, US)]), 'null');
  const month = tally.result();
  const ranking = rankMonth(month, new Set([US]));
  const archive = archiveMonth({ month: '2026-11', generated: 't', pool, stats: month, ranking });
  assert.equal(archive.corps[US].rank, 1);
  assert.equal(archive.corps[US].roster[2], 1);
  assert.deepEqual(archive.pool, [US, THEM]);
  const store = mergePublic(null, '2026-11', statsFromArchive(archive), 't');
  assert.doesNotMatch(JSON.stringify(store), /roster/);
  assert.deepEqual(store.corps[US]['2026-11'], { pilots: 7, kills: 6, losses: 0, battles: 1, sorties: 7, zones: { null: 6 } });
});

test('构建期摘要：名次、升降、较上月、两期区域合计与活跃基准', () => {
  const big = n => ({ pilots: n, kills: n * 10, losses: 1, battles: n, sorties: n * 20, zones: { null: 30, low: 10 } });
  let store = mergePublic(null, '2026-10', new Map([[US, big(5)], [THEM, big(50)]]), 't');
  store = mergePublic(store, '2026-11', new Map([[US, big(80)], [THEM, big(50)]]), 't');
  const board = corpBoard(store, new Set([US, THEM, 300]));
  const us = board.corps.get(US);
  assert.equal(board.month, '2026-11');
  assert.equal(us.rank, 1);
  assert.deepEqual(us.change, { kind: 'up', by: 1 });
  assert.equal(us.versus.pilots, 75);
  assert.deepEqual(us.zones, { null: 60, low: 20 });
  assert.equal(us.lastActive, '2026-11');
  assert.equal(us.asOf, '2026-11-30');
  const quiet = board.corps.get(300);
  assert.equal(quiet.stats, null);
  assert.equal(quiet.rank, null);
  assert.equal(quiet.lastActive, '');
});
