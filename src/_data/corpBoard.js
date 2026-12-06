// 军团月榜：读 corpMonthly.json（corps:monthly 生成），在已上线军团页之间排一次名，目录、详情与活跃判定共用。
import fs from 'node:fs';
import path from 'node:path';
import { corpUnwritten } from '../../scripts/activity.mjs';
import { loadCorps } from '../../scripts/corp-workbench.mjs';
import { RANK_LIMIT, RANK_MIN_PILOTS, RANK_WEIGHTS, INTENSITY_MIN_PILOTS, corpBoard } from '../../scripts/corp-ranking.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const file = path.join(root, 'src/_data/corpMonthly.json');

export default function () {
  const store = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const pool = new Set(loadCorps(root).filter(({ body }) => !corpUnwritten(body)).map(({ archive }) => archive.corp.id));
  const { month, corps } = corpBoard(store, pool);
  const summaries = Object.fromEntries(corps);
  return {
    month,
    label: month ? `${Number(month.slice(0, 4))} 年 ${Number(month.slice(5, 7))} 月` : '',
    monthName: month ? `${Number(month.slice(5, 7))} 月` : '',
    ranked: Object.values(summaries).filter(item => item.rank).length,
    rules: {
      weights: Object.fromEntries(Object.entries(RANK_WEIGHTS).map(([key, weight]) => [key, Math.round(weight * 100)])),
      floor: INTENSITY_MIN_PILOTS,
      minPilots: RANK_MIN_PILOTS,
      limit: RANK_LIMIT,
    },
    corps: summaries,
  };
}
