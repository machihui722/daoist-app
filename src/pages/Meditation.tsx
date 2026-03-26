import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, History, ArrowLeft, VolumeX, X, Cloud, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { meditationApi, type MeditationLog } from '../services/api';

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export default function Meditation() {
  const [duration, setDuration] = useState(10);
  const [timeLeft, setTimeLeft] = useState(10 * 60);
  const [isActive, setIsActive] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [logs, setLogs] = useState<MeditationLog[]>([]);

  useEffect(() => { meditationApi.getLogs().then(setLogs).catch(console.error); }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      meditationApi.addLog(duration).then((log) => {
        setLogs([log, ...logs]);
      }).catch(console.error);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, duration, logs]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setTimeLeft(duration * 60); };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = (1 - timeLeft / (duration * 60)) * 100;

  return (
    <div className="flex-1 flex flex-col w-full pb-24 p-3 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-0"></div>
      <div className="absolute top-40 left-0 w-96 h-96 bg-deep-brown/5 rounded-full blur-[120px] -ml-48 pointer-events-none"></div>
      <div className="absolute bottom-20 right-0 w-96 h-96 bg-deep-brown/5 rounded-full blur-[120px] -mr-48 pointer-events-none"></div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
        <motion.div animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="absolute top-20 left-10 text-deep-brown/10">
          <Cloud className="w-24 sm:w-32 h-24 sm:h-32" />
        </motion.div>
        <motion.div animate={{ x: [20, -20, 20], y: [10, -10, 10] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="absolute bottom-40 right-10 text-deep-brown/10">
          <Cloud className="w-32 sm:w-40 h-32 sm:h-40" />
        </motion.div>
      </div>

      <div className="flex-1 flex flex-col relative z-10 overflow-y-auto no-scrollbar px-2">
        <header className="flex items-center justify-between h-16 sm:h-20 w-full mb-8 sm:mb-12 relative z-10">
          <Link to="/" className="text-deep-brown/60 flex size-12 sm:size-14 shrink-0 items-center justify-center rounded-full hover:bg-deep-brown/5 transition-all border border-deep-brown/10 bg-off-white/40 backdrop-blur-md shadow-sm group">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 group-hover:text-deep-brown transition-colors" />
          </Link>
          <h2 className="font-clerical text-2xl sm:text-3xl text-deep-brown tracking-[0.3em] text-center flex-1">静心冥想</h2>
          <button onClick={() => setShowLogs(true)} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-off-white/40 border border-deep-brown/10 rounded-full shadow-sm hover:scale-110 transition-all backdrop-blur-md group">
            <History className="text-deep-brown/60 w-5 h-5 sm:w-6 sm:h-6 group-hover:text-deep-brown transition-colors" />
          </button>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
        </header>

        <div className="flex flex-col items-center justify-center mb-10 sm:mb-16 relative z-10 mt-4 sm:mt-8">
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="50%" cy="50%" r="45%" fill="none" stroke="currentColor" strokeWidth="1" className="text-deep-brown/10" />
              <motion.circle cx="50%" cy="50%" r="45%" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="283" strokeLinecap="round" animate={{ strokeDashoffset: 283 * (1 - progress / 100) }} transition={{ duration: 1, ease: "easeInOut" }} className="text-deep-brown/30" style={{ pathLength: progress / 100 }} />
            </svg>
            <AnimatePresence>
              {isActive && (
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1.3, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }} className="absolute inset-12 sm:inset-16 rounded-full bg-deep-brown/5 blur-2xl sm:blur-3xl"></motion.div>
              )}
            </AnimatePresence>
            <div className="relative flex flex-col items-center">
              <motion.span key={timeLeft} initial={{ opacity: 0.8, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-6xl sm:text-8xl font-clerical text-deep-brown tracking-tighter">{formatTime(timeLeft)}</motion.span>
              <div className="mt-6 sm:mt-8 flex flex-col items-center gap-2 sm:gap-3">
                <span className="text-[9px] sm:text-[10px] text-deep-brown/50 uppercase tracking-[0.4em] sm:tracking-[0.6em] font-clerical">{isActive ? "冥想中" : "准备静心"}</span>
                <div className="w-12 sm:w-16 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3 sm:gap-6 mb-10 sm:mb-16 relative z-10 flex-wrap">
          {[5, 10, 20, 30].map((mins) => (
            <button key={mins} onClick={() => { if (!isActive) { setDuration(mins); setTimeLeft(mins * 60); } }} className={cn("px-5 sm:px-8 py-2 sm:py-4 rounded-full text-xs sm:text-sm transition-all border font-clerical tracking-[0.2em] sm:tracking-[0.3em] backdrop-blur-md", duration === mins ? "bg-deep-brown text-off-white border-deep-brown/20 shadow-2xl scale-110" : "bg-off-white/40 text-deep-brown/60 border-deep-brown/10 hover:bg-deep-brown/5")} disabled={isActive}>
              {mins}分
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 sm:gap-12 mb-12 sm:mb-16 relative z-10">
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={resetTimer} className="p-4 sm:p-6 bg-off-white/40 border border-deep-brown/10 rounded-full text-deep-brown/60 hover:text-deep-brown transition-all shadow-xl backdrop-blur-md">
            <RotateCcw className="w-6 h-6 sm:w-8 sm:h-8" />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleTimer} className="w-24 h-24 sm:w-32 sm:h-32 bg-deep-brown text-off-white rounded-full flex items-center justify-center shadow-2xl transition-all border-4 border-deep-brown/10 relative group">
            <div className="absolute inset-0 bg-off-white/20 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500"></div>
            {isActive ? <Pause className="w-10 h-10 sm:w-14 sm:h-14 relative z-10" /> : <Play className="w-10 h-10 sm:w-14 sm:h-14 ml-1 sm:ml-2 relative z-10" />}
          </motion.button>
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setIsMuted(!isMuted)} className="p-4 sm:p-6 bg-off-white/40 border border-deep-brown/10 rounded-full text-deep-brown/60 hover:text-deep-brown transition-all shadow-xl backdrop-blur-md">
            {isMuted ? <VolumeX className="w-6 h-6 sm:w-8 sm:h-8" /> : <Volume2 className="w-6 h-6 sm:w-8 sm:h-8" />}
          </motion.button>
        </div>

        <AnimatePresence>
          {showLogs && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-off-white/80 backdrop-blur-md">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-off-white w-full max-w-md rounded-[2rem] sm:rounded-[3rem] border border-deep-brown/20 shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]">
                <div className="p-6 sm:p-8 border-b border-deep-brown/10 flex justify-between items-center bg-off-white/40 backdrop-blur-md relative z-10">
                  <h3 className="font-clerical text-deep-brown text-2xl sm:text-3xl tracking-[0.2em] sm:tracking-[0.3em] flex items-center gap-3 sm:gap-4"><History className="w-6 h-6 sm:w-8 sm:h-8" />冥想记录</h3>
                  <button onClick={() => setShowLogs(false)} className="text-deep-brown/60 hover:text-deep-brown transition-colors p-2"><X className="w-6 h-6 sm:w-8 sm:h-8" /></button>
                </div>
                <div className="p-6 sm:p-10 space-y-4 sm:space-y-8 overflow-y-auto no-scrollbar relative z-10 flex-1">
                  {logs.length === 0 ? (
                    <div className="text-center py-16 sm:py-24 text-deep-brown/30 font-clerical tracking-[0.2em] sm:tracking-[0.4em] text-xl sm:text-2xl uppercase">暂无记录</div>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-off-white/40 border border-deep-brown/10 group hover:bg-deep-brown/5 transition-all shadow-sm">
                        <div className="flex flex-col gap-2 sm:gap-4">
                          <span className="text-deep-brown font-clerical tracking-[0.1em] sm:tracking-[0.2em] text-xl sm:text-2xl">{log.duration}分钟 深度静心</span>
                          <div className="flex items-center gap-2 sm:gap-4">
                            <span className="text-[9px] sm:text-[10px] text-deep-brown/50 font-clerical tracking-[0.2em]">{new Date(log.completed_at).toLocaleString()}</span>
                            <div className="w-1 h-1 rounded-full bg-deep-brown/20"></div>
                            <span className="text-[9px] sm:text-[10px] text-deep-brown/50 font-clerical tracking-[0.2em]">圆满完成</span>
                          </div>
                        </div>
                        <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-deep-brown/5 flex items-center justify-center text-deep-brown/40 group-hover:text-deep-brown transition-all border border-deep-brown/10 shadow-inner">
                          <History className="w-5 h-5 sm:w-7 sm:h-7" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-6 sm:p-8 border-t border-deep-brown/10 bg-off-white/40 relative z-10">
                  <button onClick={() => setShowLogs(false)} className="w-full bg-deep-brown text-off-white font-clerical text-xl sm:text-2xl py-4 sm:py-6 rounded-full tracking-[0.3em] sm:tracking-[0.4em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all border border-deep-brown/20">返回</button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
