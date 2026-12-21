import { Router } from 'express';
import mongoose from 'mongoose';
import publicRoutes from './publicRoutes.js';
import authRoutes from './authRoutes.js';
import adminRoutes from './adminRoutes.js';
import { requireDb } from '../middleware/requireDb.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, app: 'cafe-milano', status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
router.use(requireDb);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/', publicRoutes);

export default router;
