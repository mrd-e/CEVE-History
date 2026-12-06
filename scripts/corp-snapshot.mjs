// 军团快照取数：ESI 资料与 zKillboard 战绩。只替换档案的 esi、zkb，人工字段不动。
// 导入不发请求；调用方传入经 research/request-guard.mjs 限流的 json(url)。取材命令与月榜共用。
import { decodeCorpDescription, describesInviteOnly, describesRecruiting, qqGroupFromDescription, zoneKeysFromLabels } from './activity.mjs';

export const SNAPSHOT_HEADERS = { 'User-Agent': 'CEVE-History research' };
// 每家最多 4 次请求：军团、CEO、联盟、zKB。
export const SNAPSHOT_REQUESTS = 4;

const esiUrl = pathname => `https://esi.evetech.net/latest${pathname}?datasource=tranquility`;

export async function corpSnapshot(id, { json, today, esiOnly = false }) {
  const corp = await json(esiUrl(`/corporations/${id}/`));
  // ceo_id 为 1 表示军团已无 CEO，ESI 查不到该角色。
  const ceo = corp.ceo_id > 1 ? await json(esiUrl(`/characters/${corp.ceo_id}/`)) : { name: '无' };
  const alliance = corp.alliance_id ? await json(esiUrl(`/alliances/${corp.alliance_id}/`)) : null;
  const description = decodeCorpDescription(corp.description);
  const esi = {
    name: corp.name,
    ticker: corp.ticker,
    member_count: corp.member_count,
    ceo: { id: corp.ceo_id, name: ceo.name },
    alliance: alliance ? { id: corp.alliance_id, name: alliance.name, ticker: alliance.ticker } : null,
    date_founded: corp.date_founded?.slice(0, 10) ?? '',
    open_recruiting: describesRecruiting(description),
    invite_only: describesInviteOnly(description),
    qq: qqGroupFromDescription(description),
    as_of: today,
  };
  if (esiOnly) return { esi };
  const stats = await json(`https://zkillboard.com/api/stats/corporationID/${id}/`);
  const months = Object.keys(stats?.months ?? {}).sort();
  const zkb = {
    kills: stats?.shipsDestroyed ?? 0,
    lost: stats?.shipsLost ?? 0,
    isk_destroyed: Math.round(stats?.iskDestroyed ?? 0),
    rank: stats?.rankings?.alltime?.all?.ranks?.overall ?? null,
    rank_recent: stats?.rankings?.recent?.all?.ranks?.overall ?? null,
    zones: zoneKeysFromLabels(stats?.labels),
    zones_recent: zoneKeysFromLabels(stats?.recentLabels),
    last_active: months.at(-1)?.replace(/^(\d{4})(\d{2})$/, '$1-$2') ?? '',
    as_of: today,
  };
  return { esi, zkb, stats };
}

// zKB 统计里某月（YYYY-MM）的摧毁 ISK；没有这个月时为 null。
export function monthIskDestroyed(stats, month) {
  const value = stats?.months?.[month.replace('-', '')]?.iskDestroyed;
  return Number.isFinite(value) ? Math.round(value) : null;
}

export const applySnapshot = (archive, { esi, zkb }) => ({ ...archive, esi, ...(zkb ? { zkb } : {}) });
