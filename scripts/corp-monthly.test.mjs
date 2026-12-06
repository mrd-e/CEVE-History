import test from 'node:test';
import assert from 'node:assert/strict';
import { corpPools, parseArgs, systemZones } from './corp-monthly.mjs';

const now = new Date('2026-12-02T06:00:00Z');

test('参数：默认上一个自然月，可指定月份与不刷新快照', () => {
  assert.deepEqual(parseArgs(['run'], now), { command: 'run', month: '2026-11', refresh: true });
  assert.deepEqual(parseArgs(['run', '--month', '2026-10', '--no-refresh'], now), { command: 'run', month: '2026-10', refresh: false });
  assert.equal(parseArgs([], now).command, 'help');
});

test('参数：月份格式错误、未结束的月份、未知参数都报错', () => {
  assert.throws(() => parseArgs(['run', '--month', '2026-13'], now), /YYYY-MM/);
  assert.throws(() => parseArgs(['run', '--month', '2026-12'], now), /还没过完/);
  assert.throws(() => parseArgs(['run', '--backfill', '12'], now), /未知参数/);
});

test('统计范围含待写军团与名称表华人军团，排名池只含已上线军团', () => {
  const corps = [
    { archive: { corp: { id: 1 } }, body: '正文' },
    { archive: { corp: { id: 2 } }, body: '待写\n' },
  ];
  const names = { corporations: { 3: { name: 'C', chinese: true }, 4: { name: 'D' } } };
  const { scope, pool } = corpPools(corps, names);
  assert.deepEqual([...scope].sort(), [1, 2, 3]);
  assert.deepEqual([...pool], [1]);
});

test('区域表：0.45 起算高安、正数为低安、其余 00，波赫文按星域，J 空间不入表', () => {
  const zones = systemZones([
    { solar_system_id: 30000142, security_status: 0.9459, region_id: 10000002 },
    { solar_system_id: 30000001, security_status: 0.449, region_id: 10000001 },
    { solar_system_id: 30000002, security_status: 0.02, region_id: 10000001 },
    { solar_system_id: 30000003, security_status: -0.1, region_id: 10000001 },
    { solar_system_id: 30000021, security_status: -1, region_id: 10000070 },
    { solar_system_id: 31000005, security_status: -1, region_id: 11000031 },
  ]);
  assert.deepEqual(zones, { high: [30000142], low: [30000001, 30000002], null: [30000003], pochven: [30000021] });
});
