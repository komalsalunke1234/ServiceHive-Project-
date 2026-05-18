import { body } from 'express-validator';

export const registerValidator = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min length 6'),
  body('name').optional().isString()
];

export const loginValidator = [
  body('email').isEmail(),
  body('password').isString().notEmpty()
];
