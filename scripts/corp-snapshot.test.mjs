import test from 'node:test';
import assert from 'node:assert/strict';
import { applySnapshot, corpSnapshot, monthIskDestroyed } from './corp-snapshot.mjs';

const responses = {
  '/corporations/7/': { name: 'Seven', ticker: 'SVN', member_count: 42, ceo_id: 90, alliance_id: 99, date_founded: '2020-01-02T00:00:00Z', description: '招新 QQ群 123456789' },
  '/characters/90/': { name: 'Boss' },
  '/alliances/99/': { name: 'Alliance', ticker: 'ALI' },
};
const stats = { shipsDestroyed: 10, shipsLost: 4, iskDestroyed: 1.6e9, months: { 202610: { iskDestroyed: 5e8 }, 202611: { iskDestroyed: 1.1e9 } }, labels: {}, recentLabels: {} };
const json = async url => {
  if (url.includes('zkillboard.com')) return stats;
  return responses[new URL(url).pathname.replace('/latest', '')];
};

test('快照只写 esi、zkb，不改人工字段，也不再换算武德', async () => {
  const archive = { corp: { id: 7, cn_name: '七', style: 'forge' }, recruitment: { last_seen: '2026-10-01' } };
  const next = applySnapshot(archive, await corpSnapshot(7, { json, today: '2026-12-02' }));
  assert.deepEqual(next.corp, archive.corp);
  assert.deepEqual(next.recruitment, archive.recruitment);
  assert.equal(next.esi.alliance.ticker, 'ALI');
  assert.equal(next.esi.qq, '123456789');
  assert.equal(next.zkb.kills, 10);
  assert.equal(next.zkb.last_active, '2026-11');
});

test('只刷 ESI 时不请求 zKillboard，旧 zkb 保留', async () => {
  const urls = [];
  const spy = async url => { urls.push(url); return json(url); };
  const next = applySnapshot({ corp: { id: 7 }, zkb: { kills: 1 } }, await corpSnapshot(7, { json: spy, today: 't', esiOnly: true }));
  assert.equal(urls.some(url => url.includes('zkillboard')), false);
  assert.deepEqual(next.zkb, { kills: 1 });
});

test('当月摧毁 ISK 取 zKB 月表，缺月为 null', () => {
  assert.equal(monthIskDestroyed(stats, '2026-11'), 1.1e9);
  assert.equal(monthIskDestroyed(stats, '2026-09'), null);
});
