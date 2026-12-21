import { env } from './config/env.js';
import { connectWithRetry, disconnectDB } from './config/db.js';
import app from './app.js';

async function start() {
  connectWithRetry();
  const server = app.listen(env.port, () => console.log(`Cafe Milano API listening on http://localhost:${env.port}`));

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
