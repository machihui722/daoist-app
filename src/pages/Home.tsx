import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, User, ScrollText, Flower2, Sparkles, Calendar, Hourglass, X, Info, Settings, HelpCircle, Shield, BellRing, Languages, ChevronRight, LogOut, BadgeCheck, Wind, Cloud, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'settings' | 'about' | null>(null);
  const [settingsView, setSettingsView] = useState<'main' | 'language'>('main');
  const [darkMode, setDarkMode] = useState(true); // Default to dark for this aesthetic

  const renderModal = () => {
    if (!activeModal) return null;

    return (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="bg-off-white/95 rounded-[3rem] border border-deep-brown/10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-10 w-full max-w-md relative overflow-hidden"
        >
          {/* Subtle Gilded Pattern Background */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
          
          <div className="flex justify-between items-center mb-10 relative z-10">
            <div className="w-10"></div>
            <h3 className="font-clerical text-deep-brown text-3xl tracking-[0.3em] flex-1 text-center">
              {activeModal === 'settings' ? '系统设置' : '关于灵睿'}
            </h3>
            <button 
              onClick={() => setActiveModal(null)}
              className="text-deep-brown/40 hover:text-deep-brown p-2 rounded-full hover:bg-deep-brown/5 transition-all"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          <div className="space-y-8 relative z-10">
            {activeModal === 'settings' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-6 border border-deep-brown/10 rounded-3xl bg-white/60 shadow-sm">
                  <div className="flex items-center gap-4">
                    <Shield className="w-6 h-6 text-deep-brown/40" />
                    <span className="text-deep-brown/80 font-clerical tracking-[0.1em] text-xl">深色模式</span>
                  </div>
                  <div className="w-12 h-6 rounded-full bg-deep-brown/10 relative">
                    <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                  </div>
                </div>
                <button className="w-full flex items-center justify-between p-6 border border-deep-brown/10 rounded-3xl bg-white/60 hover:bg-white transition-all shadow-sm group">
                  <div className="flex items-center gap-4">
                    <Languages className="w-6 h-6 text-deep-brown/40 group-hover:text-deep-brown transition-colors" />
                    <span className="text-deep-brown/80 font-clerical tracking-[0.1em] text-xl">语言选择</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-deep-brown/30" />
                </button>
              </div>
            ) : (
              <div className="text-center space-y-6">
                <div className="flex justify-center mb-4">
                  <div className="w-24 h-24 rounded-full border border-deep-brown/10 flex items-center justify-center bg-white/60 shadow-sm">
                    <Sparkles className="w-12 h-12 text-deep-brown/60" />
                  </div>
                </div>
                <p className="text-deep-brown/80 font-clerical text-lg leading-relaxed tracking-[0.1em]">
                  灵睿阁秉持「道法自然」之旨，融汇东方美学与现代科技，为您开启一段神圣空灵的寻道之旅。
                </p>
                <div className="pt-6 border-t border-deep-brown/10 flex justify-center gap-8 text-sm text-deep-brown/40 font-clerical tracking-[0.2em]">
                  <span>用户协议</span>
                  <span>隐私政策</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col items-center w-full pb-32 relative">
      <div className="flex-1 flex flex-col items-center w-full relative z-10">
        
        {/* Top Navigation Bar */}
        <header className="flex w-full items-center bg-transparent p-8 justify-between relative z-50">
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="flex size-14 shrink-0 items-center justify-center cursor-pointer group bg-white/60 backdrop-blur-md rounded-full border border-deep-brown/10 shadow-sm hover:border-deep-brown/30 transition-all"
          >
            <Menu className="text-deep-brown/60 w-6 h-6 group-hover:text-deep-brown" />
          </button>
          <div className="flex items-center gap-4">
            <div className="seal-stamp px-4 py-1 text-xl border-deep-brown/40 text-deep-brown/80">灵睿阁</div>
          </div>
          <Link to="/profile" className="flex items-center justify-center rounded-full h-14 w-14 bg-white/60 backdrop-blur-md border border-deep-brown/10 shadow-sm hover:border-deep-brown/30 transition-all group">
            <User className="w-6 h-6 text-deep-brown/60 group-hover:text-deep-brown" />
          </Link>
        </header>

        {/* Side Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <div className="fixed inset-0 z-[100] flex">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setIsMenuOpen(false)}
              ></motion.div>
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 200 }}
                className="relative w-64 sm:w-80 max-w-[85%] bg-off-white h-full shadow-[20px_0_50px_rgba(0,0,0,0.1)] flex flex-col border-r border-deep-brown/10"
              >
                <div className="p-6 sm:p-12 border-b border-deep-brown/10 flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-deep-brown/5 flex items-center justify-center border border-deep-brown/10 shadow-sm">
                      <Sparkles className="text-deep-brown/60 w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                    <h2 className="font-clerical text-deep-brown tracking-[0.3em] text-xl sm:text-2xl">灵睿阁</h2>
                  </div>
                  <button onClick={() => setIsMenuOpen(false)} className="text-deep-brown/40 hover:text-deep-brown transition-colors">
                    <X className="w-6 h-6 sm:w-8 sm:h-8" />
                  </button>
                </div>

                <div className="flex flex-col py-8 sm:py-12 px-4 sm:px-8 gap-4 sm:gap-6 flex-1 relative z-10 overflow-y-auto no-scrollbar">
                  {[
                    { to: '/profile', icon: User, label: '个人中心' },
                    { to: '/almanac', icon: Calendar, label: '老黄历' },
                    { to: '/meditation', icon: Hourglass, label: '静心冥想' },
                  ].map((item) => (
                    <Link 
                      key={item.to}
                      to={item.to} 
                      onClick={() => setIsMenuOpen(false)} 
                      className="flex items-center gap-4 sm:gap-6 px-4 sm:px-8 py-4 sm:py-6 rounded-[1.5rem] sm:rounded-[2rem] hover:bg-deep-brown/5 text-deep-brown/80 hover:text-deep-brown transition-all tracking-[0.2em] font-clerical text-lg sm:text-2xl group border border-transparent hover:border-deep-brown/10"
                    >
                      <item.icon className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/40 group-hover:text-deep-brown transition-colors" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  
                  <div className="h-px bg-gradient-to-r from-transparent via-deep-brown/10 to-transparent my-4 sm:my-8"></div>
                  
                  <button 
                    onClick={() => { setIsMenuOpen(false); setActiveModal('settings'); }}
                    className="flex items-center gap-4 sm:gap-6 px-4 sm:px-8 py-4 sm:py-6 rounded-[1.5rem] sm:rounded-[2rem] hover:bg-deep-brown/5 text-deep-brown/80 hover:text-deep-brown transition-all tracking-[0.2em] font-clerical text-lg sm:text-2xl group w-full text-left border border-transparent hover:border-deep-brown/10"
                  >
                    <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/40 group-hover:text-deep-brown transition-colors" />
                    <span>系统设置</span>
                  </button>
                  <button 
                    onClick={() => { setIsMenuOpen(false); setActiveModal('about'); }}
                    className="flex items-center gap-4 sm:gap-6 px-4 sm:px-8 py-4 sm:py-6 rounded-[1.5rem] sm:rounded-[2rem] hover:bg-deep-brown/5 text-deep-brown/80 hover:text-deep-brown transition-all tracking-[0.2em] font-clerical text-lg sm:text-2xl group w-full text-left border border-transparent hover:border-deep-brown/10"
                  >
                    <Info className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/40 group-hover:text-deep-brown transition-colors" />
                    <span>关于我们</span>
                  </button>
                </div>

                <div className="p-6 sm:p-12 border-t border-deep-brown/10 text-center">
                  <p className="text-[9px] sm:text-[10px] text-deep-brown/30 tracking-[0.4em] font-clerical uppercase">道法自然 · 灵睿阁 v2.0</p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Visual Area */}
        <div className="relative w-full flex flex-col items-center pt-4 sm:pt-8 px-6 flex-1 justify-center">
          
          {/* Zen Enso & Lotus Pattern */}
          <div className="relative w-full flex items-center justify-center mb-8 sm:mb-12">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2 }}
              className="absolute w-64 h-64 sm:w-80 sm:h-80 bg-deep-brown/5 rounded-full blur-[40px] sm:blur-[60px] animate-pulse"
            ></motion.div>
            
            <motion.div
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="relative z-10 w-56 h-56 sm:w-72 sm:h-72"
            >
              {/* Enso Circle */}
              <svg viewBox="0 0 100 100" className="w-full h-full stroke-deep-brown/30 fill-none drop-shadow-sm" strokeWidth="1.5" strokeLinecap="round">
                <motion.path 
                  d="M 50, 5 A 45, 45 0 1, 1 49.9, 5" 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 3, ease: "easeInOut" }}
                />
              </svg>
              
              {/* Inner Lotus Pattern */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.5, delay: 1 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <svg viewBox="0 0 100 100" className="w-28 h-28 sm:w-36 sm:h-36 fill-deep-brown/60 drop-shadow-md">
                  <path d="M50 85 C50 85 30 60 30 35 C30 15 50 5 50 5 C50 5 70 15 70 35 C70 60 50 85 50 85 Z" opacity="0.9"/>
                  <path d="M50 85 C50 85 15 70 15 45 C15 25 35 20 50 40 C65 20 85 25 85 45 C85 70 50 85 50 85 Z" opacity="0.7"/>
                  <path d="M50 85 C50 85 0 70 0 55 C0 40 20 35 35 55 C50 75 65 55 80 35 C100 35 100 40 100 55 C100 70 50 85 50 85 Z" opacity="0.5"/>
                </svg>
              </motion.div>
            </motion.div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-[16rem] sm:max-w-xs space-y-6 sm:space-y-8 flex flex-col items-center">
            <div className="text-center space-y-3 sm:space-y-4 mb-2 sm:mb-4">
              <h1 className="text-4xl sm:text-5xl font-clerical text-deep-brown tracking-[0.25em] sm:tracking-[0.3em] drop-shadow-sm">道法自然</h1>
              <p className="text-deep-brown/60 font-clerical tracking-[0.15em] sm:tracking-[0.2em] text-xs sm:text-sm uppercase">万物静观皆自得 · 诚心起卦</p>
            </div>

            <Link 
              to="/draw" 
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#8B5A2B] to-[#5C4033] px-8 py-4 sm:px-12 sm:py-6 text-off-white font-clerical text-2xl sm:text-3xl shadow-[0_10px_20px_rgba(139,90,43,0.3)] hover:scale-105 transition-all active:scale-95 border border-[#D4AF37] tracking-[0.2em] text-center"
            >
              <span className="relative z-10">诚心起卦</span>
              {/* Metallic Shimmer */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              {/* Golden Light Flow Effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]"></div>
            </Link>

            <div className="flex gap-3 sm:gap-4 w-full">
              <Link to="/dream" className="flex-1 py-3 sm:py-4 rounded-xl border border-deep-brown/10 bg-white/60 backdrop-blur-md text-deep-brown/80 font-clerical tracking-[0.2em] hover:bg-white transition-all text-base sm:text-lg shadow-sm text-center">解梦</Link>
              <Link to="/blessing" className="flex-1 py-3 sm:py-4 rounded-xl border border-deep-brown/10 bg-white/60 backdrop-blur-md text-deep-brown/80 font-clerical tracking-[0.2em] hover:bg-white transition-all text-base sm:text-lg shadow-sm text-center">祈福</Link>
            </div>
          </div>
        </div>

        {/* Render Modals */}
        <AnimatePresence>
          {renderModal()}
        </AnimatePresence>
        
      </div>
    </div>
  );
}
