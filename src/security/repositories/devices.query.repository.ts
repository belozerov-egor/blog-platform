import { WithId } from 'mongodb';
import { devicesCollection } from '../../db/mongo.db';
import { Device, DeviceViewModel } from '../domain/device';

export class DevicesQueryRepository {
  async findAllByUserId(userId: string): Promise<DeviceViewModel[]> {
    const devices = await devicesCollection.find({ userId }).toArray();
    return devices.map(mapToView);
  }
}

function mapToView(device: WithId<Device>): DeviceViewModel {
  return {
    ip: device.ip,
    title: device.title,
    lastActiveDate: device.lastActiveDate,
    deviceId: device.deviceId,
  };
}
