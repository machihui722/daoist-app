import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Share2, Download, ArrowLeft, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { signApi, type Sign } from '../services/api';

export default function Result() {
  const [isSaving, setIsSaving] = useState(false);
  const [sign, setSign] = useState<Sign | null>(null);
  const [loading, setLoading] = useState(true);

  const talismanRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  // 转换阿拉伯数字短写，例如 "二十八" -> "廿八"
  const getShortNumber = (title: string) => {
    let numStr = title.replace('第', '').replace('签', '');
    if (numStr.startsWith('二十') && numStr.length > 2) return numStr.replace('二十', '廿');
    if (numStr === '二十') return '廿';
    if (numStr.startsWith('三十') && numStr.length > 2) return numStr.replace('三十', '卅');
    if (numStr === '三十') return '卅';
    return numStr;
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    signApi.getById(parseInt(id))
      .then(setSign)
      .catch((err) => {
        console.error('获取签文失败:', err);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveTalisman = async () => {
    if (!talismanRef.current) return;
    setIsSaving(true);
    try {
      const canvas = await html2canvas(talismanRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#f4f1ea',
      });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = '灵睿阁_灵符.png';
      link.href = url;
      link.click();
    } catch (error) {
      console.error('Failed to save talisman:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-off-white/80 backdrop-blur-md">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-deep-brown animate-spin" />
          <span className="font-clerical text-deep-brown tracking-[0.3em]">签文加载中...</span>
        </div>
      </div>
    );
  }

  if (!sign) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-off-white/80 backdrop-blur-md">
        <div className="text-center">
          <p className="font-clerical text-deep-brown text-2xl tracking-[0.3em] mb-4">签文未找到</p>
          <button onClick={() => navigate('/draw')} className="bg-deep-brown text-off-white px-8 py-3 rounded-full font-clerical tracking-[0.2em]">
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col w-full pb-24 relative overflow-hidden bg-off-white items-center p-4 pt-12">
      {/* Back Button */}
      <button 
        onClick={() => navigate('/draw')}
        className="absolute top-4 left-4 sm:top-6 sm:left-6 w-10 h-10 flex items-center justify-center rounded-full bg-white/60 backdrop-blur-md border border-deep-brown/10 shadow-sm hover:bg-white transition-all z-50 text-deep-brown/80"
      >
        <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-sm flex flex-col items-center mt-2 shadow-[0_20px_50px_rgba(61,43,31,0.15)]"
      >
        {/* Scroll Top Roller */}
        <div className="w-[calc(100%+2rem)] h-6 sm:h-7 bg-gradient-to-b from-[#b58b5e] via-[#dca873] to-[#996e41] rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.2)] border border-[#6b4724]/30 z-20 relative shrink-0">
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-5 h-8 sm:h-9 bg-[#6b4724] rounded-full border border-black/20 shadow-inner"></div>
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-5 h-8 sm:h-9 bg-[#6b4724] rounded-full border border-black/20 shadow-inner"></div>
        </div>

        {/* Scroll Container */}
        <div className="w-full relative bg-[#fdfaf5] border-x border-[#c8aa83] overflow-hidden">
          {/* Talisman Content (Auto Height) */}
          <div 
            ref={talismanRef}
            className="w-full relative flex flex-col py-10 px-6 sm:px-8 bg-[#fdfaf5]"
          >
            {/* Inner Border (Thin Line) */}
            <div className="absolute inset-x-4 inset-y-4 border border-[#c8aa83]/40 pointer-events-none"></div>

            {/* Top Area: Number and Stamp */}
            <div className="flex justify-center items-center w-full relative z-10 mb-8 mt-2">
              {/* Short Number (No Circle) */}
              <div className="flex items-center justify-center bg-transparent shrink-0">
                <span className="text-deep-brown font-clerical text-lg sm:text-xl tracking-[0.2em]">{sign.title_cn}</span>
              </div>
              
              {/* Grade Stamp */}
              <div className="absolute right-0 w-16 h-16 sm:w-20 sm:h-20 border-[1.5px] border-[#942b1e]/60 rounded-full flex items-center justify-center -rotate-12 bg-white/40 backdrop-blur-sm">
                <span className="text-[#942b1e] font-clerical text-2xl sm:text-3xl font-bold tracking-widest ml-1">{sign.grade}</span>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="flex flex-col items-center mb-8 relative z-10 w-full">
              <h2 className="text-[2.2rem] sm:text-[2.8rem] font-clerical text-deep-brown tracking-[0.1em] mb-4 text-center">
                {sign.fortune}
              </h2>
              <div className="w-16 h-px bg-[#c8aa83]/50 mb-3"></div>
              <div className="text-deep-brown/80 font-clerical text-sm sm:text-base tracking-[0.2em]">{sign.subtitle}</div>
            </div>

            {/* Poem (Centered Layout) */}
            <div className="flex-1 flex flex-col items-center w-full relative z-10 my-4 space-y-3">
              <p className="text-base sm:text-lg font-kai text-deep-brown/90 tracking-[0.2em] text-center">{sign.poem_line1}</p>
              <p className="text-base sm:text-lg font-kai text-deep-brown/90 tracking-[0.2em] text-center">{sign.poem_line2}</p>
              <p className="text-base sm:text-lg font-kai text-deep-brown/90 tracking-[0.2em] text-center">{sign.poem_line3}</p>
              <p className="text-base sm:text-lg font-kai text-deep-brown/90 tracking-[0.2em] text-center">{sign.poem_line4}</p>
            </div>

            {/* Interpretation */}
            <div className="w-full mt-8 relative z-10 border-t border-[#c8aa83]/30 pt-6">
              <h3 className="text-deep-brown font-bold font-clerical text-base sm:text-lg tracking-[0.2em] mb-4 text-center">【解曰】</h3>
              <p className="text-deep-brown/70 font-kai text-[15px] sm:text-base leading-[2] text-justify tracking-[0.1em] px-2 min-h-24">
                {sign.interpretation}
              </p>
            </div>
          </div>
        </div>

        {/* Scroll Bottom Roller */}
        <div className="w-[calc(100%+2rem)] h-6 sm:h-7 bg-gradient-to-b from-[#b58b5e] via-[#dca873] to-[#996e41] rounded-full shadow-[0_-5px_15px_rgba(0,0,0,0.2)] border border-[#6b4724]/30 z-20 relative shrink-0">
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-5 h-8 sm:h-9 bg-[#6b4724] rounded-full border border-black/20 shadow-inner"></div>
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-5 h-8 sm:h-9 bg-[#6b4724] rounded-full border border-black/20 shadow-inner"></div>
        </div>

        {/* Actions (White background wrapping buttons) */}
        <div className="flex gap-4 mt-8 w-full shrink-0">
          <button 
            disabled
            className="flex-1 bg-white border border-deep-brown/20 text-deep-brown font-clerical py-3.5 sm:py-4 rounded-full flex items-center justify-center gap-2 shadow-[0_4px_10px_rgba(0,0,0,0.03)] opacity-60 text-sm sm:text-base tracking-widest"
          >
            <Share2 className="w-4 h-4" /> 分享
          </button>
          
          <button 
            onClick={handleSaveTalisman}
            disabled={isSaving}
            className="flex-1 bg-[#4a3626] border border-[#3d2b1f] text-off-white font-clerical py-3.5 sm:py-4 rounded-full flex items-center justify-center gap-2 hover:bg-[#3d2b1f] transition-colors disabled:opacity-50 text-sm sm:text-base shadow-[0_4px_10px_rgba(74,54,38,0.3)] tracking-widest"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} 
            {isSaving ? '保存中' : '保存灵符'}
          </button>
        </div>
      </motion.div>

    </div>
  );
}
