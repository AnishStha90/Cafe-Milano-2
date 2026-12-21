import { body, param } from 'express-validator';
import { BUSINESS_CATEGORIES } from '../models/BusinessEnquiry.js';
import { ENQUIRY_STATUSES } from '../models/ContactEnquiry.js';
import { GALLERY_CATEGORIES } from '../models/GalleryItem.js';

const email = () => body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail({ gmail_remove_dots: false }).isLength({ max: 160 });
const optionalText = (field, max) => body(field).optional({ values: 'falsy' }).isString().trim().isLength({ max }).withMessage(`Must be at most ${max} characters`);
const phone = () => body('phone').optional({ values: 'falsy' }).trim().matches(/^[+()\d\s-]{6,20}$/).withMessage('Enter a valid phone number');

export const idParam = [param('id').isMongoId().withMessage('Invalid id')];

export const loginRules = [
  email(),
  body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Password is required'),
];

export const enquiryRules = [
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Please tell us your name'),
  optionalText('businessName', 120),
  email(),
  phone(),
  body('category')
    .trim()
    .isIn([...BUSINESS_CATEGORIES, 'general'])
    .withMessage('Choose an enquiry type'),
  body('businessName')
    .if(body('category').isIn(BUSINESS_CATEGORIES))
    .trim()
    .notEmpty()
    .withMessage('Business name is required for business enquiries'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message should be 10 to 3000 characters'),
  optionalText('productInterest', 120),
  optionalText('subject', 150),
];

export const subscribeRules = [email(), optionalText('name', 100)];

export const launchRules = [
  email(),
  optionalText('name', 100),
  body('interests').optional().isArray({ max: 10 }).withMessage('Invalid interests'),
  body('interests.*').optional().isString().trim().isLength({ max: 60 }),
];

export const statusRules = [
  ...idParam,
  body('status').optional().isIn(ENQUIRY_STATUSES).withMessage('Invalid status'),
  optionalText('notes', 2000),
];

const productFields = (required) => [
  (required ? body('name') : body('name').optional()).trim().isLength({ min: 2, max: 120 }).withMessage('Name is required (2 to 120 characters)'),
  optionalText('brand', 80),
  optionalText('origin', 120),
  optionalText('coffeeType', 80),
  body('roastLevel').optional().isIn(['Light', 'Medium-Light', 'Medium', 'Medium-Dark', 'Dark', '']).withMessage('Invalid roast level'),
  body('tastingNotes').optional().isArray({ max: 12 }).withMessage('Tasting notes must be a list'),
  body('tastingNotes.*').optional().isString().trim().isLength({ max: 40 }),
  optionalText('packaging', 200),
  optionalText('tagline', 160),
  optionalText('description', 4000),
  optionalText('image', 500),
  body('accentColor').optional().matches(/^#([0-9a-fA-F]{3}){1,2}$/).withMessage('Use a hex colour like #E71917'),
  body('price').optional({ values: 'null' }).isFloat({ min: 0 }).withMessage('Price must be positive').toFloat(),
  optionalText('sku', 60),
  body(['inStock', 'isDemo', 'isFeatured', 'isPublished']).optional().isBoolean().toBoolean(),
  body('order').optional().isInt().toInt(),
];

export const productCreateRules = productFields(true);
export const productUpdateRules = [...idParam, ...productFields(false)];

const galleryFields = (required) => [
  (required ? body('title') : body('title').optional()).trim().isLength({ min: 2, max: 120 }).withMessage('Title is required'),
  (required ? body('alt') : body('alt').optional()).trim().isLength({ min: 3, max: 200 }).withMessage('Describe the image for screen readers'),
  (required ? body('image') : body('image').optional()).trim().isLength({ min: 1, max: 500 }).withMessage('Image is required'),
  (required ? body('category') : body('category').optional()).isIn(GALLERY_CATEGORIES).withMessage('Choose a category'),
  optionalText('caption', 400),
  body('layout').optional().isIn(['square', 'tall', 'wide']),
  body(['isDemo', 'isPublished']).optional().isBoolean().toBoolean(),
  body('order').optional().isInt().toInt(),
];

export const galleryCreateRules = galleryFields(true);
export const galleryUpdateRules = [...idParam, ...galleryFields(false)];

export const contentRules = [
  param('key').matches(/^[a-z0-9-]+$/).withMessage('Invalid content key'),
  body('data').isObject().withMessage('Content data must be an object'),
  optionalText('label', 120),
];

export const passwordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword').isString().isStrongPassword({ minLength: 10, minSymbols: 0 }).withMessage('Use at least 10 characters with upper and lower case letters and a number'),
];
