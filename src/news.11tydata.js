import { newsCards } from '../scripts/news.mjs';

// newsCards 已按条目日期倒序；每日补丁按更新当天归档，跨年合辑可出现在两年。
function archivePages(cards) {
  const byYear = new Map();
  for (const card of cards) {
    if (!byYear.has(card.year)) byYear.set(card.year, []);
    byYear.get(card.year).push(card);
  }
  const years = Array.from(byYear, ([year, items]) => ({
    year, count: items.length, href: `/news/year/${year}/`,
  }));
  const pages = years.map(({ year, href }, index) => ({
    year, href, items: byYear.get(year), years, total: cards.length, newer: years[index - 1], older: years[index + 1],
  }));
  return [{ items: [], years, total: cards.length, ...pages[0], href: '/news/' }, ...pages];
}

export default {
  pagination: {
    // 等自定义集合全部就绪后再分年，预览服务重建时也要拿到完整的新闻卡片。
    data: 'collections',
    size: 1,
    alias: 'archive',
    before: (_keys, { collections }) => archivePages(newsCards(collections.news)),
  },
  eleventyComputed: {
    permalink: data => data.archive.href,
    pageTitle: data => data.archive.year ? `天书 · ${data.archive.year} 年` : '天书',
  },
};
