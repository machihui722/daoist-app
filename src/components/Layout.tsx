import { Outlet, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Home, Sparkles, BookOpen, Wind, User } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function BottomNav() {
  const location = useLocation();
  const path = location.pathname;

  const navItems = [
    { name: '主页', path: '/', icon: Home },
    { name: '加持', path: '/blessing', icon: Sparkles },
    { name: '祈福', path: '/wish', icon: BookOpen },
    { name: '冥想', path: '/meditation', icon: Wind },
    { name: '我的', path: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 w-full bg-white/80 backdrop-blur-xl border-t border-deep-brown/10 px-4 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {navItems.map((item) => {
          const isActive = path === item.path;
          const Icon = item.icon;
          return (
            <Link 
              key={item.path}
              to={item.path} 
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center py-2 transition-all duration-500",
                isActive ? "text-deep-brown" : "text-deep-brown/40 hover:text-deep-brown/60"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="nav-active-glow"
                  className="absolute inset-0 bg-deep-brown/5 rounded-full blur-md -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon className={cn("w-5 h-5 mb-1 transition-transform duration-500", isActive && "scale-110 text-gilded")} strokeWidth={1.5} />
              <p className={cn(
                "text-[9px] font-clerical tracking-[0.2em] uppercase transition-all duration-500",
                isActive ? "font-bold opacity-100" : "font-medium opacity-60"
              )}>
                {item.name}
              </p>
              {isActive && (
                <motion.div 
                  layoutId="nav-dot"
                  className="w-1 h-1 bg-dark-red rounded-full mt-1 shadow-[0_0_5px_rgba(139,0,0,0.5)]"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Layout() {
  const scriptures = [
    "道可道非常道", "名可名非常名", "无名天地之始", "有名万物之母",
    "故常无欲以观其妙", "常有欲以观其徼", "此两者同出而异名", "同谓之玄",
    "玄之又玄众妙之门", "上善若水", "水善利万物而不争", "处众人之所恶"
  ];

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col max-w-md mx-auto bg-gilded-gradient shadow-2xl overflow-hidden safe-top">
      {/* Rice Paper Texture */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.08] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
      
      {/* Traditional Cloud Patterns (Xiangyun) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-[0.03]">
        <svg className="absolute top-10 -left-10 w-64 h-64 text-deep-brown" viewBox="0 0 200 200" fill="currentColor">
          <path d="M100,40 C120,40 135,55 135,75 C135,78 134,81 133,84 C148,88 160,102 160,120 C160,142 142,160 120,160 C115,160 110,159 106,157 C98,168 85,175 70,175 C48,175 30,157 30,135 C30,128 32,122 35,116 C26,110 20,98 20,85 C20,65 36,49 56,49 C60,49 64,50 68,52 C75,44 87,40 100,40 Z" />
        </svg>
        <svg className="absolute top-1/3 -right-20 w-80 h-80 text-deep-brown" viewBox="0 0 200 200" fill="currentColor">
          <path d="M100,40 C120,40 135,55 135,75 C135,78 134,81 133,84 C148,88 160,102 160,120 C160,142 142,160 120,160 C115,160 110,159 106,157 C98,168 85,175 70,175 C48,175 30,157 30,135 C30,128 32,122 35,116 C26,110 20,98 20,85 C20,65 36,49 56,49 C60,49 64,50 68,52 C75,44 87,40 100,40 Z" />
        </svg>
        <svg className="absolute bottom-20 -left-20 w-72 h-72 text-deep-brown" viewBox="0 0 200 200" fill="currentColor">
          <path d="M100,40 C120,40 135,55 135,75 C135,78 134,81 133,84 C148,88 160,102 160,120 C160,142 142,160 120,160 C115,160 110,159 106,157 C98,168 85,175 70,175 C48,175 30,157 30,135 C30,128 32,122 35,116 C26,110 20,98 20,85 C20,65 36,49 56,49 C60,49 64,50 68,52 C75,44 87,40 100,40 Z" />
        </svg>
      </div>

      {/* Subtle Bagua & Circular Patterns */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center opacity-[0.02]">
        <div className="w-[150vw] h-[150vw] border-[1px] border-deep-brown rounded-full absolute"></div>
        <div className="w-[120vw] h-[120vw] border-[1px] border-deep-brown rounded-full absolute"></div>
        <div className="w-[90vw] h-[90vw] border-[1px] border-deep-brown rounded-full absolute"></div>
        {/* Center Bagua Placeholder */}
        <div className="w-64 h-64 border-[2px] border-deep-brown rounded-full absolute flex items-center justify-center">
          <div className="w-32 h-32 border border-deep-brown rounded-full"></div>
        </div>
      </div>

      {/* Floating Scriptures */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {scriptures.map((text, i) => (
          <motion.div
            key={i}
            initial={{ y: "110vh", opacity: 0 }}
            animate={{ 
              y: "-20vh", 
              opacity: [0, 0.1, 0.1, 0],
              x: [Math.random() * 20 - 10, Math.random() * 20 - 10]
            }}
            transition={{ 
              duration: 25 + Math.random() * 10, 
              repeat: Infinity, 
              delay: i * 2,
              ease: "linear"
            }}
            className="absolute text-deep-brown/20 font-seal text-lg tracking-[1em] whitespace-nowrap"
            style={{ 
              left: `${(i * 15) % 90}%`,
              writingMode: 'vertical-rl'
            }}
          >
            {text}
          </motion.div>
        ))}
      </div>
      
      <div className="relative z-10 flex flex-col flex-1 w-full h-full">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
