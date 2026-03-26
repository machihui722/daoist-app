-- ============================================
-- 道教灵签 - Supabase 数据库 Schema
-- ============================================

-- 1. 灵签库（100签）
CREATE TABLE IF NOT EXISTS signs (
  id SERIAL PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,          -- 例：第一签
  title_cn TEXT NOT NULL,       -- 例：第壹签
  grade TEXT NOT NULL,          -- 上上/上吉/中平/下下
  fortune TEXT NOT NULL,        -- 签名，例：大吉大利
  subtitle TEXT NOT NULL,       -- 副标题
  poem_line1 TEXT NOT NULL,
  poem_line2 TEXT NOT NULL,
  poem_line3 TEXT NOT NULL,
  poem_line4 TEXT NOT NULL,
  interpretation TEXT NOT NULL  -- 解签
);

-- 2. 抽签历史
CREATE TABLE IF NOT EXISTS draw_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  sign_id INTEGER NOT NULL REFERENCES signs(id),
  drawn_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_draw_history_user ON draw_history(user_id);
CREATE INDEX idx_draw_history_drawn_at ON draw_history(drawn_at DESC);

-- 3. 每日加持（签到）
CREATE TABLE IF NOT EXISTS check_ins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  check_in_date DATE NOT NULL,
  is_retro BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, check_in_date)
);
CREATE INDEX idx_check_ins_user ON check_ins(user_id);

-- 4. 补签卡
CREATE TABLE IF NOT EXISTS retro_tokens (
  user_id TEXT PRIMARY KEY DEFAULT 'default-user',
  tokens INTEGER NOT NULL DEFAULT 3
);

-- 5. 祈福许愿
CREATE TABLE IF NOT EXISTS wishes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  text TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_wishes_created ON wishes(created_at DESC);

-- 6. 冥想记录
CREATE TABLE IF NOT EXISTS meditation_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  duration INTEGER NOT NULL,  -- 分钟
  completed_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_meditation_user ON meditation_logs(user_id);

-- 7. 解梦记录
CREATE TABLE IF NOT EXISTS dream_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  dream_text TEXT NOT NULL,
  interpretation TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. 通知消息
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  type TEXT DEFAULT 'info',  -- info / system
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_notifications_user ON notifications(user_id);

