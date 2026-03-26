import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// GET /api/meditation/logs - 获取冥想记录
router.get('/logs', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('meditation_logs')
      .select('*')
      .eq('user_id', DEFAULT_USER)
      .order('completed_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('获取冥想记录失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/meditation/logs - 新增冥想记录
router.post('/logs', async (req, res) => {
  try {
    const { duration } = req.body;
    if (!duration || typeof duration !== 'number') {
      return res.status(400).json({ error: '缺少时长参数' });
    }

    const { data, error } = await supabase
      .from('meditation_logs')
      .insert({ user_id: DEFAULT_USER, duration })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('保存冥想记录失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
