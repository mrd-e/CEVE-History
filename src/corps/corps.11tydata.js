import { corpRecruitQq, corpStatus, corpUnwritten, corpZones, zoneBreakdown } from '../../scripts/activity.mjs';

// 配置与快照在同名 JSON（Eleventy 目录数据自动读入），这里只算展示字段；月榜摘要来自全站数据 corpBoard。
export default {
  layout: 'corp.njk',
  eleventyComputed: {
    permalink: d => (corpUnwritten(d.page?.rawInput) ? false : `/corps/${d.page.fileSlug}/`),
    displayName: d => d.corp?.cn_name,
    pageTitle: d => `${d.corp?.cn_name}军团志`,
    pageDescription: d => d.corp?.epithet,
    styleKey: d => d.corp?.style ?? 'tycoon',
    monthly: d => d.corpBoard?.corps?.[d.corp?.id] ?? null,
    status: d => corpStatus({ ...d, monthly: d.corpBoard?.corps?.[d.corp?.id] }),
    recruitQq: d => corpRecruitQq(d),
    zones: d => corpZones({ corp: d.corp, zkb: d.zkb, monthly: d.corpBoard?.corps?.[d.corp?.id] })
      .map(zone => ({ ...zone, percent: Math.round(zone.share * 100) })),
    monthlyZones: d => zoneBreakdown(d.corpBoard?.corps?.[d.corp?.id]?.stats?.zones),
    // 正文点名的人物，小号也认，归到本人交给 corpMembers。
    linkedPeople: d => [...String(d.page?.rawInput ?? '').matchAll(/\/p\/(\d+)\//g)].map(m => Number(m[1])),
    emblemSrc: d => `/assets/emblems/corporation-${d.corp?.id}.png`,
  },
};
