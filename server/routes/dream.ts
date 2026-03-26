import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// 离线解梦词典 —— 基于《周公解梦》与心理学多维分类
interface DreamEntry {
  keywords: string[];
  category: string;
  overall: string;     // 综合
  relationship: string; // 感情
  career: string;       // 事业
  wealth: string;       // 财运
  health: string;       // 健康
  luckyColor: string;   // 幸运色
}

const dreamDictionary: DreamEntry[] = [
  // 用户特别指定类
  { 
    keywords: ['亲人', '父母', '爷爷奶奶', '外公外婆', '亲戚', '家属'], category: '人事·亲人', 
    overall: '亲人入梦常是对内心安全感的诉求。若梦中和谐，预示家庭和睦、有贵人相助；若梦中亲人离去或生病，反而是提醒你要更加独立，或是转角的吉兆（梦死即生）。',
    relationship: '单身者近期相亲成功率高；已婚者与伴侣关系融洽，家庭氛围是化解外部压力的港湾。',
    career: '工作上可能得到长辈或资深同事的提携，遇到瓶颈时不妨多请教前辈。',
    wealth: '平中有升。家庭可能有一笔共同的额外收入，或者通过家族人脉获得商机。',
    health: '提醒您近期要多关注家中长辈和自身的肠胃健康，饮食宜清淡。',
    luckyColor: '暖黄色、棕色'
  },
  { 
    keywords: ['野猪', '黑猪', '豪猪', '森林猪'], category: '动物·野猪', 
    overall: '野猪象征着原始的力量、冲动和未被驯服的情绪。梦见野猪，一方面暗示近期可能面临突如其来的挑战或粗暴的竞争者，另一方面也代表着巨大的生命力和未发掘的潜能。',
    relationship: '感情中容易因为冲动或口不洁发生误会，需要更多包容与温柔。单身者可能遇到性格直率强烈的桃花。',
    career: '职场上可能遇到作风强硬的客户或竞争对手，不要硬碰硬，宜智取。若是梦见击退野猪，则大吉，事业将斩获重大成果。',
    wealth: '偏财运较强，但风险也大。不宜参与高风险投资，见好就收。',
    health: '注意防范意外磕碰，以及由于情绪暴躁引起的肝火过旺。',
    luckyColor: '深灰色、黑褐色'
  },
  { 
    keywords: ['争执', '吵架', '同事争执', '职场矛盾', '打骂', '翻脸', '打架'], category: '人事·争吵', 
    overall: '梦中的争执往往是现实中被压抑情绪的释放。所谓“不打不相识”，梦见与同事或他人激烈争执，现实中反而预示着沟通的破冰，或者是即将解决一个长期遗留的麻烦。',
    relationship: '有伴侣者近期感情会升温，把话说开后反而更加亲密；单身者需留意不要因脾气急躁错过良缘。',
    career: '大吉。职场上的沟通壁垒将被打破，原本难以推进的项目会迎来转机。与梦中争吵的同事在现实中可能会达成重要的共识。',
    wealth: '正财平稳。可能会因为一些口舌之争争取到应得的利益或赔偿。',
    health: '情绪的释放有利于缓解心理压力，但仍需注意心血管健康，保持心态平和。',
    luckyColor: '天蓝色、青色'
  },
  { 
    keywords: ['八卦', '流言蜚语', '说闲话', '听闲话', '造谣', '秘密'], category: '人事·八卦', 
    overall: '梦见八卦或流言蜚语，反映了对于自我形象的在乎以及对外界评价的焦虑。此梦提醒你“清者自清”，不必过度受他人言论的困扰。',
    relationship: '感情中切忌听信一面之词，多与伴侣当面沟通，避免因第三方言论产生隔阂。',
    career: '职场人际关系复杂，提示你近期宜多做事少说话，保持中立，不要卷入他人的办公室政治中。',
    wealth: '有破财消灾之象，近期不宜轻易借钱给半熟之人，合作需谨慎看清合同。',
    health: '思虑过多容易导致失眠、脱发，需适当放下虚荣心与防备心，多做放松运动。',
    luckyColor: '白色、银灰色'
  },

  // 动物类
  { 
    keywords: ['龙', '飞龙', '巨龙'], category: '动物·巨龙', 
    overall: '大吉。龙腾祥云，预示即将迎来人生的高光时刻，贵不可言。',
    relationship: '天作之合，将遇良缘，已婚者婚姻坚如磐石。',
    career: '有飞黄腾达、升职加薪之兆，面临不可多得的重要机遇。',
    wealth: '正财偏财皆旺，适宜开展大项目。',
    health: '精力充沛，神清气爽。',
    luckyColor: '金黄色'
  },
  { 
    keywords: ['蛇', '蟒蛇', '毒蛇'], category: '动物·蛇', 
    overall: '中平。代表智慧、蜕变或潜藏的诱惑与危险。蜕皮象征重生。',
    relationship: '小心感情中的隐瞒或烂桃花，需理智甄别。',
    career: '需警惕身边的小人，但也意味着你在某项技能上即将产生质的突破。',
    wealth: '可能会有意料之外的支出，守财为上。',
    health: '关注脊椎、腰部及内在生殖系统的健康。',
    luckyColor: '墨绿色'
  },
  { 
    keywords: ['狗', '犬', '小狗', '黑狗'], category: '动物·狗', 
    overall: '吉。狗是忠诚的象征，预示你会得到忠实的朋友或下属的支持。',
    relationship: '感情稳定、忠诚度高，是相伴长久的吉兆。',
    career: '职场人脉发挥重要作用，会有贵人或团队鼎力相助。',
    wealth: '财富积累稳健，避免参与投机倒把。',
    health: '免疫力较好，多进行户外活动。',
    luckyColor: '土黄色'
  },

  // 自然现象类
  { 
    keywords: ['水', '河', '江', '海', '水灾'], category: '自然·水', 
    overall: '水主财与情。清水大吉，浊水主忧。象征潜意识情感的流动。',
    relationship: '柔情似水，感情丰沛，是修复关系的好时机。',
    career: '处事宜如水般圆融，避开锋芒，方能长久。',
    wealth: '遇水生财，资金流动性增强，有横财运。',
    health: '注意肾脏与泌尿系统，多喝水，防潮湿。',
    luckyColor: '海蓝色'
  },
  { 
    keywords: ['月亮', '月光', '满月'], category: '自然·月亮', 
    overall: '吉。象征温馨、团圆、灵性觉醒与阴柔之美。',
    relationship: '姻缘极佳，花好月圆，单身者极易邂逅浪漫。',
    career: '适合从事创意、艺术或服务类行业，将获好评。',
    wealth: '细水长流，利于积累，女性长辈可能给予一定资助。',
    health: '睡眠质量将有所好转，精神内耗减少。',
    luckyColor: '银白色'
  },

  // 常见行为/人事类
  { 
    keywords: ['考试', '做题', '高考', '迟到'], category: '人事·考试', 
    overall: '中平。梦见考试是对自我评价的焦虑折射，说明现实中面临一定的压力或考验。',
    relationship: '可能感觉伴侣正在对你进行隐性“考察”，需加强理解。',
    career: '即将迎来关键的汇报、跳槽或是项目验收，需提前做足功课。',
    wealth: '偏财不显，需凭真才实学换取报酬。',
    health: '神经紧绷，提防偏头痛，建议睡前放松。',
    luckyColor: '木色、浅绿色'
  },
  { 
    keywords: ['飞', '飞翔', '腾空'], category: '人事·飞翔', 
    overall: '大吉。反映了心灵的解放和渴望挣脱现实束缚的冲动。',
    relationship: '感情进入轻松愉快的阶段，没有太多现实压力。',
    career: '才华得到施展，将有超出预期的巨大进展与舞台。',
    wealth: '投资可能会有如飞蛾扑火的冲动，但若眼光准则获利丰厚。',
    health: '呼吸顺畅，心肺功能佳。',
    luckyColor: '天蓝色'
  },
  { 
    keywords: ['死', '死亡', '去世', '葬礼', '棺材'], category: '人事·生死', 
    overall: '吉。死代表的是旧事物的结束与新事物的重生（棺材谐音升官发财）。',
    relationship: '纠结已久的关系可能画上句号，或突破瓶颈步入婚姻殿堂。',
    career: '极有可能跳槽换行，或接手一个能带来实质升迁的项目。',
    wealth: '大吉！有突如其来的大额进账，或解除了长期债务。',
    health: '预示着旧疾有痊愈的希望，开启新的生活作息。',
    luckyColor: '紫红色'
  },
  { 
    keywords: ['结婚', '婚礼', '新娘', '新郎', '喜事'], category: '人事·喜事', 
    overall: '大吉。婚礼象征着结合、承诺与新的契机。预示生活中将有喜事降临。',
    relationship: '极佳。单身者有望脱单，有伴侣者感情将进入新阶段。',
    career: '预示着事业上的“联姻”，可能会有新的合作伙伴加盟。',
    wealth: '财运亨通。可能会因为喜事而获得礼金，或者因合作而带来利润。',
    health: '心情愉悦，精神焕发，注意劳逸结合。',
    luckyColor: '大红色、粉红色'
  },
  { 
    keywords: ['钱', '金钱', '钞票', '金子', '银子', '捡钱', '发财'], category: '人事·财富', 
    overall: '吉。钱财在梦中反映了对物质价值的追求。捡到钱预示惊喜。',
    relationship: '稳固。物质基础的提升有助于感情的稳定，但不要忽略情感交流。',
    career: '适合谈加薪、报销或争取具有丰厚回报的项目。',
    wealth: '财运走高。有意外之财入账的可能。',
    health: '关注脾胃与消化系统。',
    luckyColor: '金色、柠檬黄'
  },
  { 
    keywords: ['迷路', '迷失', '找不到路', '走丢'], category: '人事·迷途', 
    overall: '中平。迷路象征着在人生方向上的困惑与焦虑。提醒你重新审视目标。',
    relationship: '感情中感到迷茫，建议保持现状，多给自己一点思考空间。',
    career: '职场方向不明，可能面临职业瓶颈。宜寻求资深人士指点。',
    wealth: '财运平平。近期不宜进行大宗投资或不熟悉的理财尝试。',
    health: '思虑过度易导致焦虑性头痛，建议放松心情。',
    luckyColor: '墨绿色、咖啡色'
  },
  { 
    keywords: ['追', '被追', '追赶', '逃跑', '奔跑'], category: '人事·追逃', 
    overall: '中平。这是压力的典型映射。追逐者往往是你避之不及的现实难题。',
    relationship: '感情中由于缺乏安全感而产生逃避心理，或者正被不喜欢的对象追求。',
    career: '职场竞争压力大，感觉被任务或截止日期追着跑，需调整节奏。',
    wealth: '财运受阻，可能有资金周转不灵的情况。',
    health: '注意心肺功能，避免长期处于高压状态。',
    luckyColor: '米白色、浅灰色'
  },
  { 
    keywords: ['落', '坠落', '掉落', '摔倒', '悬崖'], category: '人事·坠落', 
    overall: '中平。坠落反映了对失控的恐惧。高处跌落暗示你近期存在焦虑感。',
    relationship: '感情中缺乏踏实感，担心对方会离开，或者是处于不稳定的关系中。',
    career: '事业上可能面临变动或挑战，担心自己无法胜任。建议稳扎稳打。',
    wealth: '财运波动较大，谨防突发性的开支。',
    health: '关注腿部、关节以及骨骼健康。',
    luckyColor: '大地色、深棕色'
  },
  { 
    keywords: ['哭', '流泪', '悲伤', '伤心'], category: '人事·情感', 
    overall: '吉。梦中流泪是负面情绪的“排毒”。预示压力即将得到释放。',
    relationship: '沟通的契机。将委屈说开后，与亲友的关系会更加透彻。',
    career: '之前棘手的职场问题将迎刃而解，所谓“否极泰来”。',
    wealth: '有破财免灾之象，虽然可能有小损，但避开了大危机。',
    health: '肝气得到疏泄，情绪释放后身体会感到轻松。',
    luckyColor: '天蓝色、浅紫罗兰'
  },
  { 
    keywords: ['笑', '开心', '快乐', '欢笑'], category: '人事·情感', 
    overall: '大吉。反映了内心的满足与自信。笑声是好运的催化剂。',
    relationship: '生活和谐，充满欢笑。单身者活泼的状态会吸引异性。',
    career: '工作氛围愉快，团队合作默契，项目推进事半功倍。',
    wealth: '正财旺盛。愉悦的心情带来好的判断力。',
    health: '身心俱佳，是恢复体能的最佳时期。',
    luckyColor: '橙黄色、明黄色'
  },

  // 建筑/场所类
  { 
    keywords: ['房子', '房屋', '建筑', '楼房', '家'], category: '建筑·居所', 
    overall: '中吉。房子象征自我。宽敞明亮的房子预示自信与成就。',
    relationship: '家庭是你的避风港。已婚者家庭幸福，单身者渴望安定。',
    career: '事业基石扎实。近期可能会有工作环境的改善。',
    wealth: '房产运佳。有利于不动产的投资、买卖或装修。',
    health: '注意居室卫生，防范过敏问题。',
    luckyColor: '米黄色、浅杏色'
  },
  { 
    keywords: ['桥', '过桥', '断桥'], category: '建筑·桥', 
    overall: '中吉。桥是过渡与转变的象征。顺利过桥预示你将成功跨越节点。',
    relationship: '关系更进一步。如果正处于矛盾中，此梦预示着双方将达成谅解。',
    career: '事业迎来转折点，可能是跳槽、晋升或跨行。',
    wealth: '有通过新的领域或长途差旅获利的可能。',
    health: '关注足部健康，多走动。',
    luckyColor: '银白色、钛灰色'
  },
  { 
    keywords: ['门', '开门', '关门', '锁门', '大门'], category: '建筑·门', 
    overall: '吉。门象征机遇。门开则机会降临，门关则提醒守护成果。',
    relationship: '桃花入命。敞开的心门会迎来新的缘分。',
    career: '有机会进入新的项目领域或获得核心权限。',
    wealth: '守财与进财并存。锁好“大门”防风险，开门迎“财神”。',
    health: '关注气管与呼吸系统通畅。',
    luckyColor: '木色、青蓝色'
  },

  // 植物类
  { 
    keywords: ['花', '鲜花', '开花', '花园', '花朵', '桃花', '荷花', '莲花', '梅花'], category: '植物·花', 
    overall: '上吉。百花盛开，象征生命力的绽放与生活的美好。',
    relationship: '缘分极佳。桃花运旺盛，单身者易遇真爱。',
    career: '事业进入“花期”，辛勤耕耘终于迎来收获。',
    wealth: '财运亨通，尤其是在文化、创意行业会有厚报。',
    health: '气色红润，精神饱满。',
    luckyColor: '玫红色、浅紫色'
  },
  { 
    keywords: ['树', '大树', '松树', '柳树', '种树'], category: '植物·树', 
    overall: '吉。树主成长与根基。大树参天预示有靠山、根基稳固。',
    relationship: '感情如大树般稳固而长远。单身者将结识可靠对象。',
    career: '事业处于上升期，虽然成长缓慢但非常有韧性。',
    wealth: '正财稳步增长。适合长线投资。',
    health: '关注四肢、肝脏健康。',
    luckyColor: '翠绿色、墨绿色'
  },
];

