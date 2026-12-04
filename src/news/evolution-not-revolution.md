---
title: 进化，而非革命
titleEn: 'Evolution, not revolution'
source: 'https://www.eveonline.com/news/view/evolution-not-revolution'
published: '2026-08-26'
officialTags:
  - development-updates
  - eve-evolved
cover: >-
  https://images.ctfassets.net/7lhcm73ukv5p/9gEPQMSMYmAFZuMyjNS2D/2fe5a15cc3704e391b8410e5db509362/Screenshot_NoCopy_1920x1080.jpg
translation: site
---

大家好，

在这第二篇控制界面（HUD）开发者博客中，我们将深入探讨目前HUD中已经发现的几处改进方向、我们的调整思路，并介绍几项计划加入的新功能。

我们的主要目标之一，是让HUD更易读、更好操作，同时确保这些改动也能承载更多新功能——既照顾到已经对现行HUD形成肌肉记忆、同时又希望获得更强功能的玩家，也让上手体验更顺畅。我们并不急于一步到位全面上线：前期会先开放可选启用（opt-in）阶段，留出充足时间收集大家的反馈并持续迭代，随后再进入默认启用、允许退回（opt-out）阶段，最终再全面过渡到新版HUD。

这项核心界面的任何变动我们都十分慎重，因此与新玩家和老玩家都做了大量调研。我们邀请了一批新玩家，观察他们如何与游戏交互并找出痛点。观察新手上手往往能带来不少启发——因为我们自己早已习惯了现有的用户界面（UI），常常会忽略新手遇到的阻碍。我们也与老玩家交流以了解他们的需求，并与星际管理委员会（CSM）深入讨论，听取了他们的视角。此外，在Fanfest期间，除了在UI展台收集反馈外，我们还与玩家一起举办了专题研讨会。

