---
title: EVE Online安全更新——2026年9月8日
titleEn: 'EVE Online Security Update - 8 September, 2026'
source: >-
  https://www.eveonline.com/news/view/eve-online-security-update-8-september-2026
published: '2026-09-08'
officialTags: []
cover: >-
  https://images.ctfassets.net/7lhcm73ukv5p/11wzKCdrMPMdtLTQunBFrV/60ee13d756c361731bc60ff926933bd8/ExploitNotification.jpg
translation: site
---

各位克隆飞行员：

周五，我们发现了一些异常情况：有玩家陆续收到金额为0 ISK的捐款。从发送速度和受影响人数来看，这显然是自动化脚本所为。我们封禁了涉事角色，并继续深入调查。

在调查过程中，我们发现了一处客户端漏洞：玩家使用经修改的客户端发送捐款后，就能借此查看收款方的钱包余额。我们还确认，该漏洞与近期的Python改动无关。

截至今日停机维护，该[漏洞现已修复](https://www.eveonline.com/news/view/patch-notes-version-24-01)。

9月4日（周五），该玩家在6小时内通过4个账号发起了约100万次独立捐款，借此收集了角色和军团的钱包余额快照。

泄露的信息仅限于发起捐款时的角色和军团ISK钱包余额。就军团而言，仅主钱包受到影响，其他钱包分支未受波及。伊甸币余额并未泄露，转账记录、交易历史等其他钱包数据也均未泄露。**最重要的是，账号用户名、电子邮箱地址等任何个人信息均未泄露。**

今日的修复已阻断该漏洞的进一步利用，但这些包含钱包余额快照的信息很可能已在流传。

若想确认自己是否受到影响，请查看你的钱包日志，留意以下任意角色是否向你发送过**9月4日（周五）15:00与21:00 UTC之间的0 ISK**捐款：

- Mye Esubria
- fxprobe1
- fenriscw1
- Skiasten

此次行为背后的动机尚不明确，因此尽管该漏洞并未泄露任何用户名或账号名称，我们仍强烈建议所有玩家[开启双重身份验证（2FA）](https://support.eveonline.com/hc/en-us/articles/203465601-Authenticator)，作为常规的账号安全措施。虽然这无法防止本次信息泄露，但能为你的账号增添一层额外防护。一如既往，如发现账号有任何异常活动，请向[EVE Online客服支持](https://support.eveonline.com/)报告。

感谢大家保持警惕，并及时向我们反馈可疑情况。

## 常见问题与要点速览

**我的角色受影响了吗？**

鉴于涉事捐款数量庞大，你的角色很可能受到了影响。如需确认，请查看钱包日志，留意是否在9月4日（周五）15:00与21:00 UTC之间收到过来自以下任意角色的0 ISK捐款：fenriscw1、Mye Esubria、fxprobe1、Skiasten。

**泄露了哪些信息？**

该漏洞使捐款方能够获取你在收到捐款那一刻的钱包余额快照。就军团而言，涉及的是主钱包余额。交易记录、伊甸币余额、市场订单、账单及资产等信息均未泄露。

**我的账号有危险吗？**

用户名、电子邮箱地址和账单信息等账号资料均未泄露。不过，我们仍强烈建议玩家[开启双重身份验证（2FA）](https://support.eveonline.com/hc/en-us/articles/203465601-Authenticator)，作为常规的账号安全措施。

**我现在仍受影响吗？**

对方获取的仅是捐款发生那一刻的角色钱包余额，之后不会再更新。漏洞现已修复，今后通过经修改客户端发起的捐款也不会再“刷新”钱包余额。