-- ============================================
-- 种子数据：灵签库（示例20签，可自行扩展到100签）
-- ============================================
INSERT INTO signs (number, title, title_cn, grade, fortune, subtitle, poem_line1, poem_line2, poem_line3, poem_line4, interpretation) VALUES
(1,  '第一签',   '第壹签', '上上', '鸿运当头', '万事亨通', '春回大地百花开', '万象更新气象来', '龙腾四海风云起', '一路高歌向未来', '此签大吉，万事皆顺。如春风拂面，百花齐放，正是开拓进取的好时机。无论事业、学业还是感情，皆有喜讯降临。宜把握当下，勇往直前。'),
(2,  '第二签',   '第贰签', '上吉', '否极泰来', '柳暗花明', '乌云散尽见晴天', '困龙入海展翅翩', '莫道前路无知己', '贵人相助渡难关', '此签吉利，困境即将过去。如拨云见日，所有的努力终将得到回报。若遇困难，不必焦虑，贵人就在身边，静待时机即可。'),
(3,  '第三签',   '第叁签', '中平', '守正待时', '稳中求进', '秋水长天一色空', '雁阵横斜映碧穹', '莫急莫躁安心等', '时来运转自然通', '此签平安，宜守不宜攻。目前形势平稳，不宜冒进。保持现状，安心等待机会到来，切忌急躁冲动。凡事三思而后行。'),
(4,  '第四签',   '第肆签', '上吉', '步步高升', '前程似锦', '青松挺拔耸云霄', '根深叶茂岁月遥', '一朝得遇春风暖', '枝繁花盛满山腰', '此签吉祥，事业运势旺盛。如青松傲立，根基扎实则前途无量。近期有晋升或发展机会，宜积极把握。'),
(5,  '第五签',   '第伍签', '下下', '韬光养晦', '忍耐为上', '寒风凛冽雪纷飞', '独木难支势已颓', '暂且收帆避风雨', '待到春暖再扬威', '此签不利，近期运势较低。如冬日严寒，不宜轻举妄动。建议韬光养晦，积蓄力量，等待时机转好再行事。'),
(6,  '第六签',   '第陆签', '上吉', '贵人扶持', '逢凶化吉', '山穷水尽疑无路', '柳暗花明又一村', '贵人指点迷津路', '化险为夷运自存', '此签吉利，遇难有贵人相助。不论现在处境如何，都会有人伸出援手。关键时刻要虚心请教，接受帮助。'),
(7,  '第七签',   '第柒签', '中平', '谨言慎行', '安分守己', '明月当空照九州', '清风徐来水自流', '莫因小利忘大义', '安然处世乐无忧', '此签中平，宜谨慎行事。目前运势平稳，不宜贪图小利而失大局。安守本分，随遇而安，自然平安顺遂。'),
(8,  '第八签',   '第捌签', '上上', '金榜题名', '文运亨通', '书山有路勤为径', '学海无涯苦作舟', '十年寒窗今圆梦', '龙门一跃万人酬', '此签大吉，学业考试运势极佳。多年的努力终将得到回报，考试升学皆有好消息。宜加倍努力，一鼓作气。'),
(9,  '第九签',   '第玖签', '中平', '随遇而安', '顺其自然', '闲云野鹤任逍遥', '不问功名不问朝', '心中若有桃花源', '何必远方觅仙邀', '此签中平，宜放下执念。不必过分追求名利，顺其自然反而能获得内心的平静和满足。'),
(10, '第十签',   '第拾签', '上吉', '喜事临门', '好事成双', '喜鹊枝头叫喳喳', '东风送暖入万家', '良缘天定终相遇', '花好月圆共繁华', '此签吉祥，特别利于姻缘和感情。单身者有望遇到良缘，已有伴侣的感情将更加美满。家庭和睦，喜事将至。'),
(11, '第十一签', '第拾壹签', '下下',  '风雨飘摇', '小心谨慎', '孤舟夜渡波涛急', '四面楚歌难自持', '且把心灯燃一盏', '守得云开见月时', '此签不利，近期多有波折。如孤舟行于风浪之中，需格外小心。但只要坚持信念，终会守得云开。'),
(12, '第十二签', '第拾贰签', '上吉', '财源广进', '鸿福齐天', '财神送宝到门庭', '东西南北皆有情', '广开财路通四海', '金银满仓笑盈盈', '此签大吉，财运亨通。不论正财偏财都有不错的运势，适合投资理财或开拓新的收入渠道。'),
(13, '第十三签', '第拾叁签', '中平', '平安是福', '知足常乐', '茅屋竹篱小院幽', '一壶浊酒话春秋', '不求大富大贵命', '但求岁岁得无忧', '此签中平，提醒知足常乐。虽无大富大贵之运，但平安健康已是最大的福气。珍惜当下所拥有的一切。'),
(14, '第十四签', '第拾肆签', '上吉', '贵人引路', '锦上添花', '千里马遇伯乐知', '一朝得志展宏图', '贵人相助平步起', '扶摇直上九万余', '此签吉利，有贵人提携之象。近期可能得到上级或前辈的赏识与帮助，事业将有质的飞跃。'),
(15, '第十五签', '第拾伍签', '中平', '耐心等候', '静观其变', '池塘春草梦悠悠', '碧水微波映小楼', '莫问归期何日是', '且将心事付东流', '此签中平，需要耐心。所求之事暂时没有明确结果，不必焦虑，顺其自然，答案会在合适的时候揭晓。'),
(16, '第十六签', '第拾陆签', '上上', '龙凤呈祥', '大吉大利', '龙飞凤舞紫气来', '祥云笼罩福满台', '千百年来好运势', '一朝得志耀三台', '此签上上大吉，诸事皆宜。如龙凤呈祥，百事亨通。无论求什么都有极好的结果，是难得的好签。'),
(17, '第十七签', '第拾柒签', '下下', '暗流涌动', '防人之心', '月黑风高夜难明', '草丛暗处有蛇行', '出门在外多留意', '防不胜防要小心', '此签不利，需提防小人暗算。近期人际关系复杂，说话做事要多加小心，不可轻信他人。'),
(18, '第十八签', '第拾捌签', '上吉', '心想事成', '如愿以偿', '诚心默祝到天庭', '上苍垂怜应心声', '但凡所求终有应', '功到自然事竟成', '此签吉祥，所求之事可以达成。关键是要保持诚心和耐心，功夫到了自然水到渠成。'),
(19, '第十九签', '第拾玖签', '中平', '进退两难', '观望为宜', '前有猛虎后有狼', '左右为难在歧旁', '不如暂且停一停', '待到时清再起航', '此签中平，目前处于选择困难之中。建议暂时不要做重大决定，等局势明朗后再行动。'),
(20, '第二十签', '第贰拾签', '上吉', '家和万事兴', '阖家欢乐', '和风细雨润无声', '家和方能万事兴', '父慈子孝天伦乐', '兄友弟恭满堂情', '此签吉利，家庭运势极佳。家庭关系和睦是一切顺利的基础。近期宜多关心家人，共享天伦之乐。'),
(21, '第二十一签', '第贰拾壹签', '上上', '紫气东来', '鸿运当头', '紫气东来满乾坤', '万里晴空无片云', '今朝好运如潮涌', '扬帆破浪正当时', '此签大吉，运势正旺。如紫气东来，一切顺风顺水。正是大展宏图的好时机，宜果断行动。'),
(22, '第二十二签', '第贰拾贰签', '中平', '细水长流', '厚积薄发', '涓涓细流汇成河', '日积月累功不失', '莫嫌脚步小而慢', '千里之行始足下', '此签中平，提醒循序渐进。不要急于求成，踏实积累终会有大成就。'),
(23, '第二十三签', '第贰拾叁签', '下下', '举步维艰', '困难重重', '泥泞深处步难行', '四顾茫然心不宁', '咬紧牙关挺过去', '风雨之后有彩虹', '此签不利，近期困难较多。但只要坚持不放弃，终会迎来转机。困难是暂时的。'),
(24, '第二十四签', '第贰拾肆签', '上吉', '锦绣前程', '蒸蒸日上', '朝阳初升万道光', '前程锦绣路宽广', '莫负韶华好时节', '一路高歌奔远方', '此签吉利，前途光明。事业学业都在上升期，要抓住这个好时机，不要辜负大好光阴。'),
(25, '第二十五签', '第贰拾伍签', '中平', '量入为出', '勤俭持家', '金山银山终有尽', '细水长流最持久', '量入为出莫奢靡', '勤俭持家福自留', '此签中平，提醒注意理财。不要铺张浪费，量入为出才能保证长久的安稳。'),
(26, '第二十六签', '第贰拾陆签', '上吉', '时来运转', '否极泰来', '守得青山在不愁', '乌云散去碧天悠', '困龙终有升天日', '一朝得志万事休', '此签吉利，运势正在转好。之前的困境即将过去，好运即将到来。坚持就是胜利。'),
(27, '第二十七签', '第贰拾柒签', '中平', '三思后行', '慎始慎终', '欲速则不达道理', '三思之后再前行', '磨刀不误砍柴工', '稳扎稳打建功名', '此签中平，做事需要慎重。急于求成反而会出错，仔细考虑清楚再行动。'),
(28, '第二十八签', '第贰拾捌签', '上吉', '大吉大利', '万事如意', '云迷深山龙惊醒', '微风忽起静湖波', '时光自有清明意', '福泽随行入瑞河', '此签属「震为雷」变「兑为泽」之象。暗示事物将经历由动转静、由惊转喜的过程。深山之龙本处于潜伏，惊醒代表机遇的到来。顺应自然，保持内心的清明与定力，待时机一到，自然水到渠成，福报连连。'),
(29, '第二十九签', '第贰拾玖签', '下下', '荆棘满途', '多灾多难', '黑云压城城欲摧', '风声鹤唳草木衰', '此时宜静不宜动', '闭门修身待春回', '此签不利，近期多有不顺。如黑云压城，形势严峻。宜闭门修身，不宜外出冒险或做重大决定。'),
(30, '第三十签', '第叁拾签', '上上', '天赐良缘', '百年好合', '月老红线早已牵', '鸳鸯戏水乐翩翩', '今生有缘千里会', '百年好合共婵娟', '此签大吉，姻缘运极佳。有可能遇到命中注定之人，或感情关系将步入新阶段。珍惜这份缘分。');

-- 种子数据：默认用户的补签卡
INSERT INTO retro_tokens (user_id, tokens) VALUES ('default-user', 3)
ON CONFLICT (user_id) DO NOTHING;

-- 种子数据：默认通知
INSERT INTO notifications (user_id, title, content, read, type) VALUES
('default-user', '每日箴言已更新', '今日箴言：道可道，非常道。名可名，非常名。点击查看详情，领悟今日智慧。', false, 'info'),
('default-user', '您的冥想记录已生成', '您昨日完成了15分钟的静心冥想，连续冥想天数达到3天，请继续保持！', true, 'system'),
('default-user', '初一祈福提醒', '明日是农历初一，宜祈福、祭祀。灵睿阁为您准备了专属祈福仪式，诚邀您参与。', true, 'system'),
('default-user', '系统升级通知', '为了提供更好的服务，灵睿阁将于今晚凌晨2:00-4:00进行系统维护，期间部分功能可能受限，敬请谅解。', true, 'system');
