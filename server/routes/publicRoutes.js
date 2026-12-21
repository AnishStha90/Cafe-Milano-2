import { Router } from 'express';
import * as products from '../controllers/productController.js';
import * as gallery from '../controllers/galleryController.js';
import * as enquiries from '../controllers/enquiryController.js';
import * as subscribers from '../controllers/subscriberController.js';
import * as content from '../controllers/contentController.js';
import { validate } from '../middleware/validate.js';
import { spamGuard } from '../middleware/spamGuard.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { enquiryRules, launchRules, subscribeRules } from '../utils/validators.js';

const router = Router();

router.get('/products', products.listPublished);
router.get('/products/:slug', products.getBySlug);
router.get('/gallery', gallery.listPublished);
router.get('/content', content.listPublic);

router.post('/enquiries', formLimiter, spamGuard, validate(enquiryRules), enquiries.submit);
router.post('/newsletter', formLimiter, spamGuard, validate(subscribeRules), subscribers.subscribeNewsletter);
router.post('/launch-notifications', formLimiter, spamGuard, validate(launchRules), subscribers.joinLaunchList);

export default router;
