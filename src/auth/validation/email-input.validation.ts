import { body } from 'express-validator';

export const emailInputValidation = body('email')
  .isString()
  .trim()
  .notEmpty()
  .isEmail()
  .withMessage('email should be a valid email');