![](https://images.ctfassets.net/7lhcm73ukv5p/4fuqQ99IVmCVO8S6J4FCCh/d685449a5abe2c9bd35f7f5e5de75cc7/01_New_HUD.png)

> **图中文字**
>
> - 新版HUD（NEW HUD）
> - 开发中画面（WORK IN PROGRESS）

在观察玩家使用HUD的过程中——看清他们理解了什么、卡在哪里，以及哪些新功能能帮到他们之后，几个共性问题逐渐浮出水面。下面我们就逐一梳理这些主题，聊聊我们的改进方案。

[HUD开发者访谈](https://www.youtube.com/watch?v=cCFyjEivUCg)

在团队内部，我们常提起“认知硬币”这个概念。我们希望玩家把宝贵的认知精力花在真正有意义的玩法上，而不是耗在与用户界面怪癖较劲上。每多花一枚“认知硬币”去适应这些别扭的设计，负担都会不断累积，最终让主界面的学习门槛高出原本应有的水平。

![](https://images.ctfassets.net/7lhcm73ukv5p/6iM5sBtUy0rtcKE3MLs1wC/65b6439dccce53d1d2749e1c43d28816/02_Current_HUD.png)

> **图中文字**
>
> - 现行HUD（CURRENT HUD）

## 元素分组

现行HUD的一个怪癖在于，我们把功能截然不同的元素塞在了一起。有些时候，甚至还给它们用了相近的形状和视觉样式。

这涉及格式塔心理学中的“接近性”与“相似性”原则：当几个元素摆得很近或长得相像时，人脑自然会以为它们彼此相关。

![](https://images.ctfassets.net/7lhcm73ukv5p/6rwUL0wI3QoyfWdKEOtBar/6851a2d1a4522bb83497945dc24d7cde/03_Current_Medallion.png)

> **图中文字**
>
> - 现行中央圆盘（CURRENT MEDALLION）

中央圆盘就是典型例子。它在同一个圆形区域里硬塞进了四个截然不同的概念：舰船生命值、速度、电容和槽排热量。

![](https://images.ctfassets.net/7lhcm73ukv5p/2zLi1ZmZfLNXl2ZvVHkdcx/7d5bc5aeab7f2c5ab3e345d4880ea9c6/04_Current_Utility_Buttons.png)

> **图中文字**
>
> - 现行功能按钮（CURRENT UTILITY BUTTONS）

功能按钮也存在同样的问题。它们在外观和手感上像是一整组控件，实际干的事却大相径庭：一个用来开启自动导航，另一个展开子菜单，其余的则打开不同工具。我们的目标是把这些归属关系理清，因此计划做出以下调整。

### **速度**

观察玩家调节舰船速度的过程很说明问题：许多人根本不知道可以精确设定目标速度，还常把全速前进按钮误当成逐级加速按钮。

我们计划将速度控制移出中央圆盘，让它成为HUD中独立的模块。

![](https://images.ctfassets.net/7lhcm73ukv5p/7JqFxCooHkAHlOXn9oeZyg/30870230fcf21b19d7ca2332c2c0821d/05_Speed_Controls.png)

> **图中文字**
>
> - 速度控制（SPEED CONTROLS）
> - 开发中画面（WORK IN PROGRESS）

将速度控制从中央圆盘独立出来，既能让新玩家一眼看懂操作方式，也能为老玩家提供更高的操控精度，方便在放风筝等需要手动控速的复杂机动中微调航速。调节舰船速度本该是一件很酷的事，也应该呼应游玩科幻游戏时的代入感。

### **生命值**

护盾、装甲和结构将继续保留在一起，环绕在电容周围。

![](https://images.ctfassets.net/7lhcm73ukv5p/zf4yc4InaZZgMwo2D6stO/bf6a7fdb6d2b9e5cab762d3dab5cc0ed/06_Health.png)

> **图中文字**
>
> - 生命值（HEALTH）
> - 开发中画面（WORK IN PROGRESS）

我们希望优化这部分信息的呈现方式，让你一眼就能看出舰船各层防御的占比。我们也在探索显示更详细数值的选项，并打算加入刻度线，让环形条更易读。

如果你曾经开着幼龙级海军型，眼看护盾见底才开始对齐准备撤离，结果只能眼睁睁看着装甲和结构在几秒内瞬间蒸发——那多半是因为你一时忘了，比起另外两层防御，你宝贵的生命值究竟有多大比例集中在护盾上。经过这次改动，你将对剩余生命值有更直观的把握，说不定下次就能更早对齐、及时跃迁脱身！

### **电容**

在EVE Online里，电容就是生命线，因此能一眼看清电容状态至关重要，在战斗中更是如此。

![](https://images.ctfassets.net/7lhcm73ukv5p/4mOugV3y7nUtv7r8IA6cj8/6a227803d5b22bfb25d2a88806e3893f/07_Capacitor.png)

> **图中文字**
>
> - 电容（CAPACITOR）
> - 开发中画面（WORK IN PROGRESS）

在新设计中，我们会新增一条指示条，用来显示当前能量的回复或消耗速率。目前你没法直观看到在当前耗电下回电有多快，新指示条会为你提供更清晰的电容状态反馈。

![](https://images.ctfassets.net/7lhcm73ukv5p/015bNOpGqTejV5SlWBJblm/a715996782c9ed464506f90c90a67e88/08_Energy_Consumption.png)

> **图中文字**
>
> - 能量消耗（ENERGY CONSUMPTION）
> - 开发中画面（WORK IN PROGRESS）

鉴于圆形电容早已是EVE最具代表性的视觉标志之一，我们希望完整保留它的圆形造型。

### **槽排热量**

我们注意到，由于各个超载相关组件分散在HUD的三处不同位置，玩家很难弄清它们之间的关联。

我们正将槽排热量指示器移至中央圆盘一侧，并通过更清晰的图标设计明确它们的用途。

![](https://images.ctfassets.net/7lhcm73ukv5p/6pv8nfArAS7VTc0peZN3lj/52e35d737b5a4a5c3d73cb6e8ca2106e/09_Rack_Heat_Indicators.png)

> **图中文字**
>
> - 槽排热量指示器（RACK HEAT INDICATORS）
> - 开发中画面（WORK IN PROGRESS）

热量与装备和槽排直接挂钩，因此我们希望这些元素在视觉上衔接得更紧密。槽排热量指示器还将朝向各自对应的槽排，让对应关系一目了然。这样一来，所有与超载相关的交互和信息就都集中到了一处。下文我们会更详细地介绍超载交互。

## **功能按钮**

我们希望把功能按钮按关联度归入对应的HUD区域，而不是全都堆在一处。我们正将货柜舱按钮改为与其他功能按钮类似的嵌套式按钮。不久后，你就可以通过同一个按钮打开货柜舱、无人机挂舱或采矿舱。

我们还会将扫描器控件移至小地图旁，让这些功能之间的联系更加清晰。

### **安全状态**

安全状态大致会留在原来的位置。

我们真正想改进的是它的交互方式。在调研中，新玩家常常没意识到这个图标其实是个按钮，也不知道可以点它来切换安全锁设置。

![](https://images.ctfassets.net/7lhcm73ukv5p/2WqRRRWQDGbYAKHVFSN4EX/af4197d73df08f434dc99cfada612ee7/10_Security_Status.png)

> **图中文字**
>
> - 安全状态（SECURITY STATUS）
> - 开发中画面（WORK IN PROGRESS）

我们希望把这两点都做得更直观。希望以后队里准备拉纤维时，那个老忘关绿灯安全锁的队友，终于能让你省点心了。

## 装备反馈

装备按钮的任务很重：它们必须在方寸之间传达大量信息。我们发现的最大问题之一就是状态反馈。EVE的装备有多种专属状态与交互逻辑，新玩家没法直接套用从其他游戏里学来的经验。

现行的超载控制就是一个例子。装备上方那个小小的绿色指示灯，既是超载开关又是状态指示器。测试时，有些玩家误以为亮绿灯代表这件装备已就绪或可用。

装备的激活状态有时也不太好分辨。玩家偶尔会搞不清一件装备究竟有没有开启，以及当前运转周期进行到了哪一步。

![](https://images.ctfassets.net/7lhcm73ukv5p/6mb5OUeAFROiSif7XXLlIj/916a5cc852c721cbf070cd2662fd2926/11_Modules.png)

> **图中文字**
>
> - 装备（MODULES）
> - 待机（Idle）
> - 悬停（Hover）
> - 编组（Group）
> - 装填中（Reloading）
> - 运行中（Cycling）
> - 周期结束（End of cycle）
> - 正在停止（Cycling down）
> - 超载中（Overloading）
> - 开发中画面（WORK IN PROGRESS）

我们希望让这些状态更一目了然。

- **超载**将独立为专属交互，不再与常规装备控件挤在同一块空间里。
- **激活与未激活状态**将更容易区分，新增的动态指示条也能更清晰地呈现装备的运转周期。
- **装备快捷键**将更容易发现，鼠标悬停时就会清楚显示对应快捷键。

我们的目标是减少单个装备按钮同时承载的信息量，同时不削减老玩家所需的任何关键信息。

### **超载**

![](https://images.ctfassets.net/7lhcm73ukv5p/3kmgtlodKpfeSZ4tYeZVP9/3b23d0942564ac7657ea6dfe8cdc6b04/12_Overload_Control.png)

> **图中文字**
>
> - 超载控制（OVERLOAD CONTROLS）
> - 超载界面（Overload Interface）
> - 槽排超载状态（Rack Overload Status）
> - 已选中超载（Overload Selected）
> - 开发中画面（WORK IN PROGRESS）

超载装备是EVE战斗中的重要一环，但它并不算好发现，也不太容易上手。我们希望在不拖慢老玩家操作节奏的前提下，让它更容易理解。我们计划把分散各处的超载交互整合到一起：装备槽排旁边会设置一个超载开关，槽排热量指示器则会朝向各自对应的槽排。

![](https://images.ctfassets.net/7lhcm73ukv5p/3QIGyLWRojZsiUNUUqQjXT/226f479d92ef1227272f906b922d043c/13_Overload_State.png)

> **图中文字**
>
> - 超载状态（OVERLOAD STATE）
> - 开发中画面（WORK IN PROGRESS）

开启超载开关后，装备区便会进入超载状态。在此状态下，你可以选择超载单件装备，也可以直接超载整排槽位。

我们同样会保留原有的Shift点击操作。按住Shift键就能直接进入超载状态，让老玩家继续沿用Shift点击来超载装备。

![](https://images.ctfassets.net/7lhcm73ukv5p/6nv2PFEEy1rWOJEmlKZKmD/2b6abdd9c580f4fcb0ba3cf6b6cc2c09/14_Rack_Control.png)

> **图中文字**
>
> - 槽排控制（RACK CONTROL）
> - 开发中画面（WORK IN PROGRESS）

将鼠标悬停在槽排控制按钮上时，HUD还会高亮显示归属该槽排的装备。如果你曾调整过装备栏里的排列顺序，装备在界面上的位置未必与实际槽排一致，这项提示就会非常实用。

## 态势感知

调研中我们发现的另一个问题，是玩家很难直观判断太空中的各类目标究竟位于什么方位。

总览能很清楚地列出你周围有哪些目标，但想靠它理解空间方位关系却没那么容易。某个物体可能近在咫尺，但单看总览，你未必能一眼分辨它是在你上方、身后，还是在网格的另一头。

小地图是传达这类空间信息的常见方式，因此我们正在探索如何借此提升EVE中的态势感知能力。目前的设计方向包含三种不同的小地图模式。

### **网格内**

![](https://images.ctfassets.net/7lhcm73ukv5p/2XHczjCz4FLQuAYRlP3w9Z/f117301d38b1cf43935cef00821fd5bc/15_On-Grid_View.png)

> **图中文字**
>
> - 网格视图（ON-GRID VIEW）
> - 开发中画面（WORK IN PROGRESS）

网格视图能将你周围的各类实体以图形化方式呈现出来，帮助你快速掌握舰船及其他物体在当前网格中的相对位置。你还可以直接与这张地图交互，并应用筛选器控制显示哪些内容。这一视图主要用于强化空间感知，让你对战局一目了然。

### **地铁图**

![](https://images.ctfassets.net/7lhcm73ukv5p/7DQoeXM7XwXxLL279POIH0/482c9216f1627e79b16e9c59037d9373/16_Metro_Map.png)

> **图中文字**
>
> - 地铁图（METRO MAP）
> - 开发中画面（WORK IN PROGRESS）

地铁图以精简方式呈现附近星系及相连的星门，让你无需打开大地图，就能迅速看清周边星系结构并决定下一步去向。这一视图主要服务于航行导航，在敌对空域巡游时尤其管用，可以避免一头扎进死胡同星系。与其他视图一样，它也会沿用你在主星图里设定的筛选条件，以颜色标出相应信息，比如太空中的飞行员人数、激活中的诱导力场，或三神裔小胜星系。

### **星系视图**

![](https://images.ctfassets.net/7lhcm73ukv5p/1QBxUCrxQq2wy5TX813q16/2422ce53938ac0947849f3a5707e2c70/17_System_Map.png)

> **图中文字**
>
> - 星系地图（SYSTEM MAP）
> - 开发中画面（WORK IN PROGRESS）

星系视图会展示你所在的恒星系及其中的主要地点，主要帮你更清楚地把握自己在星系中的位置，方便刷任务等日常活动。在需要紧急撤离时，你也可以借它快速找到可跃迁的天体，或找个中转点折跃，从非常规角度接近星门以避开牵引拦截泡泡。按我们的设想，你可以直接右键点击太空中的实体并跃迁过去；未来还计划在图上标出定向扫描（d-scan）的范围与角度。这些视图仍在持续开发中，随着测试推进，预计还会继续调整。

### **增效剂**

![](https://images.ctfassets.net/7lhcm73ukv5p/oIBmDzpPGhy30EmHWOIrF/7448f82cd1e4561561606591e5f01f32/18_Consumable_Slot.png)

> **图中文字**
>
> - 消耗品槽位（CONSUMABLE SLOT）
> - 开发中画面（WORK IN PROGRESS）

增效剂是PvP中的重要一环，在小队收割与单挑中尤为关键——选什么增效剂、何时使用，都可能对战局产生重大影响。但现在，为了能快速嗑药，玩家不得不在屏幕上一直开着货柜舱窗口，白白占掉宝贵的屏幕空间。我们正在探索在HUD上开辟一块专属区域，让玩家摆放消耗品，并用快捷键直接激活。

![](https://images.ctfassets.net/7lhcm73ukv5p/7nPQbSFJEUGzaxCDocHSfP/e289e5d7b7bbdbf88c1730561df51b04/19_Booster_Bay.png)

::: 折叠 查看图中文字：增效剂舱（共19项）

> **图中文字**
>
> - 增效剂舱（BOOSTER BAY）
> - 当前舰船（Active Ship）
> - 舰船名称（Ship Name）
> - 无人机挂舱（Drone Bay）
> - 增效剂舱（Booster Bay）
> - 货柜舱（Cargo Bay）
> - 我的舰船（My Ships）
> - 我的筛选器（My filters）
> - 我的舰船（苍鹭级）（My Ship (Heron)）
> - 搜索（Search）
> - 投放槽1（Chute 1）
> - 投放槽2（Chute 2）
> - 投放槽3（Chute 3）
> - 酷菲零度 经典款（Quafe Zero Classic）
> - 过期的猎捕抗性增效剂（Expired Hunt Resistance Booster）
> - 超强型坠落感增效体（Strong Drop Booster）
> - 超强型梦呓增效体（Strong Sooth Sayer Booster）
> - 抗药的拖克索（Antipharmakon Toxot）
> - 开发中画面（WORK IN PROGRESS）

:::

按照这个思路，你可以提前配好增效剂方案，把需要的消耗品放进这些槽位里，用的时候随手就能触发。长远来看，我们还可以考虑让这套机制支持其他实用的消耗品。

## 自定义

我们深知界面自定义在EVE中多么重要。现行HUD布局相对固定：你可以把整个HUD在屏幕底部和顶部之间切换，也可以重新排列装备，但HUD里的各个组成部分却没法单独挪动。

![](https://images.ctfassets.net/7lhcm73ukv5p/1ZxbHGGzrKFW5pbnyENTYq/a0626c547b714109991112ef1a0a6b78/20_Customization.png)

> **图中文字**
>
> - 自定义（CUSTOMIZATION）
> - 功能区（Utility）
> - 速度（Speed）
> - 中央圆盘（Medallion）
> - 装备（Modules）
> - 地图（Map）
> - 开发中画面（WORK IN PROGRESS）

我们希望逐步将HUD改造成模块化组件。这可能意味着你可以把装备栏竖排摆在总览旁边、换用更小尺寸的中央圆盘，或者隐藏不需要的HUD部件。不想要小地图？直接藏起来就行。想要更紧凑的HUD？应该也能实现。

不过，这一级别的自定义还不会在第一版中上线。我们仍在收集思路，评估HUD的哪些部分应该开放自定义，因此这一块尤其需要大家的反馈。

## 屏幕空间占用

我们对新版HUD占用的屏幕空间非常谨慎。我们的目标不是把所有东西都做大，也不是为了堆界面而加界面，而是希望HUD的每个部分在保证易读实用的前提下，尽量少占空间。

小地图和增效剂控制等新元素确实会多占一些空间。这也是自定义功能与隐藏部分HUD组件的选项如此重要的原因之一。

在新伊甸驾驶舰船时，需要显示哪些信息，应该由你说了算。

## 第一印象很重要

在对新玩家的访谈中，有一条反馈反复出现：与EVE的其他界面相比，现行HUD显得有些过时。第一印象至关重要，十年前显得很现代的界面，放到今天自然会渐渐显得格格不入。借着这次改版，我们希望让HUD在视觉水准上与EVE的其余部分看齐，带来更现代的交互、更有生机的动画效果，以及一眼就能认出的EVE视觉风格。

![](https://images.ctfassets.net/7lhcm73ukv5p/2vpjmwf2eyDvbkP6UEKhsf/6ccf8c090dfe06f2b1ec6c00456263e2/21_New_Hud.png)

> **图中文字**
>
> - 新版HUD（NEW HUD）
> - 开发中画面（WORK IN PROGRESS）

## 我们已经听到的玩家反馈

**屏幕空间占用与自定义**：如上所述，我们很清楚这两点对玩家非常重要，也正在积极将其纳入设计考量。

**保存HUD布局**：我们听到了大家的声音，这确实是我们未来想要探索的方向，但具体能做到什么程度、何时推出，目前还无法确定。我们很希望能听到大家在这方面的具体需求。

**退回旧版**：与当年开发光子用户界面（Photon UI）时类似，新版HUD在开发期间也支持随时切回旧版。我们预计退回阶段会持续相当长一段时间。等到新版达到较高的使用率后，我们才会进入最终正式发布阶段。希望到那时，我们与大家携手打磨出的这套界面，能让所有人都认可它更好用。

**未来功能**：我们也看到了大家对后续功能的各种设想，并一直在持续关注。例如，有玩家建议把无人机界面更深入地整合进HUD，我们非常赞同，这也是我们计划在后续推进的方向。

## 加入讨论

我们想说明的是，这个项目目前仍处于早期阶段。开发工作已经启动，目前的目标是在下一个资料片上线**前后**推出首个版本。这将是一项长期工程，我们会分阶段发布、持续测试、倾听反馈并及时调整。

所有测试都会通过功能预览推进，因此在新版HUD开发期间，你可以随时自由开启或切回旧版。首轮迭代中，我们会先把基础打牢，优先攻克中央圆盘、超载和装备区。在后续版本里，我们会依次推进小地图、增效剂，最后再聚焦自定义功能。

我们这么早就把设计方案亮出来，就是希望能尽早和大家展开交流。这样一来，我们就能在开发过程中直接听取你的想法和建议，并结合反馈持续迭代。上面展示的部分内容，也会随着我们与大家共同推进开发和测试而继续演变。

在本系列关于HUD的第三篇也是最后一篇博客中，我们将把目光放得更远，探讨本次功能开发之后的规划——包括如何通过更出色的太空交互提升沉浸感，以及为你提供更多自定义游玩体验的方式。

我们专门为HUD开设了[Discord讨论串](https://discord.com/channels/940573867192221696/1542152190800433213)和[论坛讨论帖](https://forums.eveonline.com/t/hud-feedback-thread/517102)，欢迎大家前来交流，分享你的想法。我们尤其想了解：你目前最依赖哪些信息、不愿失去哪些现有交互，以及希望在HUD的哪些部分获得更高的掌控度。

感谢阅读。
