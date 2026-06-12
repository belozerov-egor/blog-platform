import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { securityService } from '../../../compossition-root';

export const deleteAllOtherDevicesHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { userId, deviceId } = req.refreshTokenPayload!;
    await securityService.deleteAllOtherDevices(userId, deviceId);
    res.sendStatus(HttpStatus.NoContent);
  } catch (e) {
    errorsHandler(e, res);
  }
};
