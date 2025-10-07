import dotenv from 'dotenv';
dotenv.config();

import path from 'path';
import express from 'express';
import app from './app';
import { connectDB, disconnectDB } from './config/db';

const port = parseInt(process.env.PORT || '4000', 10);
const host = process.env.HOST || '0.0.0.0';

async function start() {
  try {
    await connectDB();
    console.log('✅ Backend connected to MongoDB and ready');
  } catch (err) {
    console.error('Failed to start: cannot connect to DB. Exiting.');
    process.exit(1);
  }

  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  const server = app.listen(port, host, () => {
    console.log(`API listening on http://${host}:${port}`);
  });

  const shutdown = async (signal?: string) => {
    console.log(`Shutting down${signal ? ` (${signal})` : ''}...`);
    server.close(async () => {
      await disconnectDB();
      console.log('Shutdown complete');
      process.exit(0);
    });
    setTimeout(() => {
      console.error('Forcing shutdown');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
    shutdown('unhandledRejection');
  });
}

start().catch(err => {
  console.error('Unhandled start error', err);
  process.exit(1);
});
