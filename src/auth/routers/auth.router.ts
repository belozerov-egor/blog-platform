import { Router } from 'express';
import { loginInputValidation } from '../validation/login-input.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation';
import { loginHandler } from './handlers/login-handler';
import { jwtAuthGuardMiddleware } from '../../core/middlewares/jwt-auth.guard-middleware';
import { meHandlers } from './handlers/me-handler';
import { userInputDtoValidation } from '../../users/validation/user.input-dto.validation-middlewares';
import { registerHandler } from './handlers/registration-handler';
import { codeInputValidation } from '../validation/code-input.validation';
import { emailInputValidation } from '../validation/email-input.validation';
import { registrationEmailResendingHandler } from './handlers/registration-email-resending-handler';
import { registrationConfirmationHandler } from './handlers/registration-confirmation-handler';
import { refreshTokenHandler } from './handlers/refresh-token-handler';
import { logoutHandler } from './handlers/logout-hadnler';
import { refreshTokenGuardMiddleware } from '../../core/middlewares/refresh-token-guard.middleware';

export const authRouter = Router({});

authRouter
  .post(
    '/login',
    loginInputValidation,
    inputValidationResultMiddleware,
    loginHandler,
  )
  .get(
    '/me',
    jwtAuthGuardMiddleware,
    inputValidationResultMiddleware,
    meHandlers,
  )
  .post(
    '/registration',
    userInputDtoValidation,
    inputValidationResultMiddleware,
    registerHandler,
  )
  .post(
    '/registration-confirmation',
    codeInputValidation,
    inputValidationResultMiddleware,
    registrationConfirmationHandler,
  )
  .post(
    '/registration-email-resending',
    emailInputValidation,
    inputValidationResultMiddleware,
    registrationEmailResendingHandler,
  )
  .post('/refresh-token', refreshTokenGuardMiddleware, refreshTokenHandler)
  .post('/logout', refreshTokenGuardMiddleware, logoutHandler);
