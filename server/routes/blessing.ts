import { Router } from 'express';
import { supabase } from '../db';

const router = Router();
const DEFAULT_USER = 'default-user';

// GET /api/blessing/checkins - 获取签到记录
router.get('/checkins', async (req, res) => {
  try {
    const { year, month } = req.query;
    let query = supabase
      .from('check_ins')
      .select('id, check_in_date, is_retro')
      .eq('user_id', DEFAULT_USER)
      .order('check_in_date', { ascending: false });

    // 可选按年月过滤
    if (year && month) {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = new Date(Number(year), Number(month), 0).toISOString().split('T')[0];
      query = query.gte('check_in_date', startDate).lte('check_in_date', endDate);
    }

    const { data, error } = await query;
    if (error) throw error;

    // 获取补签卡余量
    const { data: tokenData } = await supabase
      .from('retro_tokens')
      .select('tokens')
      .eq('user_id', DEFAULT_USER)
      .single();

    res.json({
      checkIns: data || [],
      retroTokens: tokenData?.tokens ?? 3,
    });
  } catch (err) {
    console.error('获取签到记录失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/blessing/checkin - 今日签到
router.post('/checkin', async (_req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data: existing } = await supabase
      .from('check_ins')
      .select('id')
      .eq('user_id', DEFAULT_USER)
      .eq('check_in_date', today)
      .single();

    if (existing) {
      return res.status(400).json({ error: '今日已签到' });
    }

    const { error } = await supabase
      .from('check_ins')
      .insert({ user_id: DEFAULT_USER, check_in_date: today, is_retro: false });

    if (error) throw error;
    res.json({ success: true, date: today });
  } catch (err) {
    console.error('签到失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/blessing/retro-checkin - 补签
router.post('/retro-checkin', async (req, res) => {
  try {
    const { date } = req.body;
    if (!date) {
      return res.status(400).json({ error: '缺少日期参数' });
    }

    // 检查补签卡余量
    const { data: tokenData } = await supabase
      .from('retro_tokens')
      .select('tokens')
      .eq('user_id', DEFAULT_USER)
      .single();

    if (!tokenData || tokenData.tokens <= 0) {
      return res.status(400).json({ error: '补签卡已用完' });
    }

    // 检查是否已签到
    const { data: existing } = await supabase
      .from('check_ins')
      .select('id')
      .eq('user_id', DEFAULT_USER)
      .eq('check_in_date', date)
      .single();

    if (existing) {
      return res.status(400).json({ error: '该日期已签到' });
    }

    // 执行补签
    const { error: insertError } = await supabase
      .from('check_ins')
      .insert({ user_id: DEFAULT_USER, check_in_date: date, is_retro: true });

    if (insertError) throw insertError;

    // 扣除补签卡
    const { error: updateError } = await supabase
      .from('retro_tokens')
      .update({ tokens: tokenData.tokens - 1 })
      .eq('user_id', DEFAULT_USER);

    if (updateError) throw updateError;

    res.json({ success: true, date, remainingTokens: tokenData.tokens - 1 });
  } catch (err) {
    console.error('补签失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
