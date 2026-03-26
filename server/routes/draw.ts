import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// POST /api/draw - 随机抽签
router.post('/', async (_req, res) => {
  try {
    // 获取签文总数
    const { count, error: countError } = await supabase
      .from('signs')
      .select('*', { count: 'exact', head: true });

    if (countError || !count) {
      return res.status(500).json({ error: '获取签文数量失败' });
    }

    // 随机选一个签号
    const randomNumber = Math.floor(Math.random() * count) + 1;

    // 获取签文详情
    const { data: sign, error: signError } = await supabase
      .from('signs')
      .select('*')
      .eq('number', randomNumber)
      .single();

    if (signError || !sign) {
      return res.status(500).json({ error: '获取签文失败' });
    }

    // 保存抽签记录
    const { error: insertError } = await supabase
      .from('draw_history')
      .insert({ user_id: DEFAULT_USER, sign_id: sign.id });

    if (insertError) {
      console.error('保存抽签记录失败:', insertError);
    }

    res.json(sign);
  } catch (err) {
    console.error('抽签失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// GET /api/draw/history - 获取抽签历史
router.get('/history', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('draw_history')
      .select(`
        id,
        drawn_at,
        signs:sign_id (number, title, title_cn, grade, fortune)
      `)
      .eq('user_id', DEFAULT_USER)
      .order('drawn_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('获取抽签历史失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
