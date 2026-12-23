/* 云裳记 · 数据层 v2（整套立绘制，ES2017 / Chrome61 兼容） */
(function (global) {
  'use strict';

  var THEMES = [
    {
      id: 'lantern',
      name: '上元灯会',
      sub: '火树银花，人约黄昏后',
      weights: { bright: 2, festive: 2, elegant: 1 },
      tip: '偏爱明亮、喜庆、华贵的打扮'
    },
    {
      id: 'garden',
      name: '春昼庭院',
      sub: '竹影扫阶，落花满襟',
      weights: { fresh: 2, elegant: 2, quiet: 1 },
      tip: '偏爱清淡、清雅、有生气的打扮'
    },
    {
      id: 'study',
      name: '秋窗读书',
      sub: '一盏灯，半卷书，风过纸响',
      weights: { scholar: 2, quiet: 2, elegant: 1 },
      tip: '偏爱素净、书卷气、安静的打扮'
    },
    {
      id: 'snow',
      name: '雪庭煮茶',
      sub: '围炉夜话，绿蚁新醅',
      weights: { quiet: 2, elegant: 2, fresh: 1 },
      tip: '偏爱沉静、温润、有冬意的打扮'
    }
  ];

  var LOOKS = [
    { id: 'shisei_C003', name: '汉 · 曲裾深衣', era: '汉', tags: ['elegant', 'quiet'], desc: '赭褐深衣，绕襟曲裾' },
    { id: 'shisei_C004', name: '汉 · 曲裾深衣', era: '汉', tags: ['fresh', 'elegant'], desc: '青绿曲裾，古意森然' },
    { id: 'shisei_C008', name: '魏晋 · 大袖衫', era: '魏晋', tags: ['quiet', 'elegant'], desc: '天青墨蓝间色裙，广袖当风' },
    { id: 'shisei_C009', name: '魏晋 · 杂裾垂髾', era: '魏晋', tags: ['quiet', 'scholar'], desc: '白与墨蓝，垂髾曳地' },
    { id: 'shisei_C012', name: '唐 · 齐胸襦裙', era: '唐', tags: ['bright', 'festive'], desc: '石榴红裙，高束齐胸' },
    { id: 'shisei_C013', name: '唐 · 齐胸襦裙', era: '唐', tags: ['bright', 'fresh'], desc: '藕荷色轻软，如烟似雾' },
    { id: 'shisei_C018', name: '唐 · 大袖衫礼服', era: '唐', tags: ['festive', 'bright', 'elegant'], desc: '金纱绛红，礼服气象' },
    { id: 'shisei_C019', name: '唐 · 大袖衫礼服', era: '唐', tags: ['elegant', 'quiet'], desc: '青纱月白，一步一生烟' },
    { id: 'shisei_C020', name: '宋 · 褙子宋裤', era: '宋', tags: ['quiet', 'scholar'], desc: '月白褙子，素净利落' },
    { id: 'shisei_C021', name: '宋 · 褙子宋裤', era: '宋', tags: ['fresh', 'quiet'], desc: '天水碧色，雨过天青' },
    { id: 'shisei_C022', name: '宋 · 交领百迭裙', era: '宋', tags: ['scholar', 'quiet'], desc: '檀色短衫，细褶如叠' },
    { id: 'shisei_C023', name: '宋 · 交领百迭裙', era: '宋', tags: ['quiet', 'scholar'], desc: '缥青衫裙，一色到底' },
    { id: 'shisei_C030', name: '明 · 竖领长袄', era: '明', tags: ['elegant', 'festive'], desc: '靛蓝朱红，马面齐整' },
    { id: 'shisei_C031', name: '明 · 竖领长袄', era: '明', tags: ['fresh', 'elegant'], desc: '藕粉松绿，春意一团' },
    { id: 'shisei_C032', name: '明 · 交领短袄', era: '明', tags: ['fresh', 'bright'], desc: '葱绿缃黄，明快可喜' },
    { id: 'shisei_C033', name: '明 · 交领短袄', era: '明', tags: ['scholar', 'elegant'], desc: '素白宝蓝，清简书卷' },
    { id: 'shisei_C034', name: '明 · 比甲袄裙', era: '明', tags: ['quiet', 'scholar'], desc: '石青月白，比甲垂肩' },
    { id: 'shisei_C035', name: '明 · 比甲袄裙', era: '明', tags: ['bright', 'elegant'], desc: '青莲桃红，明艳不俗' },
    { id: 'shisei_C042', name: '明 · 披风', era: '明', tags: ['quiet', 'elegant'], desc: '玉色披风，风雪不侵' },
    { id: 'shisei_C043', name: '明 · 披风', era: '明', tags: ['elegant', 'festive'], hidden: true, desc: '绛紫披风，贵气内敛' },
    { id: 'shisei_C044', name: '清 · 氅衣', era: '清', tags: ['quiet', 'elegant'], hidden: true, desc: '雪青氅衣，边饰绣尽繁花' },
    { id: 'shisei_C045', name: '清 · 氅衣', era: '清', tags: ['bright', 'festive'], desc: '桃红氅衣，行走生香' },
    { id: 'shisei_C048', name: '清 · 汉女袄裙', era: '清', tags: ['fresh', 'bright'], desc: '粉袄玄裙，娇俏端正' },
    { id: 'shisei_C049', name: '清 · 汉女袄裙', era: '清', tags: ['bright', 'elegant'], desc: '湖蓝上衣，红裙灼灼' },
    { id: 'shisei_C050', name: '民国 · 倒大袖旗袍', era: '民国', tags: ['elegant', 'quiet'], hidden: true, desc: '阴丹士林蓝，旧上海的味道' },
    { id: 'shisei_C051', name: '民国 · 倒大袖旗袍', era: '民国', tags: ['fresh', 'quiet'], desc: '米色碎花，一段旧时光' },
    { id: 'shisei_C052', name: '民国 · 改良旗袍', era: '民国', tags: ['elegant', 'festive'], hidden: true, desc: '孔雀蓝，收腰处的东方' },
    { id: 'shisei_C053', name: '民国 · 改良旗袍', era: '民国', tags: ['festive', 'bright'], hidden: true, desc: '酒红丝绒，夜宴主角' },
    { id: 'shisei_C058', name: '明制 · 嫁衣', era: '婚服', tags: ['festive', 'bright', 'elegant'], hidden: true, desc: '大红明制婚服，凤冠霞帔' },
    { id: 'shisei_C059', name: '唐制 · 嫁衣', era: '婚服', tags: ['festive', 'elegant'], hidden: true, desc: '青绿唐制婚服，执扇遮面' },
    { id: 'modern_spr0004', name: '现代 · 春日米白', era: '现代', tags: ['fresh', 'bright'], desc: '米色连衣裙配小夹克' },
    { id: 'modern_spr0023', name: '现代 · 春日碎花', era: '现代', tags: ['fresh', 'bright'], desc: '粉色碎花裙配牛仔夹克' },
    { id: 'modern_sum0164', name: '现代 · 夏日衬衫裙', era: '现代', tags: ['quiet', 'elegant'], desc: '蓝色衬衫裙，一身清爽' },
    { id: 'modern_sum0169', name: '现代 · 夏日通勤', era: '现代', tags: ['quiet', 'elegant'], desc: '白色女衫配米色长裤' },
    { id: 'modern_aut0011', name: '现代 · 秋日针织', era: '现代', tags: ['quiet', 'elegant'], desc: '卡其针织配羊毛大衣' },
    { id: 'modern_win0003', name: '现代 · 冬日奶油', era: '现代', tags: ['elegant', 'quiet'], desc: '奶油色针织配皮裙' },
    { id: 'modern_win0015', name: '现代 · 冬夜银灰', era: '现代', tags: ['festive', 'bright'], desc: '银灰迷你裙配毛绒靴' }
  ];

  var SCENES = [
    { id: 'gate', name: '月洞门', tags: ['elegant', 'quiet'], desc: '粉墙圆门，一步一景' },
    { id: 'window', name: '书斋', tags: ['scholar', 'quiet'], desc: '花窗映竹，书案生凉' },
    { id: 'market', name: '灯市', tags: ['festive', 'bright'], desc: '千灯如昼，人潮如织' },
    { id: 'snow', name: '雪庭', tags: ['quiet', 'fresh'], desc: '庭前积雪，围炉煮茶' }
  ];

  var ACCS = [
    { id: 'fan', name: '绢面团扇', tags: ['elegant', 'quiet'], desc: '半遮面，半遮春' },
    { id: 'lantern', name: '兔子灯', tags: ['festive', 'bright'], desc: '上元夜提一盏' },
    { id: 'plum', name: '折枝梅', tags: ['quiet', 'scholar', 'fresh'], desc: '随手折的一枝' },
    { id: 'jade', name: '白玉佩', tags: ['scholar', 'elegant'], desc: '君子无故，玉不去身' },
    { id: 'xiang', name: '绣花香囊', tags: ['fresh', 'elegant'], desc: '香在囊中，人在心头' },
    { id: 'zhu', name: '鎏金灯笼簪', tags: ['festive', 'bright', 'elegant'], hidden: true, desc: '灯会里最亮的那支' }
  ];

  var COMMENTS = [
    { min: 92, text: '这一身，像是从画里走出来的。' },
    { min: 84, text: '配色有心思，站在那儿就成景。' },
    { min: 74, text: '很妥帖，只是还差一点点意思。' },
    { min: 0, text: '衣裳是好的，就是不太合今日的景。' }
  ];

  var FREE_TRIES = 3;

  var DATA = {
    themes: THEMES,
    looks: LOOKS,
    scenes: SCENES,
    accs: ACCS,
    comments: COMMENTS,
    freeTries: FREE_TRIES,
    byId: function (list, id) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },
    asset: function (kind, id) {
      return 'assets/' + kind + '/' + id + '.webp';
    }
  };

  global.D = DATA;
})(window);
