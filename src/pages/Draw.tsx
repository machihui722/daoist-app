import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { History, HelpCircle, X, BookOpen, ArrowLeft, Sparkles } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { drawApi, type DrawHistoryItem, type Sign } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Draw() {
  const [shaking, setShaking] = useState(false);
  const [stickDrawn, setStickDrawn] = useState(false);
  const [drawnSign, setDrawnSign] = useState<Sign | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<DrawHistoryItem[]>([]);
  const navigate = useNavigate();
  const controls = useAnimation();

  // 加载抽签历史
  useEffect(() => {
    drawApi.getHistory().then(setHistory).catch(console.error);
  }, []);

  const handleShake = async () => {
    if (shaking || stickDrawn) return;
    setShaking(true);
    
    // Intense shaking animation for the cylinder
    await controls.start({
      rotateZ: [0, -10, 10, -12, 12, -8, 8, -5, 5, 0],
      rotateX: [0, 15, 5, 20, 5, 15, 5, 10, 0],
      y: [0, -20, -5, -25, -5, -15, 0],
      transition: { duration: 1.5, ease: "easeInOut" }
    });

    // 调用后端 API 抽签
    try {
      const sign = await drawApi.draw();
      setDrawnSign(sign);
      setStickDrawn(true);
      // 刷新历史
      drawApi.getHistory().then(setHistory).catch(console.error);
    } catch (err) {
      console.error('抽签失败:', err);
    }
    
    setShaking(false);
  };

  const handleViewResult = () => {
    if (drawnSign) {
      navigate(`/result/${drawnSign.number}`);
    }
  };

  // 数字转中文（用于签面显示）
  const numberToChinese = (n: number) => {
    const map: Record<number, string> = {
      1: '壹', 2: '贰', 3: '叁', 4: '肆', 5: '伍',
      6: '陆', 7: '柒', 8: '捌', 9: '玖', 10: '拾',
    };
    if (n <= 10) return `第${map[n]}签`;
    if (n <= 19) return `第拾${map[n - 10]}签`;
    if (n === 20) return '第贰拾签';
    if (n <= 29) return `第贰拾${map[n - 20]}签`;
    if (n === 30) return '第叁拾签';
    return `第${n}签`;
  };

  return (
    <div className="flex-1 flex flex-col w-full pb-24 relative overflow-hidden bg-off-white">
      {/* Ethereal Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {/* Rice Paper Texture */}
        <div className="absolute inset-0 opacity-[0.05] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
        
        {/* Soft Glowing Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-deep-brown/5 rounded-full blur-[100px]"></div>

        {/* Rotating Zen/Bagua Watermark */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="absolute text-deep-brown opacity-[0.03] w-[150vw] h-[150vw] max-w-[800px] max-h-[800px]"
        >
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
            <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M100 10 L100 20 M100 180 L100 190 M10 100 L20 100 M180 100 L190 100" stroke="currentColor" strokeWidth="2" />
            <path d="M36 36 L43 43 M156 156 L163 163 M36 164 L43 157 M164 36 L157 43" stroke="currentColor" strokeWidth="2" />
            <path d="M100 60 A40 40 0 1 1 100 140 A20 20 0 1 1 100 100 A20 20 0 1 0 100 60 Z" fill="currentColor" />
            <circle cx="100" cy="80" r="4" fill="#f4f1ea" />
            <circle cx="100" cy="120" r="4" fill="currentColor" />
          </svg>
        </motion.div>
      </div>

      <div className="flex-1 flex flex-col relative z-10 px-4 sm:px-6 h-full">
        {/* Header Navigation */}
        <header className="flex items-center justify-between h-16 sm:h-20 w-full mt-2 sm:mt-4 relative z-50">
          <Link to="/" className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/60 backdrop-blur-md border border-deep-brown/10 shadow-sm hover:bg-white transition-all">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/80" />
          </Link>
          <h1 className="font-clerical text-xl sm:text-2xl text-deep-brown tracking-[0.3em] font-bold drop-shadow-sm">灵签祈福</h1>
          <button onClick={() => setShowHistory(true)} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/60 backdrop-blur-md border border-deep-brown/10 shadow-sm hover:bg-white transition-all">
            <History className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/80" />
          </button>
        </header>

        {/* Central Stage */}
        <div className="relative flex-1 flex flex-col items-center justify-center w-full min-h-[50vh]">
          <AnimatePresence mode="wait">
            {!stickDrawn ? (
              <motion.div 
                key="cylinder"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 50, filter: "blur(10px)" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative flex flex-col items-center justify-center"
              >
                {/* Glowing Pedestal */}
                <div className="absolute bottom-[-20px] w-48 h-12 bg-deep-brown/10 rounded-[50%] blur-xl"></div>
                
                {/* The Cylinder */}
                <motion.div 
                  animate={controls}
                  className="relative w-32 h-64 sm:w-40 sm:h-80 cursor-pointer"
                  style={{ transformOrigin: 'bottom center' }}
                  onClick={handleShake}
                >
                  {/* Back Rim */}
                  <div className="absolute -top-3 sm:-top-4 left-0 w-full h-6 sm:h-8 bg-[#C4B59D] rounded-[50%] border-t border-deep-brown/20 shadow-inner"></div>

                  {/* Sticks Container (Constrained) */}
                  <div className="absolute -top-3 sm:-top-4 left-0 w-full h-[calc(100%+12px)] overflow-hidden rounded-b-[1.5rem] sm:rounded-b-[2rem]">
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end justify-center gap-1 sm:gap-1.5 w-24 sm:w-32 h-full pb-2">
                      {[...Array(15)].map((_, i) => (
                        <motion.div 
                          key={i}
                          className="w-1.5 sm:w-2 bg-gradient-to-b from-[#E6C280] to-[#D2B48C] rounded-t-sm shadow-sm border-x border-deep-brown/10"
                          style={{ 
                            height: `${70 + Math.random() * 25}%`,
                            transform: `rotate(${(i - 7) * 2.5}deg) translateY(${Math.random() * 10}px)`,
                            transformOrigin: 'bottom center',
                          }}
                          animate={
                            shaking ? { 
                              y: [0, -15 - Math.random() * 20, 0],
                              rotate: [(i - 7) * 2.5, (i - 7) * 2.5 + (Math.random() * 10 - 5), (i - 7) * 2.5]
                            } : {}
                          }
                          transition={
                            shaking ? { duration: 0.15, repeat: Infinity, repeatType: "reverse", delay: Math.random() * 0.1 } : {}
                          }
                        >
                          {/* Red Tip */}
                          <div className="w-full h-2 sm:h-3 bg-[#8B0000] rounded-t-sm opacity-90"></div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Front Body */}
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-[#D2B48C] via-[#F5DEB3] to-[#C4B59D] rounded-b-[1.5rem] sm:rounded-b-[2rem] shadow-[inset_-10px_0_20px_rgba(139,90,43,0.1),_0_20px_40px_rgba(61,43,31,0.15)] overflow-hidden border-x border-deep-brown/10">
                    {/* Bamboo Texture Lines */}
                    <div className="absolute inset-0 flex justify-evenly opacity-10">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-px h-full bg-deep-brown"></div>
                      ))}
                    </div>
                    {/* Golden Bands */}
                    <div className="absolute top-1/4 w-full h-1.5 bg-gradient-to-r from-[#B8860B] via-[#F5DEB3] to-[#B8860B] shadow-sm"></div>
                    <div className="absolute bottom-1/4 w-full h-1.5 bg-gradient-to-r from-[#B8860B] via-[#F5DEB3] to-[#B8860B] shadow-sm"></div>
                    
                    {/* Center Red Label */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-24 sm:w-12 sm:h-28 bg-[#8B0000] rounded-sm shadow-inner flex items-center justify-center border border-[#D4AF37]/40">
                      <span className="text-[#F5DEB3] font-clerical text-xl sm:text-2xl tracking-widest" style={{writingMode: 'vertical-rl'}}>灵签</span>
                    </div>
                  </div>

                  {/* Front Rim */}
                  <div className="absolute -top-3 sm:-top-4 left-0 w-full h-6 sm:h-8 border-b-4 border-[#8B5A2B] rounded-[50%] shadow-[0_4px_8px_rgba(0,0,0,0.1)]"></div>
                </motion.div>
                
                {/* Instruction Text */}
                <motion.div 
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="mt-12 text-deep-brown/60 font-clerical tracking-[0.3em] text-sm sm:text-base flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> 诚心默念，点击摇签
                </motion.div>
              </motion.div>
            ) : (
              <motion.div 
                key="drawn-stick"
                initial={{ opacity: 0, y: 100, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                className="relative flex flex-col items-center justify-center"
              >
                {/* Glowing Aura (softened for a cleaner look) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#fdfaf5]/5 rounded-full blur-[40px]"></div>
                
                {/* The Drawn Stick (matching the flat design from Image 1) */}
                <div className="relative w-14 h-[22rem] sm:w-16 sm:h-[26rem] bg-[#d2b48c] rounded-t-[4px] rounded-b-sm shadow-[0_10px_30px_rgba(0,0,0,0.1)] border border-deep-brown/20 flex flex-col items-center overflow-hidden">
                  <div className="w-full h-8 sm:h-10 bg-[#8B0000] rounded-t-md opacity-95"></div>
                  <div className="mt-8 sm:mt-12 w-8 sm:w-10 h-56 sm:h-64 border-[0.5px] border-deep-brown/40 flex items-center justify-center">
                    <span className="text-deep-brown font-clerical text-xl sm:text-2xl tracking-[0.2em]" style={{writingMode: 'vertical-rl'}}>
                      {drawnSign ? drawnSign.title_cn : ''}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-6 mt-auto relative z-20">
          <AnimatePresence mode="wait">
            {!stickDrawn ? (
              <motion.button 
                key="btn-shake"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShake}
                disabled={shaking}
                className="w-full max-w-[280px] py-4 rounded-2xl bg-gradient-to-r from-[#8B5A2B] to-[#5C4033] border border-[#D4AF37]/50 shadow-[0_10px_20px_rgba(139,90,43,0.2)] text-off-white font-clerical text-2xl tracking-[0.4em] relative overflow-hidden group"
              >
                <span className="relative z-10">诚心求签</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </motion.button>
            ) : (
              <motion.button 
                key="btn-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleViewResult}
                className="w-full max-w-[280px] py-4 rounded-2xl bg-white border border-deep-brown/20 text-deep-brown font-clerical text-2xl tracking-[0.4em] shadow-[0_4px_15px_rgba(0,0,0,0.05)] relative overflow-hidden group"
              >
                <span className="relative z-10 font-bold tracking-widest">揭 晓 签 文</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-deep-brown/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </motion.button>
            )}
          </AnimatePresence>

          <div className="flex gap-8 text-sm font-clerical text-deep-brown/60 tracking-[0.2em]">
            <button onClick={() => setShowHelp(true)} className="flex items-center gap-2 hover:text-deep-brown transition-colors">
              <HelpCircle className="w-4 h-4" /> 解签说明
            </button>
            <button onClick={() => setShowHistory(true)} className="flex items-center gap-2 hover:text-deep-brown transition-colors">
              <BookOpen className="w-4 h-4" /> 我的签文
            </button>
          </div>
        </div>

        {/* Help Modal */}
        <AnimatePresence>
          {showHelp && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-off-white rounded-[2rem] border border-deep-brown/10 shadow-[0_20px_40px_rgba(0,0,0,0.1)] w-full max-w-sm relative overflow-hidden flex flex-col"
              >
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>

                <div className="p-6 border-b border-deep-brown/5 flex justify-between items-center relative z-10">
                  <h3 className="font-clerical text-deep-brown text-2xl tracking-[0.2em]">解签说明</h3>
                  <button onClick={() => setShowHelp(false)} className="text-deep-brown/40 hover:text-deep-brown p-1">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="p-6 space-y-6 relative z-10 text-deep-brown/80 font-kai text-lg leading-relaxed">
                  <p>一、求签前请平心静气，心中默念所求之事。</p>
                  <p>二、点击"诚心求签"，心诚则灵，静待签出。</p>
                  <p>三、一事一签，不可儿戏。若得下签，亦是神明提点，需谨慎行事，多行善举。</p>
                  <p>四、签文仅供参考，命运掌握在自己手中，顺应自然，方得始终。</p>
                </div>
                
                <div className="p-6 pt-0 relative z-10">
                  <button 
                    onClick={() => setShowHelp(false)}
                    className="w-full bg-deep-brown text-off-white font-clerical text-xl py-4 rounded-xl tracking-[0.3em] hover:bg-deep-brown/90 transition-all shadow-md"
                  >
                    知晓
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* History Modal */}
        <AnimatePresence>
          {showHistory && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-off-white rounded-[2rem] border border-deep-brown/10 shadow-[0_20px_40px_rgba(0,0,0,0.1)] w-full max-w-sm relative overflow-hidden flex flex-col max-h-[80vh]"
              >
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>

                <div className="p-6 border-b border-deep-brown/5 flex justify-between items-center relative z-10">
                  <h3 className="font-clerical text-deep-brown text-2xl tracking-[0.2em]">历史记录</h3>
                  <button onClick={() => setShowHistory(false)} className="text-deep-brown/40 hover:text-deep-brown p-1">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="p-6 space-y-4 relative z-10 overflow-y-auto no-scrollbar flex-1">
                  {history.length === 0 ? (
                    <div className="text-center py-12 text-deep-brown/40 font-clerical tracking-[0.2em]">暂无记录</div>
                  ) : (
                    history.map((item) => (
                      <Link key={item.id} to={`/result/${item.signs.number}`} className="flex items-center justify-between p-4 rounded-xl border border-deep-brown/10 hover:bg-deep-brown/5 transition-colors bg-white/50">
                        <div>
                          <div className="font-clerical text-deep-brown text-lg tracking-[0.1em]">{item.signs.title}</div>
                          <div className="text-xs text-deep-brown/50 mt-1">{new Date(item.drawn_at).toLocaleDateString()}</div>
                        </div>
                        <div className={clsx(
                          "px-3 py-1 rounded-full text-xs font-clerical tracking-[0.1em] border",
                          item.signs.grade.includes('吉') ? "bg-red-50 text-red-700 border-red-200" :
                          item.signs.grade.includes('平') ? "bg-orange-50 text-orange-700 border-orange-200" :
                          "bg-gray-100 text-gray-700 border-gray-200"
                        )}>
                          {item.signs.grade}
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
