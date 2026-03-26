import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Share2, Wind, Cloud } from 'lucide-react';
import { motion } from 'motion/react';

// ============================================
// 天干地支 & 农历计算工具
// ============================================

const 天干 = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const 地支 = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const 生肖 = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
const 五行纳音 = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火',
  '涧下水', '城头土', '白蜡金', '杨柳木', '泉中水', '屋上土',
  '霹雳火', '松柏木', '长流水', '沙中金', '山下火', '平地木',
  '壁上土', '金箔金', '覆灯火', '天河水', '大驿土', '钗钏金',
  '桑拓木', '大溪水', '沙中土', '天上火', '石榴木', '大海水',
];
const 星期 = ['日', '一', '二', '三', '四', '五', '六'];
const 冲属 = ['马', '羊', '猴', '鸡', '狗', '猪', '鼠', '牛', '虎', '兔', '龙', '蛇'];
const 煞方 = ['南', '东', '北', '西'];

// 农历数据表 (1900-2100 常用范围，此处覆盖 2020-2030)
// 每年用一个十六进制数编码：高4位为闰月月份(0=无闰月)，低12位每bit代表对应月份天数(1=30天,0=29天)
// 最后一个数字为闰月天数标识(0=29天,1=30天)
const lunarInfo = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, // 1900-1909
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, // 1910-1919
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, // 1920-1929
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, // 1930-1939
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, // 1940-1949
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, // 1950-1959
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0, // 1960-1969
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6, // 1970-1979
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570, // 1980-1989
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0, // 1990-1999
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, // 2000-2009
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, // 2010-2019
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, // 2020-2029
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, // 2030-2039
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, // 2040-2049
];

