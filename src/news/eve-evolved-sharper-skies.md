---
title: “宇宙进化”项目：更清晰的星空
titleEn: 'EVE Evolved: Sharper Skies'
source: 'https://www.eveonline.com/news/view/eve-evolved-sharper-skies'
published: '2026-02-24'
officialTags:
  - development-updates
  - new-features
cover: >-
  https://images.ctfassets.net/7lhcm73ukv5p/eFllVvShAfGLLB7aIKcpt/a39d26e6ae861986e96697f8f6379976/Screenshot_NoCopy_1920x1080.jpg
translation: site
---

注重视觉的克隆飞行员们：

本月第三次、也是最后一次“宇宙进化”项目更新，继续践行“EVE永恒”的长期承诺。EVE Online以画面与图形著称，我们也将继续树立标杆，引领视觉品质的潮流。因此，这次的焦点放在视觉上：从全面翻新新伊甸资源丰富的小行星，到焕新联合矿业舰船的视觉效果。

## 视觉基础

小行星及其蕴含的资源是新伊甸的基础之一，因此要在这方面推陈出新，难度不小。

《催化剂》资料片推出了新的采矿驱逐舰，还有一段引领新手进入资源采集世界的史诗任务线，这让我们对EVE的矿工们充满期待。我们决定，是时候审视采矿的根基，以及标准资源小行星的外观了——它们已经很长时间基本没变过。

