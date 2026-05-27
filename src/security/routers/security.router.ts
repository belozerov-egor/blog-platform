import { Router } from 'express';
import { refreshTokenGuardMiddleware } from '../../core/middlewares/refresh-token-guard.middleware';
import { getDevicesHandler } from './handlers/get-device-handler';
import { deleteAllOtherDevicesHandler } from './handlers/delete-all-other-device-handler';
import { deleteDeviceHandler } from './handlers/delete-device-handler';

export const securityRouter = Router({});

securityRouter
  .get('/devices', refreshTokenGuardMiddleware, getDevicesHandler)
  .delete('/devices', refreshTokenGuardMiddleware, deleteAllOtherDevicesHandler)
  .delete(
    '/devices/:deviceId',
    refreshTokenGuardMiddleware,
    deleteDeviceHandler,
  );
