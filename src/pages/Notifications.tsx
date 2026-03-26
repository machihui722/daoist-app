import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCircle2, X, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { notificationApi, type NotificationItem } from '../services/api';

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export default function Notifications() {
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'system'>('all');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);

  const loadNotifications = async () => {
    try {
      const data = await notificationApi.getAll(activeTab);
      setNotifications(data);
    } catch (err) { console.error('获取通知失败:', err); }
  };

  useEffect(() => { loadNotifications(); }, [activeTab]);

  const markAllAsRead = async () => {
    try {
      await notificationApi.readAll();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) { console.error('标记已读失败:', err); }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (!notification.read) {
      try {
        await notificationApi.markRead(notification.id);
        setNotifications(notifications.map(n => n.id === notification.id ? { ...n, read: true } : n));
      } catch (err) { console.error(err); }
    }
    setSelectedNotification(notification);
  };

  const getTimeLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}天前`;
    return d.toLocaleDateString();
  };

  return (
    <div className="flex-1 flex flex-col w-full pb-24 p-3 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-0"></div>
      <div className="absolute top-40 left-0 w-80 h-80 bg-deep-brown/5 rounded-full blur-[100px] -ml-40 pointer-events-none"></div>
      <div className="absolute bottom-20 right-0 w-80 h-80 bg-deep-brown/5 rounded-full blur-[100px] -mr-40 pointer-events-none"></div>

      <div className="flex-1 flex flex-col relative z-10 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between h-12 sm:h-14 w-full mb-6 sm:mb-10 relative z-10 px-2">
          <Link to="/profile" className="text-deep-brown/60 flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-full hover:bg-deep-brown/5 transition-all border border-deep-brown/20 bg-off-white/60 backdrop-blur-md shadow-sm">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-2xl sm:text-3xl tracking-[0.3em] text-center flex-1">消息中心</h2>
          <button onClick={markAllAsRead} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-off-white/60 border border-deep-brown/20 rounded-full shadow-sm hover:scale-110 transition-all backdrop-blur-md" title="全部已读">
            <CheckCircle2 className="text-deep-brown/60 w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <div className="absolute -bottom-2 sm:-bottom-3 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
        </div>

        <div className="flex gap-6 sm:gap-10 mb-8 sm:mb-12 relative z-10 px-2 sm:px-4 justify-center">
          {(['all', 'unread', 'system'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={cn("relative py-3 sm:py-4 text-sm sm:text-base font-clerical tracking-[0.3em] transition-all", activeTab === tab ? "text-deep-brown" : "text-deep-brown/50 hover:text-deep-brown/70")}>
              {tab === 'all' ? '全部' : tab === 'unread' ? '未读' : '系统'}
              {activeTab === tab && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-deep-brown rounded-full shadow-sm" />}
            </button>
          ))}
        </div>

        <div className="space-y-4 sm:space-y-8 relative z-10 px-2 sm:px-0">
          <AnimatePresence mode="popLayout">
            {notifications.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 sm:py-32 text-deep-brown/40 font-clerical tracking-[0.4em] text-base sm:text-lg">暂无消息</motion.div>
            ) : (
              notifications.map((notif, idx) => (
                <motion.div key={notif.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} onClick={() => handleNotificationClick(notif)} className={cn("p-5 sm:p-8 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer group backdrop-blur-md shadow-sm", notif.read ? "bg-off-white/40 border-deep-brown/10 opacity-60" : "bg-off-white/60 border-deep-brown/20 hover:bg-deep-brown/5 shadow-md")}>
                  <div className="flex gap-4 sm:gap-6">
                    <div className={cn("w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0 border transition-all group-hover:scale-110", notif.read ? "bg-deep-brown/5 border-deep-brown/10 text-deep-brown/30" : "bg-deep-brown/10 border-deep-brown/20 text-deep-brown shadow-sm")}>
                      {notif.type === 'system' ? <Bell className="w-5 h-5 sm:w-7 sm:h-7" /> : <MessageSquare className="w-5 h-5 sm:w-7 sm:h-7" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2 sm:mb-3">
                        <h4 className={cn("font-clerical tracking-[0.2em] text-lg sm:text-xl truncate", notif.read ? "text-deep-brown/60" : "text-deep-brown")}>{notif.title}</h4>
                        <span className="text-[9px] sm:text-[10px] text-deep-brown/40 font-clerical tracking-[0.2em] shrink-0 uppercase">{getTimeLabel(notif.created_at)}</span>
                      </div>
                      <p className={cn("text-sm sm:text-base line-clamp-2 leading-relaxed tracking-[0.05em] font-kai", notif.read ? "text-deep-brown/50" : "text-deep-brown/80")}>{notif.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {selectedNotification && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedNotification(null)} className="absolute inset-0 bg-off-white/80 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-md bg-off-white rounded-2xl sm:rounded-3xl border border-deep-brown/20 shadow-xl overflow-hidden">
                <div className="p-6 sm:p-10 relative z-10">
                  <div className="flex items-center justify-between mb-6 sm:mb-10">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-deep-brown/10 flex items-center justify-center text-deep-brown border border-deep-brown/20 shadow-inner">
                        {selectedNotification.type === 'system' ? <Bell className="w-6 h-6 sm:w-8 sm:h-8" /> : <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8" />}
                      </div>
                      <div>
                        <h3 className="font-clerical text-deep-brown text-xl sm:text-2xl tracking-[0.2em]">{selectedNotification.title}</h3>
                        <span className="text-[9px] sm:text-[10px] text-deep-brown/40 font-clerical tracking-[0.2em] uppercase">{getTimeLabel(selectedNotification.created_at)}</span>
                      </div>
                    </div>
                    <button onClick={() => setSelectedNotification(null)} className="p-2 sm:p-3 text-deep-brown/40 hover:text-deep-brown transition-colors hover:scale-110"><X className="w-6 h-6 sm:w-8 sm:h-8" /></button>
                  </div>
                  <div className="bg-off-white/60 p-6 sm:p-10 rounded-xl sm:rounded-3xl border border-deep-brown/10 mb-6 sm:mb-10 shadow-inner">
                    <p className="text-deep-brown/80 leading-relaxed font-kai tracking-[0.1em] text-base sm:text-xl">{selectedNotification.content}</p>
                  </div>
                  <button onClick={() => setSelectedNotification(null)} className="w-full py-3 sm:py-5 bg-deep-brown text-off-white rounded-full font-clerical text-xl sm:text-2xl tracking-[0.4em] shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all border border-deep-brown/20 font-bold">我知道了</button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
