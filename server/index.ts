import express from 'express';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

import signsRouter from './routes/signs';
import drawRouter from './routes/draw';
import blessingRouter from './routes/blessing';
import wishRouter from './routes/wish';
import meditationRouter from './routes/meditation';
import dreamRouter from './routes/dream';
import userRouter from './routes/user';
import notificationRouter from './routes/notification';

const app = express();
const PORT = process.env.SERVER_PORT || 3001;

app.use(express.json());

// API 路由
app.use('/api/signs', signsRouter);
app.use('/api/draw', drawRouter);
app.use('/api/blessing', blessingRouter);
app.use('/api/wishes', wishRouter);
app.use('/api/meditation', meditationRouter);
app.use('/api/dream', dreamRouter);
app.use('/api/user', userRouter);
app.use('/api/notifications', notificationRouter);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 后端服务已启动: http://localhost:${PORT}`);
    console.log(`📡 API 端点: http://localhost:${PORT}/api`);
  });
}

// 导出 app 实例供 Vercel Serverless Function 使用
export default app;
