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
import { rateLimitMiddleware } from '../../core/middlewares/rate-limit.middleware';

export const authRouter = Router({});

authRouter
  .post(
    '/login',
    rateLimitMiddleware,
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
    rateLimitMiddleware,
    userInputDtoValidation,
    inputValidationResultMiddleware,
    registerHandler,
  )
  .post(
    '/registration-confirmation',
    rateLimitMiddleware,
    codeInputValidation,
    inputValidationResultMiddleware,
    registrationConfirmationHandler,
  )
  .post(
    '/registration-email-resending',
    rateLimitMiddleware,
    emailInputValidation,
    inputValidationResultMiddleware,
    registrationEmailResendingHandler,
  )
  .post('/refresh-token', refreshTokenGuardMiddleware, refreshTokenHandler)
  .post('/logout', refreshTokenGuardMiddleware, logoutHandler);
