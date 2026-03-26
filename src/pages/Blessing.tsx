import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Calendar as CalendarIcon, Award, Share2, CheckCircle2, AlertCircle, X, ChevronLeft, ChevronRight, Info, HelpCircle, ArrowLeft, Wind, Cloud } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, isBefore, addMonths, subMonths } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { blessingApi } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Blessing() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [checkInDates, setCheckInDates] = useState<string[]>([]); // 'YYYY-MM-DD' strings
  const [retroTokens, setRetroTokens] = useState(3);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showRetroConfirmModal, setShowRetroConfirmModal] = useState(false);
  const [selectedRetroDate, setSelectedRetroDate] = useState<Date | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedMedal, setSelectedMedal] = useState<any>(null);
  const [showMeritEffect, setShowMeritEffect] = useState(false);
  const [loading, setLoading] = useState(true);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // 从后端加载签到数据
  const loadCheckIns = async () => {
    try {
      const data = await blessingApi.getCheckIns();
      setCheckInDates(data.checkIns.map(c => c.check_in_date));
      setRetroTokens(data.retroTokens);
    } catch (err) {
      console.error('加载签到数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCheckIns();
  }, []);

  const handleCheckIn = async () => {
    try {
      await blessingApi.checkIn();
      setShowMeritEffect(true);
      setTimeout(() => setShowMeritEffect(false), 2000);
      await loadCheckIns();
    } catch (err: any) {
      showToast(err.message || '签到失败');
    }
  };

  const handleRetroCheckIn = (date: Date) => {
    if (retroTokens <= 0) {
      showToast('补签卡已用完，无法补签');
      return;
    }
    setSelectedRetroDate(date);
    setShowRetroConfirmModal(true);
  };

  const confirmRetroCheckIn = async () => {
    if (!selectedRetroDate) return;
    try {
      const dateStr = format(selectedRetroDate, 'yyyy-MM-dd');
      const result = await blessingApi.retroCheckIn(dateStr);
      setRetroTokens(result.remainingTokens);
      setShowRetroConfirmModal(false);
      setSelectedRetroDate(null);
      showToast('补签成功');
      await loadCheckIns();
    } catch (err: any) {
      showToast(err.message || '补签失败');
    }
  };

  const isCheckedIn = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return checkInDates.includes(dateStr);
  };

  // Calendar logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - startDate.getDay()); // Start from Sunday
  const endDate = new Date(monthEnd);
  if (endDate.getDay() !== 6) {
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay())); // End on Saturday
  }
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  // Stats
  const totalDays = checkInDates.length;
  let currentStreak = 0;
  let tempDate = new Date();
  while (isCheckedIn(tempDate)) {
    currentStreak++;
    tempDate.setDate(tempDate.getDate() - 1);
  }
  if (currentStreak === 0) {
    tempDate = new Date();
    tempDate.setDate(tempDate.getDate() - 1);
    while (isCheckedIn(tempDate)) {
      currentStreak++;
      tempDate.setDate(tempDate.getDate() - 1);
    }
  }

  const medals = [
    { id: 1, name: '初入道门', days: 3, icon: '🌟', unlocked: totalDays >= 3 },
    { id: 2, name: '七日筑基', days: 7, icon: '🔥', unlocked: totalDays >= 7 },
    { id: 3, name: '月满功成', days: 30, icon: '🌙', unlocked: totalDays >= 30 },
    { id: 4, name: '百日飞升', days: 100, icon: '⚡', unlocked: totalDays >= 100 },
  ];

  const openShareModal = (medal: any) => {
    setSelectedMedal(medal);
    setShowShareModal(true);
  };

  const todayCheckedIn = isCheckedIn(new Date());

  return (
    <div className="flex-1 flex flex-col w-full pb-32 relative overflow-x-hidden">
      {/* Morning Mist Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-[0.05] blur-md scale-110"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-off-white via-transparent to-off-white"></div>
        
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              x: [-100, 100],
              opacity: [0, 0.1, 0]
            }}
            transition={{ 
              duration: 15 + i * 5, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 3
            }}
            className="absolute h-64 w-full bg-deep-brown/5 blur-[100px]"
            style={{ top: `${20 + i * 15}%` }}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col relative z-10 px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between h-16 sm:h-24 w-full mb-4 sm:mb-6 relative z-50">
          <Link to="/" className="flex size-10 sm:size-14 shrink-0 items-center justify-center rounded-full bg-off-white/60 backdrop-blur-md border border-deep-brown/20 shadow-sm hover:border-deep-brown/40 transition-all group">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/60 group-hover:text-deep-brown transition-colors" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-2xl sm:text-4xl tracking-[0.3em] text-center flex-1">每日加持</h2>
          <button 
            onClick={() => setShowRulesModal(true)}
            className="w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center bg-off-white/60 backdrop-blur-md border border-deep-brown/20 rounded-full shadow-sm hover:border-deep-brown/40 transition-all group"
          >
            <HelpCircle className="text-deep-brown/60 w-5 h-5 sm:w-6 sm:h-6 group-hover:text-deep-brown transition-colors" />
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12 relative z-10">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="bg-off-white/60 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] border border-deep-brown/20 shadow-sm flex flex-col items-center relative overflow-hidden backdrop-blur-md group hover:bg-deep-brown/5 transition-all"
          >
            <span className="text-deep-brown text-5xl sm:text-7xl font-clerical group-hover:scale-110 transition-transform duration-700 drop-shadow-[0_0_10px_rgba(61,43,31,0.1)]">{currentStreak}</span>
            <div className="mt-2 sm:mt-4 flex flex-col items-center gap-1 sm:gap-2">
              <span className="text-deep-brown/60 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.4em] font-clerical">连续加持(天)</span>
              <div className="w-6 sm:w-10 h-px bg-deep-brown/20"></div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="bg-off-white/60 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] border border-deep-brown/20 shadow-sm flex flex-col items-center relative overflow-hidden backdrop-blur-md group hover:bg-deep-brown/5 transition-all"
          >
            <span className="text-deep-brown text-5xl sm:text-7xl font-clerical group-hover:scale-110 transition-transform duration-700 drop-shadow-[0_0_10px_rgba(61,43,31,0.1)]">{totalDays}</span>
            <div className="mt-2 sm:mt-4 flex flex-col items-center gap-1 sm:gap-2">
              <span className="text-deep-brown/60 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.4em] font-clerical">累计加持(天)</span>
              <div className="w-6 sm:w-10 h-px bg-deep-brown/20"></div>
            </div>
          </motion.div>
        </div>

        {/* Main Action */}
        <div className="flex justify-center mb-10 sm:mb-16 relative z-10">
          <div className="relative">
            <AnimatePresence>
              {todayCheckedIn && (
                <div className="absolute -top-24 sm:-top-32 left-1/2 -translate-x-1/2 w-16 sm:w-20 h-32 sm:h-40 pointer-events-none">
                  {[...Array(3)].map((_, i) => (
                    <motion.div key={i} initial={{ y: 40, opacity: 0, scale: 0.5, x: 0 }} animate={{ y: -80, opacity: [0, 0.4, 0], scale: [0.5, 1.5, 2], x: [0, (i - 1) * 15, (i - 1) * -15] }} transition={{ duration: 4, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }} className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 sm:w-8 sm:h-8 bg-deep-brown/10 rounded-full blur-xl" />
                  ))}
                </div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showMeritEffect && (
                <motion.div initial={{ y: 0, opacity: 0, scale: 0.5 }} animate={{ y: -80, opacity: 1, scale: 1.2 }} exit={{ opacity: 0 }} className="absolute -top-16 sm:-top-20 left-1/2 -translate-x-1/2 font-clerical text-deep-brown text-2xl sm:text-4xl whitespace-nowrap z-50 drop-shadow-[0_0_10px_rgba(61,43,31,0.3)]">
                  功德 +1
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, type: 'spring' }}
              onClick={handleCheckIn}
              disabled={todayCheckedIn}
              className={cn(
                "relative w-48 h-48 sm:w-64 sm:h-64 rounded-full flex flex-col items-center justify-center transition-all duration-1000 border-4 group overflow-hidden",
                todayCheckedIn 
                  ? "bg-off-white/40 border-deep-brown/20 text-deep-brown/40 cursor-not-allowed shadow-[0_0_30px_rgba(61,43,31,0.05)]" 
                  : "bg-gradient-to-br from-deep-brown/90 to-deep-brown border-deep-brown/30 text-off-white hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(61,43,31,0.2)]"
              )}
            >
              <div className="absolute inset-2 border border-current/10 rounded-full"></div>
              <div className="absolute inset-4 border border-current/5 rounded-full"></div>
              
              {!todayCheckedIn && (
                <>
                  <div className="absolute inset-0 rounded-full bg-off-white/10 animate-ping group-hover:animate-none"></div>
                  <div className="absolute inset-[-20px] rounded-full border border-off-white/10 animate-pulse"></div>
                </>
              )}
              
              {todayCheckedIn ? (
                <>
                  <div className="relative">
                    <Wind className="w-16 h-16 sm:w-24 sm:h-24 mb-2 sm:mb-4 opacity-40 animate-pulse" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-8 sm:h-12 bg-deep-brown/20 blur-[1px]"></div>
                  </div>
                  <span className="font-clerical tracking-[0.2em] sm:tracking-[0.4em] text-xl sm:text-3xl">心诚则灵</span>
                </>
              ) : (
                <>
                  <div className="relative">
                    <Flame className="w-16 h-16 sm:w-24 sm:h-24 mb-2 sm:mb-4 group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute -bottom-1 sm:-bottom-2 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-1 bg-off-white/20 blur-sm rounded-full"></div>
                  </div>
                  <span className="font-clerical tracking-[0.3em] sm:tracking-[0.5em] text-2xl sm:text-4xl">点香加持</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Calendar Section */}
        <motion.div 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="bg-off-white/60 p-5 sm:p-10 rounded-[1.5rem] sm:rounded-[3rem] border border-deep-brown/20 shadow-lg mb-8 sm:mb-12 relative z-10 backdrop-blur-md"
        >
          <div className="flex items-center justify-between mb-6 sm:mb-10">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 sm:p-4 bg-off-white/40 border border-deep-brown/20 rounded-full text-deep-brown/60 hover:scale-110 transition-all group">
              <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7 group-hover:text-deep-brown transition-colors" />
            </button>
            <div className="flex flex-col items-center gap-1 sm:gap-2">
              <h3 className="font-clerical text-deep-brown text-2xl sm:text-4xl tracking-[0.2em] sm:tracking-[0.4em]">
                {format(currentDate, 'yyyy年 MM月', { locale: zhCN })}
              </h3>
              <div className="w-12 sm:w-20 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
            </div>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 sm:p-4 bg-off-white/40 border border-deep-brown/20 rounded-full text-deep-brown/60 hover:scale-110 transition-all group">
              <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7 group-hover:text-deep-brown transition-colors" />
            </button>
          </div>
          
          <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-4 sm:mb-8 text-center">
            {['日', '一', '二', '三', '四', '五', '六'].map(day => (
              <div key={day} className="text-[9px] sm:text-[10px] text-deep-brown/50 py-1 sm:py-2 uppercase tracking-[0.2em] sm:tracking-[0.5em] font-clerical">{day}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2 sm:gap-4">
            {calendarDays.map((day, i) => {
              const isCurrentMonth = isSameMonth(day, currentDate);
              const checkedIn = isCheckedIn(day);
              const isPast = isBefore(day, new Date()) && !isToday(day);
              const needsRetro = isPast && !checkedIn && isCurrentMonth;

              return (
                <div key={i} className="aspect-square flex items-center justify-center">
                  <button
                    onClick={() => needsRetro ? handleRetroCheckIn(day) : null}
                    className={cn(
                      "w-full h-full rounded-xl sm:rounded-[1.25rem] flex items-center justify-center text-sm sm:text-lg transition-all relative border font-clerical",
                      !isCurrentMonth ? "text-deep-brown/20 border-transparent opacity-20" :
                      checkedIn ? "bg-deep-brown text-off-white border-deep-brown/30 shadow-md scale-110" :
                      isToday(day) ? "border-deep-brown/40 text-deep-brown bg-deep-brown/5" :
                      needsRetro ? "bg-red-100/50 text-red-600 border-red-300 border-dashed hover:bg-red-200/50 cursor-pointer" :
                      "text-deep-brown/60 border-transparent hover:bg-deep-brown/5"
                    )}
                  >
                    {format(day, 'd')}
                    {needsRetro && <span className="absolute -top-1 -right-1 w-2 h-2 sm:w-3.5 sm:h-3.5 bg-red-500 rounded-full border border-off-white animate-pulse"></span>}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-6 sm:mt-10 flex flex-col gap-4 sm:gap-6">
            <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-deep-brown/60 font-clerical">
              <div className="flex items-center gap-3 sm:gap-6">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 bg-deep-brown border border-deep-brown/30 rounded-sm sm:rounded-md"></div> <span>已加持</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 bg-red-100/50 border border-red-300 border-dashed rounded-sm sm:rounded-md"></div> <span>可补签</span>
                </div>
              </div>
              <div className="bg-deep-brown/5 text-deep-brown px-4 py-1.5 sm:px-6 sm:py-2 rounded-full border border-deep-brown/10 tracking-[0.1em] sm:tracking-[0.2em] backdrop-blur-md font-clerical">
                补签卡: {retroTokens}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Medals Section */}
        <div className="mb-8 sm:mb-12 relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
            <div className="h-8 sm:h-10 w-1.5 bg-deep-brown/40 rounded-full"></div>
            <h3 className="font-clerical text-deep-brown text-2xl sm:text-4xl tracking-[0.2em] sm:tracking-[0.4em]">修行令牌</h3>
          </div>
          
          <div className="relative p-3 sm:p-8 border-4 border-deep-brown/40 bg-off-white/40 rounded-lg shadow-lg">
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none">
              <div className="border-r-4 border-b-4 border-deep-brown/20"></div>
              <div className="border-b-4 border-deep-brown/20"></div>
              <div className="border-r-4 border-deep-brown/20"></div>
              <div></div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-12 relative z-10">
              {medals.map((medal, idx) => (
                <motion.div 
                  key={medal.id} 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 + idx * 0.1 }}
                  className={cn(
                    "flex flex-col items-center text-center group relative",
                    !medal.unlocked && "grayscale opacity-40"
                  )}
                >
                  <div className={cn(
                    "w-24 sm:w-32 h-36 sm:h-44 relative flex flex-col items-center justify-center mb-4 sm:mb-6 transition-all duration-700",
                    medal.unlocked ? "hover:scale-110" : ""
                  )}>
                    <div className={cn(
                      "absolute inset-0 rounded-t-full rounded-b-lg border-2 shadow-lg",
                      idx === 0 ? "bg-[#8B5A2B] border-deep-brown/30" :
                      idx === 1 ? "bg-[#4A5D23]/20 border-deep-brown/40" :
                      idx === 2 ? "bg-deep-brown/10 border-deep-brown/30" :
                      "bg-deep-brown/20 border-deep-brown/50"
                    )}></div>
                    <div className="absolute top-3 sm:top-4 w-3 sm:w-4 h-3 sm:h-4 rounded-full bg-off-white border border-deep-brown/20 shadow-inner"></div>
                    <div className="text-4xl sm:text-6xl mb-2 relative z-10 drop-shadow-[0_0_15px_rgba(61,43,31,0.2)]">
                      {medal.icon}
                    </div>
                    <div className={cn(
                      "font-clerical text-[10px] sm:text-xs tracking-[0.2em] writing-vertical relative z-10",
                      medal.unlocked ? "text-deep-brown" : "text-deep-brown/40"
                    )} style={{ writingMode: 'vertical-rl' }}>
                      {medal.name}
                    </div>
                  </div>

                  <h4 className={cn("font-clerical tracking-[0.2em] text-lg sm:text-xl mb-1 sm:mb-2", medal.unlocked ? "text-deep-brown" : "text-deep-brown/60")}>
                    {medal.name}
                  </h4>
                  <p className="text-[9px] sm:text-[10px] text-deep-brown/50 tracking-[0.2em] mb-4 sm:mb-6 font-clerical">累计 {medal.days} 日</p>
                  
                  {medal.unlocked ? (
                    <button 
                      onClick={() => openShareModal(medal)}
                      className="flex items-center gap-1 sm:gap-2 text-[9px] sm:text-[10px] bg-deep-brown/10 text-deep-brown px-4 sm:px-6 py-1.5 sm:py-2 rounded-full hover:bg-deep-brown hover:text-off-white transition-all tracking-[0.2em] font-clerical border border-deep-brown/20"
                    >
                      <Share2 className="w-3 h-3" /> 传道
                    </button>
                  ) : (
                    <div className="text-[9px] sm:text-[10px] text-deep-brown/40 bg-off-white/60 px-4 sm:px-6 py-1.5 sm:py-2 rounded-full tracking-[0.2em] font-clerical border border-deep-brown/10">
                      未得
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        </motion.div>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && selectedMedal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-off-white/80 backdrop-blur-xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-off-white/95 rounded-[3rem] border border-deep-brown/20 shadow-[0_0_50px_rgba(61,43,31,0.1)] p-10 w-full max-w-sm relative flex flex-col items-center text-center"
            >
              <button onClick={() => setShowShareModal(false)} className="absolute top-8 right-8 text-deep-brown/60 hover:text-deep-brown transition-colors p-2 z-20">
                <X className="w-8 h-8" />
              </button>
              
              <div className="w-full aspect-[3/4] bg-gradient-to-br from-[#f4f1ea] to-[#e6c280] rounded-[2.5rem] border border-deep-brown/20 flex flex-col items-center justify-center p-10 mb-10 relative overflow-hidden shadow-xl z-10">
                <span className="text-9xl mb-10 relative z-10 drop-shadow-[0_0_20px_rgba(61,43,31,0.2)]">{selectedMedal.icon}</span>
                <h3 className="font-clerical text-5xl text-deep-brown tracking-[0.4em] mb-4 relative z-10">{selectedMedal.name}</h3>
                <p className="text-lg text-deep-brown/70 tracking-[0.3em] relative z-10 font-clerical">灵睿阁 • 每日加持</p>
              </div>
              
              <div className="flex gap-6 w-full relative z-10">
                <button className="flex-1 bg-[#07C160] hover:bg-[#06AD56] text-white py-5 rounded-2xl text-sm tracking-[0.2em] transition-all shadow-md font-clerical">微信好友</button>
                <button className="flex-1 bg-deep-brown text-off-white py-5 rounded-2xl text-sm tracking-[0.2em] transition-all shadow-md font-clerical border border-deep-brown/30">保存图片</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRulesModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-off-white/80 backdrop-blur-xl">
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-off-white/95 rounded-[3rem] border border-deep-brown/20 shadow-[0_0_50px_rgba(61,43,31,0.1)] p-10 w-full max-w-md relative"
            >
              <div className="flex justify-between items-center mb-10 relative z-10">
                <h3 className="font-clerical text-deep-brown text-4xl tracking-[0.3em]">加持规则</h3>
                <button onClick={() => setShowRulesModal(false)} className="text-deep-brown/60 hover:text-deep-brown transition-colors p-2">
                  <X className="w-8 h-8" />
                </button>
              </div>

              <div className="space-y-8 text-lg text-deep-brown/70 leading-relaxed tracking-[0.1em] relative z-10 font-clerical">
                {[
                  { title: "每日加持", content: "每天可点击一次加持按钮，积攒修行功德，记录您的修行之路。" },
                  { title: "连续天数", content: "连续不间断加持的天数。若某日漏签，连续天数将重置（补签可恢复）。" },
                  { title: "补签规则", content: "若错过某日加持，可点击日历中带虚线框的日期，消耗一张'补签卡'进行补签。" },
                  { title: "获取补签卡", content: "补签卡可通过以下方式获得：\n• 每连续加持满7天，赠送1张；\n• 首次分享解锁的勋章，赠送1张；\n• 系统不定期活动发放。" },
                  { title: "勋章系统", content: "累计加持天数达到3天、7天、30天、100天时，将解锁对应的灵符勋章，可分享至朋友圈。" }
                ].map((rule, idx) => (
                  <div key={idx} className="flex gap-5">
                    <div className="w-10 h-10 rounded-full bg-deep-brown/10 text-deep-brown flex items-center justify-center shrink-0 mt-1 text-sm border border-deep-brown/20 shadow-inner font-clerical">{idx + 1}</div>
                    <p><span className="text-deep-brown font-bold tracking-[0.1em]">{rule.title}：</span>{rule.content}</p>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowRulesModal(false)}
                className="w-full mt-12 bg-deep-brown text-off-white py-6 rounded-2xl font-clerical text-2xl tracking-[0.4em] shadow-lg hover:scale-[1.02] active:scale-95 transition-all relative z-10 border border-deep-brown/30"
              >
                我已知晓
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Retro Confirm Modal */}
      <AnimatePresence>
        {showRetroConfirmModal && selectedRetroDate && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-off-white/80 backdrop-blur-xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-off-white/95 rounded-[3rem] border border-deep-brown/20 shadow-[0_0_50px_rgba(61,43,31,0.1)] p-10 w-full max-w-xs relative text-center"
            >
              <div className="w-24 h-24 bg-deep-brown/5 border border-deep-brown/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner relative z-10">
                <CalendarIcon className="w-12 h-12 text-deep-brown" />
              </div>
              <h3 className="font-clerical text-deep-brown text-4xl tracking-[0.3em] mb-4 relative z-10">使用补签卡</h3>
              <p className="text-lg text-deep-brown/70 tracking-[0.1em] mb-10 leading-relaxed relative z-10 font-clerical">
                确定要消耗 1 张补签卡，补签 <span className="text-deep-brown font-bold">{format(selectedRetroDate, 'MM月dd日')}</span> 的加持吗？
              </p>
              <div className="flex gap-5 relative z-10">
                <button 
                  onClick={() => setShowRetroConfirmModal(false)}
                  className="flex-1 border border-deep-brown/20 text-deep-brown/60 py-5 rounded-2xl text-sm tracking-[0.2em] hover:bg-deep-brown/5 transition-all font-clerical"
                >
                  取消
                </button>
                <button 
                  onClick={confirmRetroCheckIn}
                  className="flex-1 bg-deep-brown text-off-white py-5 rounded-2xl text-sm tracking-[0.2em] hover:bg-deep-brown/90 transition-all shadow-md font-clerical border border-deep-brown/30"
                >
                  确定
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[130]"
          >
            <div className="bg-deep-brown text-off-white px-10 py-4 rounded-full shadow-lg border border-deep-brown/30 flex items-center gap-4 backdrop-blur-md">
              <AlertCircle className="w-6 h-6" />
              <span className="text-lg tracking-[0.2em] font-clerical">{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
