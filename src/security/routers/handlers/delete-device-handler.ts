import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { securityService } from '../../../compossition-root';

export const deleteDeviceHandler = async (
  req: Request<{ deviceId: string }>,
  res: Response,
) => {
  try {
    await securityService.deleteDeviceByOwner(
      req.params.deviceId,
      req.refreshTokenPayload!.userId,
    );
    res.sendStatus(HttpStatus.NoContent);
  } catch (e) {
    errorsHandler(e, res);
  }
};
