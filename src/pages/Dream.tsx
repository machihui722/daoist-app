import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sparkles, Loader2, Cloud, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { dreamApi } from '../services/api';

export default function Dream() {
  const [dreamText, setDreamText] = useState('');
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInterpret = async () => {
    if (!dreamText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setInterpretation(null);

    try {
      const result = await dreamApi.interpret(dreamText);
      setInterpretation(result.interpretation);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '解梦过程中遇到了一些阻碍，请稍后再试。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full pb-24 p-3 relative overflow-hidden">
      {/* Rice Paper Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-0"></div>
      
      {/* Ink Wash Background Elements */}
      <div className="absolute top-20 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-deep-brown/5 rounded-full blur-[80px] sm:blur-[120px] -mr-32 sm:-mr-48 pointer-events-none"></div>
      <div className="absolute bottom-40 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-deep-brown/5 rounded-full blur-[80px] sm:blur-[120px] -ml-32 sm:-ml-48 pointer-events-none"></div>

      <div className="flex-1 flex flex-col relative z-10 overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between h-12 sm:h-14 w-full mb-6 sm:mb-8 relative z-[60] px-2">
          <Link to="/" className="text-deep-brown/60 flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-full hover:bg-deep-brown/5 transition-all cursor-pointer border border-deep-brown/10 bg-off-white/40 backdrop-blur-md shadow-sm">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-2xl sm:text-3xl tracking-[0.2em] text-center flex-1">周公解梦</h2>
          <div className="w-10 sm:w-12"></div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
        </div>

        <div className="px-4 sm:px-8 flex-1 flex flex-col relative z-10">
          
          <div className="mb-6 sm:mb-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-deep-brown/5 border border-deep-brown/10 mb-4 shadow-sm">
              <Moon className="w-8 h-8 sm:w-10 sm:h-10 text-deep-brown/60" />
            </div>
            <p className="text-deep-brown/60 font-clerical text-sm sm:text-base tracking-[0.2em] leading-relaxed">
              梦如幻影，亦是心声。<br/>
              请详细描述您的梦境，让灵睿为您解析。
            </p>
          </div>

          <div className="bg-off-white/60 backdrop-blur-md rounded-[2rem] border border-deep-brown/10 p-6 sm:p-8 shadow-md mb-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-deep-brown/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            
            <textarea
              value={dreamText}
              onChange={(e) => setDreamText(e.target.value)}
              placeholder="例如：我梦见在云端飞翔，周围有许多白鹤..."
              className="w-full h-32 sm:h-40 bg-transparent border-none resize-none focus:outline-none text-deep-brown placeholder:text-deep-brown/30 font-clerical tracking-[0.1em] text-base sm:text-lg relative z-10"
            />
            
            <div className="flex justify-end mt-4 relative z-10">
              <button
                onClick={handleInterpret}
                disabled={isLoading || !dreamText.trim()}
                className="bg-deep-brown text-off-white px-8 py-3 rounded-full font-clerical tracking-[0.2em] flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>解析中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>开始解梦</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/10 border border-red-500/20 text-red-600 p-4 rounded-2xl font-clerical tracking-[0.1em] text-center mb-6"
              >
                {error}
              </motion.div>
            )}

            {interpretation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-off-white/80 backdrop-blur-md rounded-[2rem] border border-deep-brown/10 p-6 sm:p-8 shadow-lg relative overflow-hidden"
              >
                {/* Decorative corners */}
                <div className="absolute top-4 left-4 w-8 h-8 border-t border-l border-deep-brown/20"></div>
                <div className="absolute top-4 right-4 w-8 h-8 border-t border-r border-deep-brown/20"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-b border-l border-deep-brown/20"></div>
                <div className="absolute bottom-4 right-4 w-8 h-8 border-b border-r border-deep-brown/20"></div>

                <div className="flex items-center justify-center gap-4 mb-6">
                  <Cloud className="w-5 h-5 text-deep-brown/40" />
                  <h3 className="font-clerical text-deep-brown text-xl sm:text-2xl tracking-[0.2em]">梦境解析</h3>
                  <Wind className="w-5 h-5 text-deep-brown/40" />
                </div>

                <div className="prose prose-sm sm:prose-base max-w-none prose-headings:font-clerical prose-headings:text-deep-brown prose-headings:font-normal prose-p:text-deep-brown/80 prose-p:leading-relaxed prose-strong:text-deep-brown prose-strong:font-bold font-clerical tracking-[0.1em]">
                  <ReactMarkdown>{interpretation}</ReactMarkdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