[“宇宙进化”项目：更清晰的星空——开发者访谈](https://www.youtube.com/watch?v=6G6XUltwGsU)

## 基本目标

一开始，我们为小行星改头换面定下了几个基本目标：

- 更高的视觉保真度：更好的模型和贴图，更强的真实感
- 不同尺寸采用不同模型，告别“一种尺寸通用所有”的做法
- 不同类型矿石之间有更多贴图差异

第一步是把旧的标准资源一字排开：岩石、晶体和冰。接着我们分析了它们的形状和特征，看看哪些效果好、哪些不行。

![](https://images.ctfassets.net/7lhcm73ukv5p/7hjZAx1OjVQrJBc8hmMl0n/5ec67d04d02900f67f1c787e92df3031/1_asteroids_old.jpg)

一个问题立刻凸显出来：它们的风格可以更写实一些，现在看起来有点“卡通”。

这个问题源于一套按资源量缩放小行星的系统。缩放带来的副作用是，小行星越大，贴图分辨率和表面细节就越低，我们曾用平铺贴图来营造细节更丰富的观感。但无论是平铺方式，还是固定的1024x1024像素贴图，都不会随小行星变大变小而改变。也就是说，不管小行星只有鹅卵石大小，还是巨石般大小，抑或大如山峦，看起来都一样。模型、多边形数量和贴图都保持不变。

![](https://images.ctfassets.net/7lhcm73ukv5p/143mrYFeZbjJlvFAMZftgG/9b0fbe5d12b7ad4741ad32aabd4bdda5/2_asteroids_size.jpg)

显然，这需要一套完全不同的做法。

## 全新的高面数源小行星

我们首先为旧的岩石、晶体和冰资产重新雕刻了全新的高面数版本，既保留原有小行星的神韵和基本外观，又达到我们对视觉和真实感的标准。

![](https://images.ctfassets.net/7lhcm73ukv5p/2i6Jc1wUnvYaETaGd3Un3v/b2687d3f36cafd5d052816f23f8ca267/3_redesign_wip.png)

和旧版一样，每种小行星有四种外观变体。但为了解决前面提到的缩放问题，我们专门分别雕刻了独特的小、中、大三档变体。这样一来，每种小行星都有四个小号、四个中号和四个大号模型，共计十二种变体，而以前只有四种。

![](https://images.ctfassets.net/7lhcm73ukv5p/2uTrm4ewRApXcgcJ9HSEQi/7451f06588a2d22c254eb28e95371efd/4_hp_sizes.png)

尺寸变体解决了多方面的问题：从由小行星尺寸决定的整体形状，到晶体和矿石的细节——它们不再只是简单缩放，而是数量、密度等也会随之变化。

例如，与中型或大型小行星相比，小型小行星上的晶体相对岩石会显得更大；而随着尺寸增大，晶体的数量也会增加。

![](https://images.ctfassets.net/7lhcm73ukv5p/34LnImLbOzYAnNY93f75tw/ce4f45d249ae62cf4184b0f3e1ccefa4/5_crystal_size.jpg)

至于冰，我们决定不在原有模型的基础上修改，因为它们不足以作为可靠的起点。参考了大量资料后，我们选择了更经典的冰山或山脊造型。

![](https://images.ctfassets.net/7lhcm73ukv5p/4xkgDEVqoYRfqAuV8cGCHP/d104af099cd9b8d23eee8c49bf2327ac/6_ice_sizes.png)

在特定的矿石量范围内，小行星模型仍会连续缩放，但到了特定尺寸就会切换模型。这一点很有帮助，能避免晶体以及裂缝、平铺贴图等其他细节变得大得不自然。

![](https://images.ctfassets.net/7lhcm73ukv5p/2AcFJY4lYSThSsuVgfRmOj/05e634f0f2d44b3fc500b487fe529636/7_sizesVsOld.jpg)

> **图中文字**
>
> - 新（New）
> - 旧（Old）
> - 大（Large）
> - 中（Medium）
> - 小（Small）
> - 旧（Old）
> - 新（New）

## 从高面数到低面数，准备进入游戏

新的高面数小行星就位后，我们开始寻找一种实用的方法，把它们批量转换成游戏内使用的低面数资产，包括贴图UV、岩石与矿石的材质区域等。

为此，我们用上了Houdini。这款3D软件让我们搭建起一套预制的网格处理流程，在降低多边形数量的同时保留关键形状和材质边界。

![](https://images.ctfassets.net/7lhcm73ukv5p/2IuBbCYisaRj1Ugdc8q6KQ/8e42bea6f9d31ddba4c65cba68d867f7/8_HoudiniA.jpg)

我们在Houdini里设置了预设文件，用来处理各种不同的小行星类型及其标志性特征。生成包括UV在内的低面数资产后，就可以从高面数模型的UV烘焙出法线、遮蔽、凹凸贴图等信息。

![](https://images.ctfassets.net/7lhcm73ukv5p/61mMYC8RLGXvKHiBnnbSlM/5e1b2d832552b2ffb41eb11b6a4a7cb7/9_HoudiniB.jpg)

烘焙完成后，我们就能拼合出每个资产独有的贴图，再与表面贴图结合，形成小行星的表面。

新的独立尺寸变体还有一个很酷的地方：现在可以为每种尺寸单独设置贴图平铺，因此小行星变大或变小时，模型和贴图都会随之更新。

最终，我们几乎只用平铺贴图来刻画表面的岩石细节，而用独立烘焙的贴图来定义岩石和晶体的整体法线形状。

尽可能少用资产专属贴图、多用平铺，可以节省内存，省下的内存又能用来提高单张贴图的分辨率。这种做法效果非常好，无论远看还是近观，小行星都显得真实可信。

![](https://images.ctfassets.net/7lhcm73ukv5p/15OLGk8eFAGEtYdS3ZoMGh/c5539276302e6569e9ac54f814de8ba7/10_upClose.jpg)

## 小行星尺寸的调度

现在我们有了矿石量各异的不同小行星模型，矿石量又对应不同的尺寸。那么，该怎么把它们用起来呢？

这时就轮到图形程序员出场了，他们迅速行动，编写了一套全新的动态小行星类型系统。

旧系统会为每个小行星类别（例如凡晶石）从一个含四个模型的“桶”（一个图形ID组）中随机挑选模型。现在，我们基本沿用同一套系统，但扩展了它的功能，可以随意添加任意数量的“桶”。

这些“桶”及其尺寸范围会针对每种矿石单独设置，将来我们可能还会稍作调整。

请注意，这些更新只影响小行星的外观，不会对游戏玩法产生任何影响。

![](https://images.ctfassets.net/7lhcm73ukv5p/5vpuEmAvBmeLCRQoAIMKhW/a09bd3e1f0c4ee46ce69bb0429452ba4/12_mood.jpg)

## 联合矿业舰船的特效与光照翻新

我们也在持续推进EVE舰船阵容的现代化，这次把目光投向了一批联合矿业舰船。本次更新聚焦光照和视觉特效，让这些舰体的外观和质感有了显著提升。

::: 分页 联合矿业舰船翻新前后

=== 永恒者级

![Ships before and after- Evolved](https://images.ctfassets.net/7lhcm73ukv5p/2StGWnuEh8Dx1EsWfDfbqj/804ff1c6157afddaf9a109a26e3f5ee0/Endurance.jpg)

> **图中文字**
>
> - 永恒者级（ENDURANCE）

![](https://images.ctfassets.net/7lhcm73ukv5p/3pTWYRo64gCHV6spQDUZfy/09c0d069aa4793df327a86dad546c1ef/Endurance_fx_updated.jpg)

> **图中文字**
>
> - 永恒者级特效翻新（ENDURANCE FX PASS）

=== 黑夜级

![](https://images.ctfassets.net/7lhcm73ukv5p/2cj9FmbPvazFY0EPyJPmde/4697d2962fccbb1ffefcb4b99dcc947e/Noctis.jpg)

> **图中文字**
>
> - 黑夜级（NOCTIS）

![](https://images.ctfassets.net/7lhcm73ukv5p/NyBNPkuG8nPWFEFwGsQO0/1c916b01c6f7ee2f04e027fe341b6edf/Noctis_fx_updated.jpg)

> **图中文字**
>
> - 黑夜级特效翻新（NOCTIS FX PASS）

=== 海豚级

![](https://images.ctfassets.net/7lhcm73ukv5p/79pHuhyBfvHF38m4jyiRiH/9d68c5dcaecbbe1bffbbf08cf942c5bc/Porpoise.jpg)

> **图中文字**
>
> - 海豚级（PORPOISE）

![](https://images.ctfassets.net/7lhcm73ukv5p/3xdbd5v0suv9Dk6LQmDtFu/d30d4da22372164c198c0f673d51b83f/Porpoise_fx_updated.jpg)

> **图中文字**
>
> - 海豚级特效翻新（PORPOISE FX PASS）

=== 元始级

![](https://images.ctfassets.net/7lhcm73ukv5p/57JCdh4fVcGysY2d427mjb/1d1c3e71bb44377ef17e8f448c40cd3c/Primae_before_update.jpg)

> **图中文字**
>
> - 元始级（PRIMAE）

![](https://images.ctfassets.net/7lhcm73ukv5p/Pwj2eeRlubT13GJpJ5NYA/288c407121e10a39c8831e3985b282da/Primae_fx_updated.jpg)

> **图中文字**
>
> - 元始级特效翻新（PRIMAE FX PASS）

=== 掘金者级

![](https://images.ctfassets.net/7lhcm73ukv5p/1vZLm1gY64KO0AgCSYXTTm/70d883b73131418462d014ecd4b3a1b8/Prospect.jpg)

> **图中文字**
>
> - 掘金者级（PROSPECT）

![](https://images.ctfassets.net/7lhcm73ukv5p/67iB6LZbhWECDSZLJbyFsy/7d14c05d541d9e0f402ef248a38b48a5/Prospect_fx_updated.jpg)

> **图中文字**
>
> - 掘金者级特效翻新（PROSPECT FX PASS）

=== 冲锋者级

![](https://images.ctfassets.net/7lhcm73ukv5p/6CliTNStPuTNvHowYsbWSD/30a23693879657a6481eded62dd6e76b/Venture_before_update.jpg)

> **图中文字**
>
> - 冲锋者级（VENTURE）

![](https://images.ctfassets.net/7lhcm73ukv5p/3G2l7LIEB3GZJsYM7L9Kzr/88ee52198032123d436a3cb917269fc1/Venture_fx_updated.jpg)

> **图中文字**
>
> - 冲锋者级（VENTURE）

:::

这些年来，我们打造舰船的方式已有了很大变化。许多老舰船诞生时，我们如今采用的光照和视觉特效标准还不存在。

这次翻新让这些舰船更接近现行标准，也让我们能进一步统一光照系统。此前我们对护卫舰用过类似的做法，这项工作仍在继续。

克隆飞行员和矿工们，飞行安全。

o7
