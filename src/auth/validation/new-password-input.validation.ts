import { body } from 'express-validator';

const newPassword = body('newPassword')
  .isString()
  .withMessage('newPassword should be string')
  .isLength({ min: 6, max: 20 })
  .withMessage(
    'newPassword should be at least 6 characters long and no more than 20 characters',
  );

const recoveryCode = body('recoveryCode')
  .isString()
  .withMessage('recoveryCode should be string')
  .trim()
  .notEmpty()
  .withMessage('recoveryCode is required');

export const newPasswordInputValidation = [newPassword, recoveryCode];
