import { Router } from 'express';
import { supabase } from '../db';

const router = Router();

// GET /api/signs/:id - 获取签文详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('signs')
      .select('*')
      .eq('number', parseInt(id))
      .single();

    if (error || !data) {
      return res.status(404).json({ error: '签文不存在' });
    }
    res.json(data);
  } catch (err) {
    console.error('获取签文失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// GET /api/signs - 获取所有签文列表
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('signs')
      .select('number, title, title_cn, grade, fortune')
      .order('number');

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('获取签文列表失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

// POST /api/signs/:id/interpret - 解签
router.post('/:id/interpret', async (req, res) => {
  try {
    const { id } = req.params;
    const { question } = req.body;
    
    if (!question?.trim()) {
      return res.status(400).json({ error: '请提供您所求之事' });
    }

    const { data: sign, error } = await supabase
      .from('signs')
      .select('*')
      .eq('number', parseInt(id))
      .single();

    if (error || !sign) {
      return res.status(404).json({ error: '签文不存在' });
    }

    // 离线解签逻辑
    let responseText = `针对您所问的“**${question}**”，本签（${sign.title_cn} ${sign.grade}）的启示如下：\n\n`;
    
    if (sign.grade.includes('上') || sign.grade.includes('大吉')) {
      responseText += `此乃吉兆。签文言明“${sign.fortune}”，在“${question}”上，预示着顺遂与好运。建议您保持积极的心态，把握良机，顺势而为。\n\n`;
    } else if (sign.grade.includes('中') || sign.grade.includes('平')) {
      responseText += `运势平稳。关于“${question}”，目前并非强求之时。签诗云：${sign.poem_line1}，${sign.poem_line2}。这暗示着凡事需顺其自然，莫要急躁，积蓄力量等待时机。\n\n`;
    } else {
      responseText += `此签警示。对于“${question}”，可能面临一些挑战与考验。切记“${sign.fortune}”。建议您近期行事需格外谨慎，多加反思，切忌盲目冲动，退一步海阔天空。\n\n`;
    }

    responseText += `**签文原解**：\n${sign.interpretation}\n\n`;
    responseText += `*注：心诚则灵，命运终掌握在自己手中。以上解析仅供参考。*`;

    res.json({ interpretation: responseText });
  } catch (err) {
    console.error('解签失败:', err);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
