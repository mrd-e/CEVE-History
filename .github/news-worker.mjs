// 同一个 Worker 管两件互不阻塞的事：天书订阅检测（每 10 分钟）与军团月榜检查（每天一次），见 ADR 0005、0013。
const site = 'https://www.eveonline.com';
const repository = 'mrd-e/CEVE-History';
const workflow = `https://api.github.com/repos/${repository}/actions/workflows/news.yml`;
const corpsWorkflow = `https://api.github.com/repos/${repository}/actions/workflows/corps.yml`;
// 军团月榜每天 UTC 06:00（北京时间 14:00）查一次；上月最后一天的击杀存档约 1 日 10:00 UTC 发布，2 日起才处理。
// 只导出 default：Cloudflare 模块 Worker 的具名导出留给入口类。
const CORPS_CHECK_HOUR = 6;
const CORPS_FIRST_DAY = 2;
const loreSite = 'https://universe.eveonline.com';
// 与 scripts/news-lore.mjs 的 LORE_COLUMNS、scripts/ci-news/sync.py 同序，测试核对三处一致。
const loreColumns = ['new-eden-news', 'interstellar-correspondents', 'chronicles', 'short-stories',
  'scientific-articles', 'empires', 'factions', 'lore'];

async function checked(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${url} 返回 HTTP ${response.status}`);
  return response;
}

async function patchChanged(state) {
  const news = await (await checked(`${site}/news`)).text();
  const slug = news.match(/<a\b[^>]*href="\/news\/view\/(patch-notes-version-[\d-]+)"[^>]*>\s*<strong>Patch Notes<\/strong>/i)?.[1];
  if (!slug) throw new Error('官网新闻页未找到当前补丁');
  if (slug !== state.patch) return true;
  const html = await (await checked(`${site}/news/view/${slug}`)).text();
  const script = html.match(/window\.APOLLO_STATE\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/);
  if (!script) throw new Error('补丁页缺少文章数据');
  const data = JSON.parse(script[1]);
  const resolve = value => value?.__ref ? data[value.__ref] : value;
  for (const [key, value] of Object.entries(data.ROOT_QUERY)) {
    if (!key.startsWith('articleCollection(')) continue;
    const args = JSON.parse(key.slice('articleCollection('.length, -1));
    if (args.locale !== 'en' || args.where?.slug !== slug) continue;
    const article = resolve(resolve(value)?.items?.[0]);
    const updated = resolve(article?.sys)?.publishedAt;
    if (updated) return updated !== state.patchPublishedAt;
  }
  throw new Error('补丁页缺少英文版本时间');
}

// 正史栏目 RSS 的 pubDate 是最后修改时间；起点前首发的旧文由收录任务按原文发布日期排除。
async function loreChanged(lore) {
  if (!lore) return false;
  for (const column of loreColumns) {
    const rss = await (await checked(`${loreSite}/feed/${column}.rss`)).text();
    const items = [...rss.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
    if (!items.length) throw new Error(`正史 ${column} RSS 缺少条目`);
    for (const [, item] of items) {
      const key = item.match(/<link>\s*https:\/\/universe\.eveonline\.com\/([a-z0-9-]+\/[A-Za-z0-9][A-Za-z0-9-]*)\/?\s*<\/link>/i)?.[1];
      const updated = Date.parse(item.match(/<pubDate>([^<]+)<\/pubDate>/i)?.[1]);
      if (!key || Number.isNaN(updated)) throw new Error(`正史 ${column} RSS 条目格式异常`);
      const day = new Date(updated).toISOString().slice(0, 10);
      if (day >= lore.since && !lore.seen.includes(key) && !lore.pending.includes(key)) return true;
    }
  }
  return false;
}

// 没有未完成的运行才唤起，避免同一工作流排队重复。
async function dispatchIdle(url, env) {
  const headers = { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'User-Agent': 'ceve-history-news' };
  const runs = await (await checked(`${url}/runs?branch=main&per_page=5`, { headers })).json();
  if (runs.workflow_runs.some(run => run.status !== 'completed')) return;
  await checked(`${url}/dispatches`, {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'main' })
  });
}

async function news(event, env) {
  const stateResponse = await fetch(`https://raw.githubusercontent.com/${repository}/main/.github/news-state.json`);
  if (!stateResponse.ok && stateResponse.status !== 404) throw new Error(`读取订阅状态失败 HTTP ${stateResponse.status}`);
  const state = stateResponse.ok ? await stateResponse.json() : null;
  // 额度恢复前不调度翻译；已完成文章仍可请求部署。
  if (state?.modelRetryAfter && Date.parse(state.modelRetryAfter) > event.scheduledTime && !state.deploy) return;
  const rss = await (await checked(`${site}/rss`)).text();
  const items = [...rss.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
  if (!items.length) throw new Error('RSS 缺少新闻条目');
  const hasNewArticle = items.map(([, item]) => {
    const slug = item.match(/<link>\s*https?:\/\/(?:www\.)?eveonline\.com\/(?:en\/)?news\/view\/([\w-]+)\/?(?:[?#][^<]*)?\s*<\/link>/i)?.[1];
    if (!slug) throw new Error('RSS 新闻链接格式异常');
    return slug;
  }).some(slug => !state?.feed.includes(slug) && !state?.baseline.includes(slug));
  const hourly = new Date(event.scheduledTime).getUTCMinutes() === 0;
  if (state && !hasNewArticle && !(hourly && (state.pending.length || state.lore?.pending.length || state.deploy ||
    await patchChanged(state) || await loreChanged(state.lore)))) return;
  await dispatchIdle(workflow, env);
}

// 军团月榜：main 上的最新一期早于上一个自然月就唤起；当天失败的，次日同一时刻再查。
async function corps(event, env) {
  const now = new Date(event.scheduledTime);
  if (now.getUTCHours() !== CORPS_CHECK_HOUR || now.getUTCMinutes() !== 0 || now.getUTCDate() < CORPS_FIRST_DAY) return;
  const response = await fetch(`https://raw.githubusercontent.com/${repository}/main/src/_data/corpMonthly.json`);
  if (!response.ok && response.status !== 404) throw new Error(`读取军团月榜失败 HTTP ${response.status}`);
  const latest = response.ok ? (await response.json()).months?.at(-1) ?? '' : '';
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
  if (latest >= target) return;
  await dispatchIdle(corpsWorkflow, env);
}

export default {
  // 两件事各自跑完；任一出错，等另一件也结束后再报告失败。
  async scheduled(event, env) {
    const results = await Promise.allSettled([news(event, env), corps(event, env)]);
    const failed = results.find(result => result.status === 'rejected');
    if (failed) throw failed.reason;
  }
};
