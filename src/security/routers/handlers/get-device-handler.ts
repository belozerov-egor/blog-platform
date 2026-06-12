import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { devicesQueryRepository } from '../../../compossition-root';

export const getDevicesHandler = async (req: Request, res: Response) => {
  try {
    const devices = await devicesQueryRepository.findAllByUserId(
      req.refreshTokenPayload!.userId,
    );
    res.json(devices);
  } catch (e) {
    errorsHandler(e, res);
  }
};
