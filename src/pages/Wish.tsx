import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, PenLine, Heart, X } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { wishApi, type WishItem } from '../services/api';

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export default function Wish() {
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [showWishModal, setShowWishModal] = useState(false);
  const [newWishText, setNewWishText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  useEffect(() => { wishApi.getAll().then(setWishes).catch(console.error); }, []);

  const handleAddWish = async () => {
    if (!newWishText.trim()) return;
    try {
      const newWish = await wishApi.create(newWishText);
      setWishes([newWish, ...wishes]);
      setNewWishText('');
      setShowWishModal(false);
      showToast('祈福成功，愿心想事成');
    } catch (err: any) { showToast(err.message || '祈福失败'); }
  };

  const handleLikeWish = async (id: string) => {
    try {
      const result = await wishApi.like(id);
      setWishes(wishes.map(w => w.id === id ? { ...w, likes: result.likes } : w));
    } catch (err) { console.error('点赞失败:', err); }
  };

  return (
    <div className="flex-1 flex flex-col w-full pb-32 relative overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-off-white via-transparent to-off-white"></div>
      </div>

      <div className="flex-1 flex flex-col relative z-10 px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-24 w-full mb-4 sm:mb-6 relative z-50">
          <Link to="/" className="flex size-10 sm:size-14 shrink-0 items-center justify-center rounded-full bg-off-white/60 backdrop-blur-md border border-deep-brown/20 shadow-sm">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/60" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-2xl sm:text-4xl tracking-[0.3em] text-center flex-1">祈福</h2>
          <div className="w-10 sm:w-14 shrink-0"></div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
          <button onClick={() => setShowWishModal(true)} className="w-full max-w-sm mb-8 bg-gradient-to-r from-[#8B5A2B] to-[#5C4033] text-off-white py-4 rounded-2xl font-clerical text-xl tracking-[0.3em] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 border border-[#D4AF37]/50">
            <PenLine className="w-6 h-6" /> 写下祈福
          </button>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {wishes.map((wish, idx) => (
              <motion.div key={wish.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-off-white/80 backdrop-blur-md p-6 rounded-2xl border border-deep-brown/20 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-deep-brown/10"></div>
                <p className="font-clerical text-deep-brown text-lg leading-relaxed tracking-[0.1em] mb-4 pl-4">{wish.text}</p>
                <div className="flex items-center justify-between pl-4">
                  <span className="text-xs text-deep-brown/40 font-clerical tracking-[0.1em]">{format(new Date(wish.created_at), 'yyyy-MM-dd HH:mm')}</span>
                  <button onClick={() => handleLikeWish(wish.id)} className="flex items-center gap-1.5 text-deep-brown/60 hover:text-red-500 transition-colors">
                    <Heart className="w-4 h-4" /><span className="text-sm">{wish.likes}</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {showWishModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-off-white/80 backdrop-blur-xl">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-off-white/95 rounded-[2rem] border border-deep-brown/20 shadow-xl p-8 w-full max-w-md relative flex flex-col">
              <div className="flex justify-between items-center mb-6 relative z-10">
                <h3 className="font-clerical text-deep-brown text-2xl tracking-[0.2em]">祈福许愿</h3>
                <button onClick={() => setShowWishModal(false)} className="text-deep-brown/60 hover:text-deep-brown p-2"><X className="w-6 h-6" /></button>
              </div>
              <textarea value={newWishText} onChange={(e) => setNewWishText(e.target.value)} placeholder="写下您的祈福与愿望，心诚则灵..." className="w-full h-40 bg-deep-brown/5 border border-deep-brown/20 rounded-xl p-4 resize-none focus:outline-none focus:border-deep-brown/40 text-deep-brown placeholder:text-deep-brown/30 font-clerical tracking-[0.1em] text-lg relative z-10 mb-6" />
              <button onClick={handleAddWish} disabled={!newWishText.trim()} className="w-full bg-deep-brown text-off-white py-4 rounded-xl font-clerical text-xl tracking-[0.3em] shadow-md hover:bg-deep-brown/90 active:scale-95 transition-all disabled:opacity-50 relative z-10">祈福</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[130]">
            <div className="bg-deep-brown text-off-white px-10 py-4 rounded-full shadow-lg border border-deep-brown/30 backdrop-blur-md">
              <span className="text-lg tracking-[0.2em] font-clerical">{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
