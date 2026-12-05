// 内容板块：页眉导航按此顺序列出，group 区分玩家野史与官方内容，以细竖线分隔。
// collection：eleventy.config.js 里的集合名；集合为空时不进导航（板块搭好、还没写内容时不露空页）。
// glyph、blurb：首页入口卡片的水印大字与一句话介绍。
export default [
  { name: '列传', url: '/p/', collection: 'people', accent: 'gold', group: 'yeshi', glyph: '传', blurb: '一人一篇，讥讽、黑历史与锐评为主，游戏数据作陪衬。' },
  { name: '战役', url: '/battles/', collection: 'battles', accent: 'blue', group: 'yeshi', glyph: '战', blurb: '新伊甸历次大战，按各方总损失分中型、大型、史诗三档。' },
  { name: '军团', url: '/corps/', collection: 'corps', accent: 'zhu', group: 'yeshi', glyph: '团', blurb: '华人军团黄页：招商宣传照吹，武德、含神量、声望三条照量。' },
  { name: '天书', url: '/news/', collection: 'news', accent: 'tianshu', group: 'official', glyph: '书', blurb: '官方新闻中文版：补丁说明、资料片前瞻、活动与商城告示。' },
  { name: '正史', url: '/lore/', collection: 'lore', accent: 'lore', group: 'official', glyph: '史', blurb: 'CCP 写的那一份：新伊甸新闻、编年史与短篇，按 YC 纪年编排。' },
  { name: '折扣', url: '/deals/', collection: 'deals', accent: 'deals', group: 'official', glyph: '折', blurb: '官方商城历年折扣按月对照，预判哪个月常出好价。' },
];
