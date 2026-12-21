import { Router } from 'express';
import { param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { imageUpload } from '../middleware/upload.js';
import * as products from '../controllers/productController.js';
import * as gallery from '../controllers/galleryController.js';
import * as enquiries from '../controllers/enquiryController.js';
import * as subscribers from '../controllers/subscriberController.js';
import * as content from '../controllers/contentController.js';
import * as dashboard from '../controllers/dashboardController.js';
import { uploadImage } from '../controllers/uploadController.js';
import {
  contentRules,
  galleryCreateRules,
  galleryUpdateRules,
  idParam,
  productCreateRules,
  productUpdateRules,
  statusRules,
} from '../utils/validators.js';

const router = Router();
router.use(protect, authorize('admin', 'editor'));

const enquiryType = param('type').isIn(['contact', 'business']).withMessage('Unknown enquiry type');
const listType = param('list').isIn(['newsletter', 'launch']).withMessage('Unknown list');
const adminOnly = authorize('admin');

router.get('/overview', dashboard.overview);
router.post('/uploads', imageUpload.single('image'), uploadImage);

router.get('/products', products.adminList);
router.post('/products', validate(productCreateRules), products.create);
router.patch('/products/:id', validate(productUpdateRules), products.update);
router.delete('/products/:id', adminOnly, validate(idParam), products.remove);

router.get('/gallery', gallery.adminList);
router.post('/gallery', validate(galleryCreateRules), gallery.create);
router.patch('/gallery/:id', validate(galleryUpdateRules), gallery.update);
router.delete('/gallery/:id', adminOnly, validate(idParam), gallery.remove);

router.get('/enquiries/:type', validate([enquiryType]), enquiries.adminList);
router.get('/enquiries/:type/export', validate([enquiryType]), enquiries.exportCsv);
router.patch('/enquiries/:type/:id', validate([enquiryType, ...statusRules]), enquiries.updateStatus);
router.delete('/enquiries/:type/:id', adminOnly, validate([enquiryType, ...idParam]), enquiries.remove);

router.get('/subscribers/:list', validate([listType]), subscribers.adminList);
router.get('/subscribers/:list/export', validate([listType]), subscribers.exportCsv);
router.patch('/subscribers/:list/:id', validate([listType, ...idParam]), subscribers.update);
router.delete('/subscribers/:list/:id', adminOnly, validate([listType, ...idParam]), subscribers.remove);

router.get('/content', content.adminList);
router.put('/content/:key', validate(contentRules), content.upsert);

export default router;
