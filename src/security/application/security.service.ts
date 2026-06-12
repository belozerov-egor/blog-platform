import { WithId } from 'mongodb';
import { Device } from '../domain/device';
import { DevicesRepository } from '../repositories/devices.repository';
import { UnauthorizedError } from '../../core/errors/unauthorized.error';
import { ForbiddenError } from '../../core/errors/forbidden.error';
import { RepositoryNotFoundError } from '../../core/errors/repository-not-found.error';

export class SecurityService {
  constructor(private readonly devicesRepository: DevicesRepository) {}

  async createDevice(device: Device): Promise<void> {
    await this.devicesRepository.create(device);
  }

  async verifyDeviceVersion(
    deviceId: string,
    iat: number,
  ): Promise<WithId<Device>> {
    const device = await this.devicesRepository.findByDeviceId(deviceId);
    if (!device || device.iat !== iat) {
      throw new UnauthorizedError();
    }
    return device;
  }

  async updateDeviceActivity(
    deviceId: string,
    iat: number,
    exp: Date,
    lastActiveDate: string,
  ): Promise<void> {
    await this.devicesRepository.updateLastActivity(
      deviceId,
      iat,
      exp,
      lastActiveDate,
    );
  }

  async deleteDevice(deviceId: string): Promise<void> {
    await this.devicesRepository.deleteByDeviceId(deviceId);
  }

  async deleteDeviceByOwner(deviceId: string, userId: string): Promise<void> {
    const device = await this.devicesRepository.findByDeviceId(deviceId);
    if (!device) {
      throw new RepositoryNotFoundError('Device not found');
    }
    if (device.userId !== userId) {
      throw new ForbiddenError('Not your device');
    }
    await this.devicesRepository.deleteByDeviceId(deviceId);
  }

  async deleteAllOtherDevices(
    userId: string,
    currentDeviceId: string,
  ): Promise<void> {
    await this.devicesRepository.deleteAllOtherForUser(userId, currentDeviceId);
  }
}
