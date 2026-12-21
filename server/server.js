import { env } from './config/env.js';
import { connectWithRetry, disconnectDB } from './config/db.js';
import app from './app.js';

async function start() {
  connectWithRetry();
  const server = app.listen(env.port, () => console.log(`Cafe Milano API listening on http://localhost:${env.port}`));
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${env.port} is already in use (another app is running on it). Set PORT in server/.env to a free port, e.g. PORT=5050, then restart the API and the client.`);
      process.exit(1);
    }
    throw err;
  });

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
