import { body } from 'express-validator';

export const codeInputValidation = body('code')
  .isString()
  .trim()
  .notEmpty()
  .withMessage('code should be a string');