const 农历月名 = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const 农历日名 = [
  '', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

function getLunarYearDays(y: number) {
  let sum = 348;
  const info = lunarInfo[y - 1900];
  for (let i = 0x8000; i > 0x8; i >>= 1) sum += (info & i) ? 1 : 0;
  return sum + getLeapDays(y);
}

function getLeapMonth(y: number) {
  return lunarInfo[y - 1900] & 0xf;
}

function getLeapDays(y: number) {
  if (getLeapMonth(y)) return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29;
  return 0;
}

function getMonthDays(y: number, m: number) {
  return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29;
}

function solarToLunar(date: Date) {
  const baseDate = new Date(1900, 0, 31); // 农历1900年正月初一 = 公历1900-1-31
  let offset = Math.floor((date.getTime() - baseDate.getTime()) / 86400000);

  let lunarYear = 1900;
  let temp = 0;
  for (let i = 1900; i < 2050 && offset > 0; i++) {
    temp = getLunarYearDays(i);
    offset -= temp;
    lunarYear++;
  }
  if (offset < 0) {
    offset += temp;
    lunarYear--;
  }

  const leap = getLeapMonth(lunarYear);
  let isLeap = false;
  let lunarMonth = 1;

  for (let i = 1; i < 13 && offset > 0; i++) {
    if (leap > 0 && i === leap + 1 && !isLeap) {
      --i;
      isLeap = true;
      temp = getLeapDays(lunarYear);
    } else {
      temp = getMonthDays(lunarYear, i);
    }
    if (isLeap && i === leap + 1) isLeap = false;
    offset -= temp;
    if (!isLeap) lunarMonth++;
  }

  if (offset === 0 && leap > 0 && lunarMonth === leap + 1) {
    if (isLeap) isLeap = false;
    else { isLeap = true; --lunarMonth; }
  }
  if (offset < 0) { offset += temp; --lunarMonth; }
  const lunarDay = offset + 1;

  return { year: lunarYear, month: lunarMonth, day: lunarDay, isLeap };
}

// 年干支
function getYearGanZhi(year: number) {
  const g = (year - 4) % 10;
  const z = (year - 4) % 12;
  return 天干[g] + 地支[z];
}

// 月干支 (以节气为准的近似算法)
function getMonthGanZhi(year: number, month: number) {
  // 月地支固定：寅月(1月/正月)起
  const monthZhiIndex = (month + 1) % 12; // 1月=寅(2)
  // 月天干根据年干推算：甲己之年丙作首
  const yearGanIndex = (year - 4) % 10;
  const monthGanBase = (yearGanIndex % 5) * 2 + 2;
  const monthGanIndex = (monthGanBase + month - 1) % 10;
  return 天干[monthGanIndex] + 地支[monthZhiIndex];
}

// 日干支 (基于1900年1月1日为甲戌日)
function getDayGanZhi(date: Date) {
  const baseDate = new Date(1900, 0, 1);
  const offset = Math.floor((date.getTime() - baseDate.getTime()) / 86400000);
  const g = (offset + 10) % 10; // 1900-01-01 = 甲(0)戌(10) -> offset 0 => ganIndex=10%10=0 ✓
  const z = (offset + 10) % 12; // offset 0 => zhiIndex=10 (戌) ✓
  return { text: 天干[g] + 地支[z], ganIndex: g, zhiIndex: z };
}

// 五行纳音（按日干支索引）
function getNaYin(ganIndex: number, zhiIndex: number) {
  const combo = ganIndex * 12 + zhiIndex;
  return 五行纳音[Math.floor(combo / 2) % 30];
}

// 宜忌推算（简化版规则，基于日干支）
function getYiJi(zhiIndex: number, ganIndex: number) {
  const 宜库 = [
    '祈福', '求嗣', '订盟', '纳采', '解除', '动土', '起基', '放水',
    '开池', '结网', '开厕', '嫁娶', '出行', '安床', '开市', '交易',
    '立券', '安葬', '移徙', '入宅', '纳财', '赴任', '开光', '修造',
    '祭祀', '沐浴', '冠笄', '会亲友', '进人口', '裁衣', '经络',
  ];
  const 忌库 = [
    '安门', '作灶', '栽种', '破土', '安葬', '行丧', '伐木',
    '上梁', '竖柱', '开仓', '置产', '探病', '造船', '词讼',
  ];

  // 用干支索引做伪随机映射，保证同一天结果固定
  const seed = ganIndex * 12 + zhiIndex;
  const 宜数 = 4 + (seed % 5);
  const 忌数 = 3 + (seed % 3);

  const 宜: string[] = [];
  const 忌: string[] = [];
  for (let i = 0; i < 宜数; i++) 宜.push(宜库[(seed * 7 + i * 3) % 宜库.length]);
  for (let i = 0; i < 忌数; i++) 忌.push(忌库[(seed * 5 + i * 2) % 忌库.length]);

  return { yi: [...new Set(宜)].join('、'), ji: [...new Set(忌)].join('、') };
}

// ============================================
// 组件
// ============================================

export default function Almanac() {
  const [today] = useState(() => new Date());

  const almanacData = useMemo(() => {
    const lunar = solarToLunar(today);
    const yearGZ = getYearGanZhi(lunar.year);
    const monthGZ = getMonthGanZhi(today.getFullYear(), today.getMonth() + 1);
    const dayGZ = getDayGanZhi(today);
    const nayin = getNaYin(dayGZ.ganIndex, dayGZ.zhiIndex);
    const yiji = getYiJi(dayGZ.zhiIndex, dayGZ.ganIndex);
    const chong = 冲属[dayGZ.zhiIndex];
    const sha = 煞方[dayGZ.zhiIndex % 4];
    const shengxiao = 生肖[(lunar.year - 4) % 12];

    const lunarMonthStr = (lunar.isLeap ? '闰' : '') + 农历月名[lunar.month - 1] + '月';
    const lunarDayStr = 农历日名[lunar.day];

    const dateStr = `${today.getFullYear()}年 ${today.getMonth() + 1}月 ${today.getDate()}日`;
    const weekStr = `星期${星期[today.getDay()]}`;

    return {
      dateStr,
      weekStr,
      yearGZ,
      monthGZ,
      dayGZ: dayGZ.text,
      shengxiao,
      lunarMonthStr,
      lunarDayStr,
      nayin,
      chong: `冲${chong}`,
      sha: `煞${sha}`,
      yi: yiji.yi,
      ji: yiji.ji,
    };
  }, [today]);

  return (
    <div className="flex-1 flex flex-col w-full pb-24 p-3 relative overflow-hidden">
      {/* Rice Paper Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-0"></div>
      
      {/* Ink Wash Background Elements */}
      <div className="absolute top-40 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-deep-brown/5 rounded-full blur-[80px] sm:blur-[120px] -ml-32 sm:-ml-48 pointer-events-none"></div>
      <div className="absolute bottom-20 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-deep-brown/5 rounded-full blur-[80px] sm:blur-[120px] -mr-32 sm:-mr-48 pointer-events-none"></div>

      <div className="flex-1 flex flex-col w-full relative z-10">
        
        {/* Top Navigation Bar */}
        <nav className="flex items-center justify-between h-12 sm:h-20 w-full mb-4 sm:mb-8 relative z-10 px-2 sm:px-4">
          <Link to="/" className="p-2 sm:p-4 bg-off-white/40 border border-deep-brown/20 rounded-full shadow-sm hover:scale-110 transition-all flex items-center justify-center backdrop-blur-md group">
            <ArrowLeft className="text-deep-brown/60 w-5 h-5 sm:w-6 sm:h-6 group-hover:text-deep-brown transition-colors" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-xl sm:text-3xl tracking-[0.3em] flex-1 text-center ml-2 sm:ml-4">天宫黄历</h2>
          <div className="flex size-10 sm:size-14 items-center justify-end">
            <button className="p-2 sm:p-4 bg-off-white/40 border border-deep-brown/20 rounded-full shadow-sm hover:scale-110 transition-all flex items-center justify-center backdrop-blur-md group">
              <Share2 className="text-deep-brown/60 w-5 h-5 sm:w-6 sm:h-6 group-hover:text-deep-brown transition-colors" />
            </button>
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
        </nav>

        <main className="w-full relative z-10 flex-1 overflow-y-auto no-scrollbar px-2">
          
          {/* Date Header */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="flex flex-col items-center mt-6 sm:mt-12 mb-8 sm:mb-16 relative"
          >
            {/* Animated Clouds Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10 opacity-20">
              <Cloud className="absolute text-deep-brown/10 w-16 sm:w-32 h-16 sm:h-32 cloud-float top-0 left-0" style={{ animationDelay: '0s' }} />
              <Wind className="absolute text-deep-brown/10 w-12 sm:w-24 h-12 sm:h-24 cloud-float bottom-0 right-0" style={{ animationDelay: '3s' }} />
            </div>

            <div className="bg-deep-brown/10 text-deep-brown px-6 sm:px-16 py-3 sm:py-6 rounded-full font-clerical tracking-[0.3em] sm:tracking-[0.5em] text-lg sm:text-3xl shadow-md border border-deep-brown/20 relative group overflow-hidden">
              <span className="relative z-10">{almanacData.dateStr}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </div>
            
            <div className="mt-6 sm:mt-12 text-center space-y-3 sm:space-y-6">
              <p className="text-deep-brown font-clerical text-2xl sm:text-6xl tracking-[0.1em] sm:tracking-[0.5em] relative inline-block ml-[0.1em] sm:ml-[0.5em]">
                {almanacData.yearGZ}年 {almanacData.monthGZ}月 {almanacData.dayGZ}日
                <span className="absolute -bottom-2 sm:-bottom-4 left-0 w-full h-px bg-gradient-to-r from-transparent via-deep-brown/30 to-transparent"></span>
              </p>
              <p className="text-deep-brown/60 text-xs sm:text-xl tracking-[0.2em] sm:tracking-[0.4em] uppercase font-clerical">
                {almanacData.lunarMonthStr}{almanacData.lunarDayStr} • {almanacData.weekStr} • {almanacData.shengxiao}年
              </p>
            </div>
          </motion.div>

          {/* Main Almanac Content */}
          <motion.div 
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mx-1 sm:mx-2 p-5 sm:p-14 bg-off-white/60 rounded-[1.5rem] sm:rounded-[3rem] border border-deep-brown/20 shadow-lg relative overflow-hidden backdrop-blur-md"
          >
            <div className="absolute top-0 left-0 w-full h-1 sm:h-2 bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
            
            <div className="flex flex-col gap-6 sm:gap-16 mt-3 sm:mt-6">
              {/* 宜 (Suitable) */}
              <div className="flex gap-4 sm:gap-12 items-start group">
                <div className="w-12 h-12 sm:w-24 sm:h-24 shrink-0 rounded-full bg-deep-brown/10 text-deep-brown border border-deep-brown/20 flex items-center justify-center shadow-inner transform -rotate-6 font-clerical text-2xl sm:text-5xl group-hover:rotate-0 transition-transform duration-700">
                  宜
                </div>
                <div className="flex-1 pt-1 sm:pt-4">
                  <p className="text-deep-brown/80 text-base sm:text-2xl leading-relaxed tracking-[0.1em] sm:tracking-[0.2em] font-clerical">
                    {almanacData.yi}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>

              {/* 忌 (Avoid) */}
              <div className="flex gap-4 sm:gap-12 items-start group">
                <div className="w-12 h-12 sm:w-24 sm:h-24 shrink-0 rounded-full bg-red-100/50 text-red-700 border border-red-300 flex items-center justify-center shadow-inner transform rotate-6 font-clerical text-2xl sm:text-5xl group-hover:rotate-0 transition-transform duration-700">
                  忌
                </div>
                <div className="flex-1 pt-1 sm:pt-4">
                  <p className="text-deep-brown/80 text-base sm:text-2xl leading-relaxed tracking-[0.1em] sm:tracking-[0.2em] font-clerical">
                    {almanacData.ji}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Extra Details Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-8 mt-6 sm:mt-16 mx-1 sm:mx-2">
            {[
              { label: '五行', value: almanacData.nayin },
              { label: '冲煞', value: `${almanacData.chong} ${almanacData.sha}` },
              { label: '干支纪年', value: `${almanacData.yearGZ} ${almanacData.shengxiao}年` },
              { label: '干支纪日', value: almanacData.dayGZ },
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                className="bg-off-white/40 p-4 sm:p-10 rounded-[1rem] sm:rounded-[2.5rem] border border-deep-brown/20 text-center shadow-sm group hover:bg-deep-brown/5 transition-all backdrop-blur-md"
              >
                <p className="text-[9px] sm:text-[10px] text-deep-brown/50 tracking-[0.2em] sm:tracking-[0.5em] mb-2 sm:mb-5 uppercase font-clerical">{item.label}</p>
                <p className="font-clerical text-deep-brown text-sm sm:text-2xl tracking-[0.1em] sm:tracking-[0.2em]">{item.value}</p>
              </motion.div>
            ))}
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 1 }}
            className="flex justify-center mt-12 sm:mt-32 pb-8 sm:pb-24"
          >
            <div className="seal-stamp w-20 h-20 sm:w-40 sm:h-40 text-lg sm:text-3xl flex items-center justify-center leading-tight hover:scale-110 transition-transform duration-1000 cursor-default">
              顺天<br/>应时
            </div>
          </motion.div>

        </main>
      </div>
    </div>
  );
}
