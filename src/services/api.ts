// 前端 API 服务层 - 统一封装所有后端 API 调用
const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error || '请求失败');
  }
  return res.json();
}

// ========================
// 签文
// ========================
export interface Sign {
  id: number;
  number: number;
  title: string;
  title_cn: string;
  grade: string;
  fortune: string;
  subtitle: string;
  poem_line1: string;
  poem_line2: string;
  poem_line3: string;
  poem_line4: string;
  interpretation: string;
}

export const signApi = {
  getById: (number: number) => request<Sign>(`/signs/${number}`),
  getAll: () => request<Pick<Sign, 'number' | 'title' | 'title_cn' | 'grade' | 'fortune'>[]>('/signs'),
  interpret: (id: number, question: string) => request<{ interpretation: string }>(`/signs/${id}/interpret`, { method: 'POST', body: JSON.stringify({ question }) }),
};

// ========================
// 抽签
// ========================
export interface DrawHistoryItem {
  id: string;
  drawn_at: string;
  signs: Pick<Sign, 'number' | 'title' | 'title_cn' | 'grade' | 'fortune'>;
}

export const drawApi = {
  draw: () => request<Sign>('/draw', { method: 'POST' }),
  getHistory: () => request<DrawHistoryItem[]>('/draw/history'),
};

// ========================
// 每日加持（签到）
// ========================
export interface CheckInData {
  checkIns: Array<{ id: string; check_in_date: string; is_retro: boolean }>;
  retroTokens: number;
}

export const blessingApi = {
  getCheckIns: (year?: number, month?: number) => {
    const params = year && month ? `?year=${year}&month=${month}` : '';
    return request<CheckInData>(`/blessing/checkins${params}`);
  },
  checkIn: () => request<{ success: boolean; date: string }>('/blessing/checkin', { method: 'POST' }),
  retroCheckIn: (date: string) =>
    request<{ success: boolean; date: string; remainingTokens: number }>('/blessing/retro-checkin', {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),
};

// ========================
// 祈福
// ========================
export interface WishItem {
  id: string;
  user_id: string;
  text: string;
  likes: number;
  created_at: string;
}

export const wishApi = {
  getAll: () => request<WishItem[]>('/wishes'),
  create: (text: string) => request<WishItem>('/wishes', { method: 'POST', body: JSON.stringify({ text }) }),
  like: (id: string) => request<{ success: boolean; likes: number }>(`/wishes/${id}/like`, { method: 'POST' }),
};

// ========================
// 冥想
// ========================
export interface MeditationLog {
  id: string;
  user_id: string;
  duration: number;
  completed_at: string;
}

export const meditationApi = {
  getLogs: () => request<MeditationLog[]>('/meditation/logs'),
  addLog: (duration: number) =>
    request<MeditationLog>('/meditation/logs', { method: 'POST', body: JSON.stringify({ duration }) }),
};

// ========================
// 解梦
// ========================
export const dreamApi = {
  interpret: (dreamText: string) =>
    request<{ interpretation: string }>('/dream/interpret', {
      method: 'POST',
      body: JSON.stringify({ dreamText }),
    }),
};

// ========================
// 用户
// ========================
export interface UserProfile {
  id: string;
  name: string;
  title: string;
  code: string;
  avatar: string;
}

export interface UserStats {
  totalCheckIns: number;
  totalMeditationDays: number;
  totalDraws: number;
}

export const userApi = {
  getProfile: () => request<UserProfile>('/user/profile'),
  getStats: () => request<UserStats>('/user/stats'),
};

// ========================
// 通知
// ========================
export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  content: string;
  read: boolean;
  type: string;
  created_at: string;
}

export const notificationApi = {
  getAll: (filter?: 'all' | 'unread' | 'system') => {
    const params = filter && filter !== 'all' ? `?filter=${filter}` : '';
    return request<NotificationItem[]>(`/notifications${params}`);
  },
  readAll: () => request<{ success: boolean }>('/notifications/read-all', { method: 'PUT' }),
  markRead: (id: string) => request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'PUT' }),
};
