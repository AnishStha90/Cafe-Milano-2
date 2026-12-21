import mongoose from 'mongoose';
import { env } from './env.js';

// Queries fail immediately (503 via requireDb) instead of buffering while disconnected.
mongoose.set('bufferCommands', false);

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}

// Keeps retrying in the background so the API can start (and serve 503s)
// while the database is unreachable, then recovers automatically.
export function connectWithRetry(delayMs = 5000) {
  connectDB().catch((err) => {
    console.error(`MongoDB connection failed: ${err.message}. Retrying in ${delayMs / 1000}s`);
    setTimeout(() => connectWithRetry(delayMs), delayMs);
  });
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));
}
