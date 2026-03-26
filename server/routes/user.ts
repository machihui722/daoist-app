import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// GET /api/user/profile - 获取用户信息
router.get('/profile', async (_req, res) => {
  try {
    // 返回模拟的用户信息（后续可接入 Supabase Auth）
    res.json({
      id: DEFAULT_USER,
      name: '宁静大师',
      title: '修法者',
      code: '20240815',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQIoCaVKG7NXaqFt_V69ILQBLHGRxRu2_GybDoKJZFZ5TsnqSFeexUYVj8jgF-iC30gpKYp88OwJ8RBw4cQVd-JUOicmFC4514t5s80mvDNg99m5gW8941hFcex0Z04jC4urZJ9KI2EVRiFi2GSiOTQJhlzgYFwX3bJ-27QVpCLQ61K_CaQHxowJ-SOGgX5UXPrEPPLzL4iGyxgUYRsVCZ-_u8qujUTmJ80cAxmEpQSfLSXuSrtgzpxa-qANizQlEevvvGQ4aB6g',
    });
  } catch (err) {
    console.error('获取用户信息失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// GET /api/user/stats - 获取统计数据
router.get('/stats', async (_req, res) => {
  try {
    // 累计加持天数
    const { count: checkInCount } = await supabase
      .from('check_ins')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', DEFAULT_USER);

    // 冥想总时长(分钟)
    const { data: meditationData } = await supabase
      .from('meditation_logs')
      .select('duration')
      .eq('user_id', DEFAULT_USER);

    const totalMeditationMinutes = (meditationData || []).reduce((sum, m) => sum + m.duration, 0);

    // 已存灵符（抽签次数）
    const { count: drawCount } = await supabase
      .from('draw_history')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', DEFAULT_USER);

    res.json({
      totalCheckIns: checkInCount || 0,
      totalMeditationDays: meditationData?.length || 0,
      totalDraws: drawCount || 0,
    });
  } catch (err) {
    console.error('获取统计数据失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
