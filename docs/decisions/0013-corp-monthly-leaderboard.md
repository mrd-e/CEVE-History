# 0013：军团月榜由全服击杀存档统计，Worker 每月唤起，历史只进私有库

- 状态：已采纳
- 日期：2026-12-06（UTC）
- 范围：军团目录与军团页、`corpMonthly.json`、私有库 `corp-activity/`、Cloudflare Worker、军团月榜工作流、军团档案字段
- 关联：[军团规则](../rules-corp.md#月度活跃榜)、[网站设计](../site-design.md)、[ADR 0002](0002-static-site-and-private-kb.md)、[ADR 0005](0005-worker-gated-news-automation.md)、[ADR 0008](0008-concurrent-git-writers.md)、[ADR 0009](0009-facts-judgment-and-review-boundaries.md)

## 背景

军团目录原是一次性快照，在册人数、战绩和“武德”停在开页那天，看不出谁这个月还在打。zKillboard 的军团统计只有每月击杀与损失总数，没有当月出场人数；逐条拉击杀记录再查 ESI 数人头，前 50 家每月要几万次请求。三项印象指数（武德、含神量、声望）以横条展示，既不准确也不好看。

## 决策

- **数据来源**：月度数字只从 EVE Ref 公开的全服每日击杀存档统计，一个月约 30 个文件、约 100 MB，一遍算出统计范围内全部军团，不逐团请求 zKillboard。存档缺任一天就中止，不写半个月。zKillboard 与 ESI 只用于当月上榜军团的快照刷新与当月摧毁 ISK，每家一次，经 `request-guard` 限流。
- **口径与名次**：统计口径、综合分权重、5 人下限、前 50 名与升降规则只在 `scripts/corp-ranking.mjs` 维护，文字说明在军团规则。名次、分数、升降在构建时由同一函数推导，公开文件不另存。名次样式对所有军团相同，不设领奖台。
- **公开与私有分开存**：
  - 公开的 `src/_data/corpMonthly.json` 只存最新一期与上一期的计数，不含角色 ID，读者看不到历史排行。
  - 每期完整记录（各项数字、当时冻结的分数与名次、各军团角色出场名单）永久存私有库 `docs/corp-activity/YYYY-MM.json`。
  - 缺上一期时先取私有存档，没有再补算。
  - 构建与发布工作流仍不检出、不读取私有库，与 ADR 0002 一致。月榜工作流是唯一写私有库的自动化，只写 `corp-activity/`，凭只对私有库有 Contents 读写权限的 Secret `KB_TOKEN`。
- **触发**：
  - 同一个 Cloudflare Worker（`.github/news-worker.mjs`）兼管月榜，与天书检测并行、互不阻塞，任一出错在两边都跑完后报告。
  - 月榜检查每天只在北京时间 14:00（UTC 06:00）一次，每月 2 日起，main 上最新一期早于上一个自然月且没有未完成的运行时，唤起 `corps.yml`。
  - 失败次日同一时刻重试，不加 GitHub 定时任务，也不另设冷却状态。
- **提交顺序**：工作流先提交并推送私有库存档，再按明确路径提交公开月度数据与快照，推送成功后请求部署。任一推送被拒先整合远端再推，绝不强推（ADR 0008）。私有库推送失败就中止，公开仓库不动。
- **档案字段**：取消 `corp.ratings`，校验拒绝残留字段；武德换算一并删除。`corp.style` 只用于军团页公司卡。区域与活跃判定在 `scripts/activity.mjs` 接入月度数据：最近活动月份与数据日期取快照和月榜中较晚者；区域在手工指定之后优先用两期合计。

## 理由与取舍

全服存档一次下载就能精确数人头，请求量与军团数无关，比 zKillboard 逐条抽样更准也更省。公开站只留两期，读者看到的是当月榜而非历史走势；完整历史放私有库，以后要用历史名次或某团某月的出场名单可以直接复用，不必重下存档，也不把角色名单公开。复用现有 Worker 只需重新部署脚本，不改 Cron 与 Worker 的 Secret。代价是要多一个写私有库的令牌，存档也比统计结果大；月初 2 日之后才补进存档的迟到击杀不追溯，需要时手动重跑当月。

## 验收

- 实现入口：`scripts/corp-ranking.mjs`、`scripts/corp-monthly.mjs`、`scripts/corp-snapshot.mjs`、`src/_data/corpBoard.js`、`.github/news-worker.mjs`、`.github/workflows/corps.yml`。
- 回归：`scripts/corp-ranking.test.mjs`（口径、名次、存储取舍）、`scripts/corp-monthly.test.mjs`、`scripts/news-worker.test.mjs`（检查时刻、已最新、已有运行、与新闻互不阻塞）、`scripts/corps-workflow.test.mjs`（提交顺序、不强推、发布工作流不读私有库）、`scripts/corps.test.mjs`（拒绝 `corp.ratings`）。
- 仓库代码、Cloudflare 已部署的 Worker 脚本、`KB_TOKEN` 配置分别核实；本地测试通过不代表线上已自动更新。
