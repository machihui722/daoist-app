import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Bell, BadgeCheck, Flower2, Bookmark, Timer, HeartHandshake, Brain, Shield, BellRing, Languages, ChevronRight, X, LogOut, User, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { userApi, type UserProfile, type UserStats } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Profile() {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSetting, setActiveSetting] = useState<string | null>(null);
  const [securitySubView, setSecuritySubView] = useState<'main' | 'password' | 'phone' | 'delete'>('main');
  const [avatar, setAvatar] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stats, setStats] = useState<UserStats>({ totalCheckIns: 0, totalMeditationDays: 0, totalDraws: 0 });

  useEffect(() => {
    userApi.getProfile().then((p) => {
      setProfile(p);
      setAvatar(p.avatar);
    }).catch(console.error);
    userApi.getStats().then(setStats).catch(console.error);
  }, []);

  // Security Form States
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [phoneForm, setPhoneForm] = useState({ phone: '', code: '' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePasswordChange = () => {
    if (!passwordForm.current || !passwordForm.new || !passwordForm.confirm) {
      showToast('请填写完整信息');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      showToast('两次输入的新密码不一致');
      return;
    }
    showToast('密码修改成功');
    setTimeout(() => setSecuritySubView('main'), 1500);
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  const handlePhoneBind = () => {
    if (!phoneForm.phone || !phoneForm.code) {
      showToast('请填写完整信息');
      return;
    }
    showToast('手机号绑定成功');
    setTimeout(() => setSecuritySubView('main'), 1500);
    setPhoneForm({ phone: '', code: '' });
  };

  const handleAccountDelete = () => {
    showToast('账号注销申请已提交');
    setTimeout(() => {
      setSecuritySubView('main');
      setActiveSetting(null);
    }, 1500);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderSettingModal = () => {
    if (!activeSetting) return null;

    const titleMap: Record<string, string> = {
      security: '账号安全',
      notifications: '通知设置',
      language: '语言设置'
    };

    return (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-md animate-in fade-in duration-500">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-off-white rounded-[2rem] sm:rounded-3xl border border-deep-brown/10 shadow-2xl p-6 sm:p-10 w-full max-w-md relative max-h-[90vh] overflow-y-auto no-scrollbar"
        >
          {/* Rice Paper Texture */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
          
          <div className="flex justify-between items-center mb-8 sm:mb-10 relative z-10">
            {activeSetting === 'security' && securitySubView !== 'main' ? (
              <button 
                onClick={() => setSecuritySubView('main')}
                className="text-deep-brown/70 hover:text-deep-brown p-2 rounded-full hover:bg-deep-brown/5 transition-all"
              >
                <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            ) : (
              <div className="w-9 sm:w-10"></div>
            )}
            <h3 className="font-clerical text-deep-brown text-xl sm:text-2xl tracking-[0.2em] flex-1 text-center">
              {activeSetting === 'security' && securitySubView === 'password' ? '修改密码' :
               activeSetting === 'security' && securitySubView === 'phone' ? '绑定手机号' :
               activeSetting === 'security' && securitySubView === 'delete' ? '注销账号' :
               titleMap[activeSetting]}
            </h3>
            <button 
              onClick={() => {
                setActiveSetting(null);
                setSecuritySubView('main');
              }}
              className="text-deep-brown/70 hover:text-deep-brown p-2 rounded-full hover:bg-deep-brown/5 transition-all"
            >
              <X className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
          </div>

          <div className="space-y-4 sm:space-y-6 relative z-10">
            {activeSetting === 'security' && securitySubView === 'main' && (
              <div className="space-y-3 sm:space-y-4">
                <button onClick={() => setSecuritySubView('password')} className="w-full flex items-center justify-between p-4 sm:p-6 border border-deep-brown/10 rounded-xl sm:rounded-2xl bg-off-white/60 hover:bg-deep-brown/5 transition-all shadow-sm group">
                  <span className="text-deep-brown font-clerical tracking-[0.1em] text-base sm:text-lg">修改密码</span>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-deep-brown/30 group-hover:text-deep-brown transition-colors" />
                </button>
                <button onClick={() => setSecuritySubView('phone')} className="w-full flex items-center justify-between p-4 sm:p-6 border border-deep-brown/10 rounded-xl sm:rounded-2xl bg-off-white/60 hover:bg-deep-brown/5 transition-all shadow-sm group">
                  <span className="text-deep-brown font-clerical tracking-[0.1em] text-base sm:text-lg">绑定手机号</span>
                  <span className="text-[10px] sm:text-xs text-deep-brown/50 tracking-[0.1em] font-clerical">已绑定</span>
                </button>
                <button onClick={() => setSecuritySubView('delete')} className="w-full flex items-center justify-between p-4 sm:p-6 border border-red-500/20 rounded-xl sm:rounded-2xl bg-red-500/5 hover:bg-red-500/10 transition-all shadow-sm group">
                  <span className="text-red-600 font-clerical tracking-[0.1em] text-base sm:text-lg">注销账号</span>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-red-500/50 group-hover:text-red-600 transition-colors" />
                </button>
              </div>
            )}

            {activeSetting === 'security' && securitySubView === 'password' && (
              <div className="flex flex-col gap-4 sm:gap-6">
                <input 
                  type="password" 
                  placeholder="当前密码" 
                  value={passwordForm.current}
                  onChange={(e) => setPasswordForm({...passwordForm, current: e.target.value})}
                  className="w-full bg-off-white/60 border border-deep-brown/20 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-sm sm:text-base focus:outline-none focus:border-deep-brown/40 transition-all font-clerical tracking-[0.1em] shadow-inner text-deep-brown placeholder:text-deep-brown/30" 
                />
                <input 
                  type="password" 
                  placeholder="新密码" 
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})}
                  className="w-full bg-off-white/60 border border-deep-brown/20 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-sm sm:text-base focus:outline-none focus:border-deep-brown/40 transition-all font-clerical tracking-[0.1em] shadow-inner text-deep-brown placeholder:text-deep-brown/30" 
                />
                <input 
                  type="password" 
                  placeholder="确认新密码" 
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})}
                  className="w-full bg-off-white/60 border border-deep-brown/20 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-sm sm:text-base focus:outline-none focus:border-deep-brown/40 transition-all font-clerical tracking-[0.1em] shadow-inner text-deep-brown placeholder:text-deep-brown/30" 
                />
                <button 
                  onClick={handlePasswordChange}
                  className="w-full bg-deep-brown text-off-white py-4 sm:py-5 rounded-full font-clerical text-xl sm:text-2xl tracking-[0.2em] sm:tracking-[0.3em] mt-2 sm:mt-4 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                >
                  确认修改
                </button>
              </div>
            )}

            {activeSetting === 'security' && securitySubView === 'phone' && (
              <div className="flex flex-col gap-4 sm:gap-6">
                <div className="flex gap-2 sm:gap-4">
                  <input 
                    type="text" 
                    placeholder="手机号码" 
                    value={phoneForm.phone}
                    onChange={(e) => setPhoneForm({...phoneForm, phone: e.target.value})}
                    className="flex-1 bg-off-white/60 border border-deep-brown/20 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-sm sm:text-base focus:outline-none focus:border-deep-brown/40 transition-all font-clerical tracking-[0.1em] shadow-inner text-deep-brown placeholder:text-deep-brown/30" 
                  />
                  <button 
                    onClick={() => showToast('验证码已发送')}
                    className="bg-deep-brown/5 text-deep-brown px-4 sm:px-6 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-clerical tracking-[0.1em] sm:tracking-[0.2em] whitespace-nowrap hover:bg-deep-brown/10 transition-all border border-deep-brown/10"
                  >
                    获取验证码
                  </button>
                </div>
                <input 
                  type="text" 
                  placeholder="验证码" 
                  value={phoneForm.code}
                  onChange={(e) => setPhoneForm({...phoneForm, code: e.target.value})}
                  className="w-full bg-off-white/60 border border-deep-brown/20 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-sm sm:text-base focus:outline-none focus:border-deep-brown/40 transition-all font-clerical tracking-[0.1em] shadow-inner text-deep-brown placeholder:text-deep-brown/30" 
                />
                <button 
                  onClick={handlePhoneBind}
                  className="w-full bg-deep-brown text-off-white py-4 sm:py-5 rounded-full font-clerical text-xl sm:text-2xl tracking-[0.2em] sm:tracking-[0.3em] mt-2 sm:mt-4 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                >
                  确认绑定
                </button>
              </div>
            )}

            {activeSetting === 'security' && securitySubView === 'delete' && (
              <div className="flex flex-col gap-6 sm:gap-8 items-center text-center py-4 sm:py-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mb-2 shadow-inner">
                  <Shield className="w-10 h-10 sm:w-12 sm:h-12 text-red-600" />
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h4 className="font-clerical text-deep-brown text-xl sm:text-2xl tracking-[0.2em]">确定要注销账号吗？</h4>
                  <p className="text-xs sm:text-sm text-deep-brown/60 tracking-[0.1em] leading-relaxed">
                    注销后，您的所有数据（包括加持记录、冥想日志、收藏等）将被永久删除，且无法恢复。
                  </p>
                </div>
                <div className="w-full space-y-3 sm:space-y-4">
                  <button 
                    onClick={handleAccountDelete}
                    className="w-full bg-red-600 text-white py-4 sm:py-5 rounded-full font-clerical text-xl sm:text-2xl tracking-[0.2em] sm:tracking-[0.3em] hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                  >
                    确认注销
                  </button>
                  <button onClick={() => setSecuritySubView('main')} className="w-full bg-transparent text-deep-brown/50 py-3 sm:py-4 rounded-full font-clerical text-lg sm:text-xl tracking-[0.2em] hover:bg-deep-brown/5 transition-all">
                    取消
                  </button>
                </div>
              </div>
            )}

            {activeSetting === 'notifications' && (
              <div className="space-y-3 sm:space-y-4">
                {[
                  { label: '每日提醒', active: true },
                  { label: '节日祈福', active: true },
                  { label: '系统通知', active: false }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 sm:p-6 border border-deep-brown/10 rounded-xl sm:rounded-2xl bg-off-white/60 shadow-sm">
                    <span className="text-deep-brown font-clerical tracking-[0.1em] text-base sm:text-lg">{item.label}</span>
                    <div className={cn(
                      "w-10 sm:w-12 h-5 sm:h-6 rounded-full relative cursor-pointer transition-all",
                      item.active ? "bg-deep-brown" : "bg-deep-brown/20"
                    )}>
                      <div className={cn(
                        "absolute top-0.5 sm:top-1 w-4 h-4 bg-off-white rounded-full transition-all",
                        item.active ? "right-1" : "left-1"
                      )}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSetting === 'language' && (
              <div className="space-y-3 sm:space-y-4">
                {[
                  { label: '简体中文', active: true },
                  { label: '繁體中文', active: false },
                  { label: 'English', active: false }
                ].map((item, idx) => (
                  <div 
                    key={idx}
                    className={cn(
                      "flex items-center justify-between p-4 sm:p-6 border rounded-xl sm:rounded-2xl transition-all cursor-pointer shadow-sm",
                      item.active ? "bg-deep-brown/5 border-deep-brown" : "bg-off-white/60 border-deep-brown/10 hover:border-deep-brown/30"
                    )}
                  >
                    <span className={cn("font-clerical tracking-[0.1em] text-base sm:text-lg", item.active ? "text-deep-brown" : "text-deep-brown/60")}>{item.label}</span>
                    {item.active && <BadgeCheck className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown" />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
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
        <div className="flex items-center justify-between h-12 sm:h-14 w-full mb-8 sm:mb-10 relative z-[60] px-2">
          <Link to="/" className="text-deep-brown/60 flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-full hover:bg-deep-brown/5 transition-all cursor-pointer border border-deep-brown/10 bg-off-white/40 backdrop-blur-md shadow-sm">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </Link>
          <h2 className="font-clerical text-deep-brown text-2xl sm:text-3xl tracking-[0.2em] text-center flex-1">个人中心</h2>
          <div className="flex w-10 sm:w-12 items-center justify-end relative">
            <Link 
              to="/notifications"
              className="flex cursor-pointer items-center justify-center rounded-full h-10 w-10 sm:h-12 sm:w-12 bg-off-white/40 border border-deep-brown/10 text-deep-brown/60 hover:scale-110 transition-all relative shadow-sm backdrop-blur-md"
            >
              <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full border-2 border-off-white animate-pulse"></span>
            </Link>
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-px bg-gradient-to-r from-transparent via-deep-brown/20 to-transparent"></div>
        </div>

        {/* Profile Section */}
        <div className="relative z-10 flex-1">
          <section className="flex p-6 sm:p-10 flex-col items-center relative mb-8 sm:mb-12 rounded-[2rem] sm:rounded-[2.5rem] border border-deep-brown/10 bg-off-white/60 backdrop-blur-md shadow-lg overflow-hidden group">
            {/* Subtle background glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-deep-brown/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            
            <div className="relative cursor-pointer group/avatar" onClick={() => fileInputRef.current?.click()}>
              <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
              <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-full border-4 border-deep-brown/20 p-1 sm:p-1.5 bg-off-white/40 shadow-xl overflow-hidden relative z-10 group-hover/avatar:scale-105 transition-all duration-700">
                <img 
                  src={avatar} 
                  alt="Avatar" 
                  className="w-full h-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-off-white/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-deep-brown text-[10px] sm:text-xs tracking-[0.2em] font-clerical">更换头像</span>
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 bg-deep-brown text-off-white p-2 sm:p-3 rounded-full border-2 sm:border-4 border-off-white/50 shadow-lg z-20 hover:scale-110 transition-transform">
                <BadgeCheck className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
            </div>
            
            <div className="mt-6 sm:mt-8 flex flex-col items-center text-center relative z-10">
              <p className="font-clerical text-deep-brown text-2xl sm:text-4xl tracking-[0.2em]">{profile?.name || '加载中...'}</p>
              <div className="flex items-center justify-center gap-2 sm:gap-3 mt-3 sm:mt-4 text-deep-brown/70 px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border border-deep-brown/20 bg-deep-brown/5 backdrop-blur-sm">
                <Flower2 className="w-4 h-4 sm:w-5 sm:h-5" />
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] font-clerical">{profile?.title || ''}</p>
              </div>
              <p className="text-deep-brown/40 text-[9px] sm:text-[10px] mt-4 sm:mt-6 tracking-[0.1em] sm:tracking-[0.2em] font-clerical uppercase">仙号: {profile?.code || ''}</p>
            </div>
          </section>

          {/* Stats Row */}
          <section className="grid grid-cols-3 gap-3 sm:gap-6 mb-8 sm:mb-12">
            {[
              { label: '累计加持', value: String(stats.totalCheckIns), icon: <HeartHandshake className="w-5 h-5 sm:w-6 sm:h-6" /> },
              { label: '修行天数', value: String(stats.totalMeditationDays), icon: <Timer className="w-5 h-5 sm:w-6 sm:h-6" /> },
              { label: '已存灵符', value: String(stats.totalDraws), icon: <Bookmark className="w-5 h-5 sm:w-6 sm:h-6" /> }
            ].map((stat, idx) => (
              <div key={idx} className="bg-off-white/60 p-4 sm:p-6 rounded-[1.5rem] sm:rounded-3xl border border-deep-brown/10 shadow-sm flex flex-col items-center backdrop-blur-md group hover:bg-deep-brown/5 transition-all">
                <div className="text-deep-brown/40 mb-2 sm:mb-4 group-hover:text-deep-brown transition-colors group-hover:scale-110 duration-500">{stat.icon}</div>
                <span className="text-xl sm:text-3xl font-clerical text-deep-brown mb-1">{stat.value}</span>
                <span className="text-[9px] sm:text-[10px] text-deep-brown/50 font-clerical tracking-[0.1em] sm:tracking-[0.2em] uppercase">{stat.label}</span>
              </div>
            ))}
          </section>

          {/* Main Grid: Collections & Services */}
          <section className="mb-8 sm:mb-12">
            <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-10">
              <div className="h-8 sm:h-10 w-1 sm:w-1.5 bg-deep-brown/40 rounded-full"></div>
              <h3 className="font-clerical text-deep-brown text-xl sm:text-3xl tracking-[0.15em] sm:tracking-[0.2em]">修行足迹</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              <Link to="/meditation" className="bg-off-white/60 p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-deep-brown/10 shadow-md flex flex-col items-center text-center backdrop-blur-md group hover:scale-[1.02] transition-all">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-deep-brown/5 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-deep-brown/10 transition-colors text-deep-brown/60 shadow-inner">
                  <Bookmark className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <span className="text-deep-brown font-clerical tracking-[0.1em] sm:tracking-[0.2em] text-lg sm:text-xl mb-1 sm:mb-2">我的收藏</span>
                <span className="text-[9px] sm:text-[10px] text-deep-brown/50 font-clerical tracking-[0.1em] sm:tracking-[0.2em] uppercase">已保存的卜卦结果</span>
              </Link>
              <Link to="/meditation" className="bg-off-white/60 p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-deep-brown/10 shadow-md flex flex-col items-center text-center backdrop-blur-md group hover:scale-[1.02] transition-all">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-deep-brown/5 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-deep-brown/10 transition-colors text-deep-brown/60 shadow-inner">
                  <Timer className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <span className="text-deep-brown font-clerical tracking-[0.1em] sm:tracking-[0.2em] text-lg sm:text-xl mb-1 sm:mb-2">修行日志</span>
                <span className="text-[9px] sm:text-[10px] text-deep-brown/50 font-clerical tracking-[0.1em] sm:tracking-[0.2em] uppercase">查看修行记录</span>
              </Link>
            </div>
          </section>

          {/* Settings List */}
          <section className="mb-8 sm:mb-10">
            <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-10">
              <div className="h-8 sm:h-10 w-1 sm:w-1.5 bg-deep-brown/40 rounded-full"></div>
              <h3 className="font-clerical text-deep-brown text-xl sm:text-3xl tracking-[0.15em] sm:tracking-[0.2em]">设置</h3>
            </div>
            <div className="bg-off-white/60 rounded-[1.5rem] sm:rounded-[2rem] border border-deep-brown/10 shadow-md overflow-hidden backdrop-blur-md">
              {[
                { id: 'security', label: '账号安全', icon: <Shield className="w-5 h-5 sm:w-6 sm:h-6" /> },
                { id: 'notifications', label: '通知设置', icon: <BellRing className="w-5 h-5 sm:w-6 sm:h-6" /> },
                { id: 'language', label: '语言设置', icon: <Languages className="w-5 h-5 sm:w-6 sm:h-6" />, extra: '简体中文' }
              ].map((item, idx) => (
                <button 
                  key={item.id}
                  onClick={() => setActiveSetting(item.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-5 sm:p-8 hover:bg-deep-brown/5 transition-all group",
                    idx !== 2 && "border-b border-deep-brown/10"
                  )}
                >
                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="text-deep-brown/50 group-hover:text-deep-brown transition-colors group-hover:scale-110 duration-500">{item.icon}</div>
                    <span className="font-clerical tracking-[0.1em] sm:tracking-[0.2em] text-lg sm:text-xl text-deep-brown">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-4">
                    {item.extra && <span className="text-[9px] sm:text-[10px] text-deep-brown/40 tracking-[0.2em] sm:tracking-[0.3em] font-clerical uppercase">{item.extra}</span>}
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-deep-brown/30 group-hover:text-deep-brown/60 transition-colors" />
                  </div>
                </button>
              ))}
              <button className="w-full flex items-center justify-between p-5 sm:p-8 bg-red-500/5 hover:bg-red-500/10 transition-all text-red-600 border-t border-deep-brown/10 group">
                <div className="flex items-center gap-4 sm:gap-6">
                  <LogOut className="w-5 h-5 sm:w-6 sm:h-6 opacity-60 group-hover:opacity-100 transition-opacity" />
                  <span className="font-clerical tracking-[0.1em] sm:tracking-[0.2em] text-lg sm:text-xl">退出登录</span>
                </div>
              </button>
            </div>
          </section>
          
          <div className="flex justify-center mt-12 sm:mt-16 opacity-40 pb-8 sm:pb-12">
            <p className="text-[9px] sm:text-[10px] tracking-[0.3em] sm:tracking-[0.4em] text-deep-brown uppercase font-clerical">灵睿阁 · 禅意修行</p>
          </div>

        </div>
        
        {/* Render Modals */}
        <AnimatePresence>
          {activeSetting && renderSettingModal()}
        </AnimatePresence>
        
        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 20, x: '-50%' }}
              className="fixed bottom-20 sm:bottom-24 left-1/2 z-[130]"
            >
              <div className="bg-deep-brown text-off-white px-6 sm:px-10 py-3 sm:py-4 rounded-full shadow-2xl border border-off-white/20 flex items-center gap-3 sm:gap-4 backdrop-blur-md">
                <BadgeCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-sm sm:text-base font-clerical tracking-[0.1em] sm:tracking-[0.2em] whitespace-nowrap">{toastMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </div>
  );
}
