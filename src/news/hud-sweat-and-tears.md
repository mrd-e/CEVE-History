---
title: 控制界面（HUD）、汗水与泪水
titleEn: 'HUD, Sweat & Tears'
source: 'https://www.eveonline.com/news/view/hud-sweat-and-tears'
published: '2026-09-11'
officialTags: []
cover: >-
  https://images.ctfassets.net/7lhcm73ukv5p/1I2TrELmuXMuIkowuxD0SJ/0f4ad061cf21e215bb717f1bc4d3dea8/Screenshot_NoCopy_1920x1080.jpg
translation: site
---

*如果你刚跟上这个系列，别忘了先看看本系列开发日志的*[*第1篇*](https://www.eveonline.com/news/view/eve-evolved-a-new-horizon-for-the-hud)*和*[*第2篇*](https://www.eveonline.com/news/view/evolution-not-revolution)*！作为收官的第三篇，我们将把目光投向未来。以下内容仍处于早期构想阶段，有些是概念设计，有些则是长远愿景。一切尚未敲定，但这些思考都在指引我们当下的决策，推动我们向终极科幻体验的愿景迈进。*

各位克隆飞行员：

当我们开始讨论控制界面的演进时，就很清楚自己触及的是克隆飞行员们耗费数年、甚至数十年才养成的肌肉记忆。正因如此，我们才希望尽早邀请大家参与其中。

在展望未来之前，我们要先花一点时间，感谢每一位参与讨论、向我们提出质疑、分享顾虑并建言献策的玩家。我们从Fanfest就开始收集反馈，这些声音已经切切实实地塑造了我们在[第二篇开发日志](https://www.eveonline.com/news/view/evolution-not-revolution)中展示的设计方案。

社区整体反响相当积极，这让我们倍感欣慰。与此同时，大家也就按比例显示血量、热量与装备状态、屏幕空间占用、小地图，以及视觉风格是否足够有EVE味等问题提出了担忧，并给出了不少极佳的改进建议。

世上未必存在一套适合所有人的唯一方案。因此，高度自定义是这一愿景的核心所在，而战斗可读性与性能表现依然是我们的首要考量。

![](https://images.ctfassets.net/7lhcm73ukv5p/1bjpzUMjqoNCQigxAfCOwD/6cf4a7a6a855e0f650d87aa2eec04c06/image__5_.png)

> **图中文字**
>
> - 前1%活跃评论者（Top 1% Commenter）
> - 我肯定是哪儿不对劲。（There's something wrong with me.）
> - 我居然并不讨厌这个设计。（I don't actually hate this.）

![Reddit likes new HUD](https://images.ctfassets.net/7lhcm73ukv5p/5GlDmtvGMRe9JGezUXcHAI/3b00e64a094de5ac0388bfcb2aaf3919/Screenshot_11-9-2026_16310_ccpgames-my.sharepoint.com.jpeg)

> **图中文字**
>
> - 老实说看着真不错。非常喜欢中间那个“勋章”圆盘真的能按各层血量比例来显示，整体观感相当清爽。（Looks great honestly. Big fan of the "medallion" actually reflecting the proportion of HP in each layer. Just looks pretty clean overall.）

![](https://images.ctfassets.net/7lhcm73ukv5p/UWZLn5vCGZfTqNoTKXXc9/4e05b4d77eb383a6c00536c1d4dc5ac1/Screenshot_11-9-2026_154748_ccpgames-my.sharepoint.com.jpeg)

> **图中文字**
>
> - 作为一个每年都想回坑EVE一次、真心希望能玩进去并坚持下去的玩家，我太喜欢网格/星系雷达这个点子了。我实在不想总是把镜头拉得老远来玩游戏，光凭这一点我就愿意再试一次，因为我觉得这会让我更享受开船四处飞行的乐趣。（As someone who tries Eve like once a year WANTING to have fun with it and stick with it, I really love the grid/solar system radar idea. I don't really want to play the game super zoomed out, and this alone will make me try again because I think it'll make me enjoy flying around more.）

*（连红点老哥都站我们这边了！）*

全新的控制界面将通过[功能预览](https://www.eveonline.com/news/view/a-new-way-to-test-features)推进开发，让我们有充足的时间与大家共同测试、学习并持续迭代。这将是一段漫长的旅程，随着开发推进，我们会不断倾听反馈并调整方向。

核心问题在于：**控制界面该如何提升驾驶舰船的体验，同时带你更深入地融入新伊甸？**

## 下一片地平线

迄今为止[分享的工作](https://www.eveonline.com/news/view/evolution-not-revolution)重在打牢根基。地基稳固之后，接下来有几个领域我们希望深入探索。

![](https://images.ctfassets.net/7lhcm73ukv5p/5Dm1ADlxvIBCopNoDWnn6j/473eacff0ef82fb5b10043e6850e408b/Screenshot_11-9-2026_155024_ccpgames-my.sharepoint.com.jpeg)

> **图中文字**
>
> - 如果新控制界面还能加入无人机控制就太棒了！像舰载机界面那样，甚至做得更好，都会是巨大的提升。（One more thing that would be amazing to have on the new HUD is drones! Something like the fighter UI or even better would be huge.）

**无人机**：如今，操控无人机主要依赖独立窗口。我们希望探索如何让无人机更自然地融入控制界面，使其状态显示与指令操作更贴近驾驶舰船本身的体验。

![](https://images.ctfassets.net/7lhcm73ukv5p/5ZDx43CpeH6Bi8RnaWvnxG/97d1daa9239588a00254516d50e02534/Damage_Indicators.png)

> **图中文字**
>
> - 最佳射程32 km（32 km opt. range）
> - 你可以像移动已锁定目标一样拖动此组件（You can move this widget around the same way as the locked targets）
> - 开发中画面（WORK IN PROGRESS）

**伤害指示**：另一个探索方向，是控制界面如何传达舰船正在经历的状况。知道护盾正在下降固然有用，但如果能看清伤害来自何方、承受的是哪种伤害，以及哪些威胁最需要优先应对，你对整场战斗的局势就会清晰得多。

![](https://images.ctfassets.net/7lhcm73ukv5p/1JKYpIivkpvZCZVrp7U9EC/fddad4b02cb250e55bab7c0c792f0e99/Movement_And_Navigation.png)

> **图中文字**
>
> - 开发中画面（WORK IN PROGRESS）

**机动与导航**：接近、环绕、保持距离、朝向与走位都是EVE最核心的基本功。我们希望探索控制界面如何让这些操作更清晰直观，同时为经验丰富的飞行员保留所需的精准度。

这些都是较为迫近的机会。放眼更远处，想象空间还会大得多。

## 把更多EVE带入太空本身

总览在呈现周围环境方面极其强大，但太空场景本身其实也有潜力成为更有用的信息来源。

![](https://images.ctfassets.net/7lhcm73ukv5p/2N0enOssRahhmV9rQ2luyc/a44cab93292c6b4c9ccbab34f36cc73c/Awareness_Sphere.png)

> **图中文字**
>
> - 开发中画面（WORK IN PROGRESS）

战术视图、射程、机动轨迹、威胁与导航信息，都有望在太空中更直接地呈现出来。我们也想探索更具情境感的交互方式，把你需要的操作带到交互对象身边，不必事事重度依赖右键菜单。

![](https://images.ctfassets.net/7lhcm73ukv5p/6XpNftgQB5Ndg4zoBC4W1f/5e6b7aa892df24e190a81d203e4a12b6/On-Screen_Information.png)

> **图中文字**
>
> - 异常空间（Anomaly）
> - 把这玩意儿扫出来（Scan this shit down）
> - 距离：最佳射程（4,072 m）（Range Optimal (4,072m)）
> - 头衔：大坏蛋（Title Mean bad man）
> - 开发中画面（WORK IN PROGRESS）

目标不是往屏幕上堆砌更多信息，而是让你周围的太空更易读取、更易理解、也更易交互。

## 你的EVE，你的控制界面

没有哪两位克隆飞行员玩EVE的方式完全相同，他们的控制界面也不必千篇一律。

我们希望赋予你更大的掌控权：决定启用哪些控制界面组件、把它们摆在哪里，以及每个组件展示多少信息。

军团可以向新兵分享推荐配置，老练的飞行员也能分享自己的探索或PvP布局。如今大家已经通过各种方式在做这件事，尽管过程有时并不轻松，比如分享社区装配、总览设置等等。自定义不应止步于个人偏好，更应成为克隆飞行员们传递经验与心得的桥梁。

## 各司其职的控制界面

再往远处看，这一理念完全可以超越单一的自定义布局。

![](https://images.ctfassets.net/7lhcm73ukv5p/7z9oEFHIMQlOnNVYjVTwpA/ae91b5602a06a999b8876ff1da715a1b/WIP_Layout.png)

> **图中文字**
>
> - 战斗（Combat）
> - 开发中画面（WORK IN PROGRESS）

采矿、探索、后勤、赶路和舰队战，对飞行员的要求截然不同。与其试图打造一套包打天下的控制界面，我们还在探索保存多套布局，让你按需随时切换。

你可以为探索准备一套配置，为舰队战备好另一套，再为单纯穿行新伊甸留出一套，随着需求变化随手切换。

应该让控制界面适应你的玩法，而不是要求每位克隆飞行员都去迁就同一套控制界面。

## 伴你成长的深度

功能越强大，挑战也随之而来：EVE本身已经需要玩家消化海量信息。

我们不希望每位初来乍到的克隆飞行员一上来就直面全部复杂机制，而是想探索如何让控制界面伴你一同成长。起步阶段，它可以专注于帮你看懂眼前正在发生什么、你能做什么；随着经验积累，它再逐步展开更丰富的信息、更高的精度与更深入的控制力。

目标并非削减EVE的复杂度，而是让萌新更容易迈出第一步，同时让经验丰富的克隆飞行员能够比今天走得更深。

## 把控制界面当作导师

通过循序渐进地引入复杂机制，控制界面也有机会在带新手入门方面发挥更主动的作用。

玩家踏入新伊甸时，早已熟悉几十年游戏发展沉淀下来的视觉语言：危险提示、方向、射程、激活状态、冷却时间等概念。EVE固然独一无二，但这并不意味着一切都得从零学起。

我们希望在合适的地方借用大家熟悉的视觉语言，同时保留EVE的独特气质。随着你愈发娴熟，控制界面也会从引路向导转变为得心应手的工具，最终化作精进技艺的利器。

## 透过舰船看新伊甸

控制界面能告诉你的，远不止舰船自身的状态，它还能讲述舰船*周围*正在发生的故事。

新伊甸的每一处角落都有各自的风貌、危机与机遇。踏入战场的感觉，理应与穿行宁静星域截然不同。星系内的环境效果、战事冲突与其他变化，未来或许不再只靠弹窗和通知传达，也能通过舰船呈现周围世界的方式让你切身感知。

![](https://images.ctfassets.net/7lhcm73ukv5p/1G3q8pOR1BqsMNJm7u846U/cc40260122d4531fd625347b7717c416/Universal_Awareness.png)

> **图中文字**
>
> - 来自古斯塔斯 渗透者 - 命中（from Guristas Infiltrator - Hits）
> - 古斯塔斯 渗透者（4 660 m）（Guristas Infiltrator 4 660 m）
> - 开发中画面（WORK IN PROGRESS）

控制界面可以成为新伊甸与你对话的又一条纽带，让操作界面与宇宙本身走得更近。

## 从界面到利器

归根结底，我们的野心不止于让一套界面跟上时代。

我们希望控制界面能帮你看见、理解、决策并行动。它应当随你的玩法灵活应变，随着技艺精进赋予你更强的掌控力，并拉近你与座驾及周遭宇宙之间的距离。

![](https://images.ctfassets.net/7lhcm73ukv5p/3TRVRtGsitWG5NOoc5conB/a784dbdd28eaa405a0ee9d94fedb244c/Movement_And_Navigation.png)

> **图中文字**
>
> - 开发中画面（WORK IN PROGRESS）

![](https://images.ctfassets.net/7lhcm73ukv5p/1aw9TRCMyS9q1HxcuSZaBD/eec338a372ee6252548d2e5fbdcacada/Targeting_Range.png)

> **图中文字**
>
> - 我们将锁定范围改为黄色（We turn the targetting range to Yellow）
> - 我们将失准与最佳射程改为绿色（We turn the accuracy and optimal ranges to Green）
> - 处于武器射程内的敌方攻击舰船（Attacking ship within weapon range）
> - 处于锁定范围内的舰船（Ship within targeting range）
> - 超出锁定范围的敌方攻击舰船（Attacking ship out of targeting range）
> - 开发中画面（WORK IN PROGRESS）

![](https://images.ctfassets.net/7lhcm73ukv5p/IIMgo1zlfC4pVG9Mi06vr/9ba7d854016056875a628b377df76ac9/Waysetting.png)

> **图中文字**
>
> - 开发中画面（WORK IN PROGRESS）

我们不愿让控制界面横亘在你与新伊甸之间，而是希望它带你更深入地步入太空。

从这份愿景到我们今天的起点，还有很长的路要走。其中有些构想已足够成熟，很快就能着手探索；另一些则着眼于EVE更长远的未来。一如我们在本系列日志中展示的所有工作，这些想法最终会走向何方，都将由我们与你共同塑造。

祝飞行安全，

o7
