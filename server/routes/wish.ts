import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// GET /api/wishes - 获取祈福列表
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('获取祈福列表失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/wishes - 发布祈福
router.post('/', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ error: '祈福内容不能为空' });
    }

    const { data, error } = await supabase
      .from('wishes')
      .insert({ user_id: DEFAULT_USER, text: text.trim() })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('发布祈福失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/wishes/:id/like - 点赞
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;

    // 先获取当前点赞数
    const { data: wish, error: getError } = await supabase
      .from('wishes')
      .select('likes')
      .eq('id', id)
      .single();

    if (getError || !wish) {
      return res.status(404).json({ error: '祈福不存在' });
    }

    const { error } = await supabase
      .from('wishes')
      .update({ likes: (wish.likes || 0) + 1 })
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true, likes: (wish.likes || 0) + 1 });
  } catch (err) {
    console.error('点赞失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