// 关键词匹配解梦
function interpretDream(dreamText: string): DreamEntry[] {
  const matches: DreamEntry[] = [];
  const seen = new Set<string>();

  for (const entry of dreamDictionary) {
    for (const keyword of entry.keywords) {
      if (dreamText.includes(keyword) && !seen.has(entry.category)) {
        matches.push(entry);
        seen.add(entry.category);
        break;
      }
    }
  }

  return matches;
}

// 格式化为 Markdown (六大维度)
function formatInterpretation(matches: DreamEntry[], dreamText: string): string {
  if (matches.length === 0) {
    return `## 梦境综合解析

您描述的梦境颇为奇特，这通常是潜意识潜藏着一种深层次的期许与不安。未能直接对应到古籍中的具象实体，但并不妨碍我们拨开迷雾。

- **🌟 综合评定**：中平。未知即是无限可能，预示着生活即将进入一个自行书写规则的新篇章。
- **💖 感情运势**：不宜强求，一切顺其自然，给彼此留足空间反而有惊喜。
- **💼 事业发展**：保持现状，观望为主。近期不宜做出过于激进的重大改变。
- **💰 财富指引**：平稳过渡，捂紧钱袋子，切勿盲目跟风投资。
- **🏥 身心健康**：建议清淡饮食，梦境虽奇，但应注重当下的劳逸结合。
- **🎨 幸运颜色**：柔和温馨的“米色与浅灰”。

---\n*注：以上解析基于心理学与传统智慧，仅供参悟。命运掌握在自己手中。*`;
  }

  let result = `## 梦境多维解析\n\n您的梦境中浮现了 **${matches.map(m => m.category.split('·')[1]).join('、')}** 等关键意象。灵睿阁为您拆解出以下具体维度的指引：\n\n`;

  matches.forEach((match, i) => {
    result += `### 【${i + 1}】 ${match.category}\n\n`;
    result += `- **🌟 综合**：${match.overall}\n`;
    result += `- **💖 感情**：${match.relationship}\n`;
    result += `- **💼 事业**：${match.career}\n`;
    result += `- **💰 财运**：${match.wealth}\n`;
    result += `- **🏥 健康**：${match.health}\n`;
    result += `- **🎨 幸运色**：${match.luckyColor}\n\n`;
    if (i < matches.length - 1) result += `---\n\n`;
  });

  result += `\n---\n*注：梦如幻影，反映心声。以上六大维度解析仅供参悟，实际命运尽在您的把握之中。*`;

  return result;
}

// POST /api/dream/interpret - 离线解梦
router.post('/interpret', async (req, res) => {
  try {
    const { dreamText } = req.body;
    if (!dreamText?.trim()) {
      return res.status(400).json({ error: '梦境内容不能为空' });
    }

    const matches = interpretDream(dreamText);
    const interpretation = formatInterpretation(matches, dreamText);

    // 保存到数据库
    await supabase
      .from('dream_logs')
      .insert({
        user_id: DEFAULT_USER,
        dream_text: dreamText,
        interpretation,
      });

    res.json({ interpretation });
  } catch (err) {
    console.error('解梦失败:', err);
    res.status(500).json({ error: '解梦过程中遇到了一些阻碍，请稍后再试。' });
  }
});

export default router;
