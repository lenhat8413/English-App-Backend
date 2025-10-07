import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRoutes from './routes/auth';
import lessonsRoutes from './routes/lessons';
import vocabRoutes from './routes/vocab';
import protectedRoutes from './routes/protected';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json()); // must be before routes
app.use(morgan('dev'));

// health + debug
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.post('/api/debug-ping', (req, res) => res.json({ ok: true, body: req.body }));

// mount routers under /api
app.use('/api/auth', authRoutes);
app.use('/api/protected', protectedRoutes);
app.use('/api/lessons', lessonsRoutes);
app.use('/api/vocab', vocabRoutes);

// generic error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: { message: 'Internal Server Error' } });
});

export default app;
