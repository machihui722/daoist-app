import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// GET /api/notifications - 获取通知列表
router.get('/', async (req, res) => {
  try {
    const { filter } = req.query; // all | unread | system

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', DEFAULT_USER)
      .order('created_at', { ascending: false });

    if (filter === 'unread') {
      query = query.eq('read', false);
    } else if (filter === 'system') {
      query = query.eq('type', 'system');
    }

    const { data, error } = await query.limit(50);
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('获取通知失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// PUT /api/notifications/read-all - 全部标记已读
router.put('/read-all', async (_req, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', DEFAULT_USER)
      .eq('read', false);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('标记已读失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// PUT /api/notifications/:id/read - 标记单条已读
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
      .eq('user_id', DEFAULT_USER);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('标记已读失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
