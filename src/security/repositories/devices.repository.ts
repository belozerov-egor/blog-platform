import { WithId } from 'mongodb';
import { Device } from '../domain/device';
import { devicesCollection } from '../../db/mongo.db';
import { injectable } from 'inversify';

@injectable()
export class DevicesRepository {
  async create(device: Device): Promise<string> {
    const insertResult = await devicesCollection.insertOne(device);
    return insertResult.insertedId.toString();
  }

  async findByDeviceId(deviceId: string): Promise<WithId<Device> | null> {
    return devicesCollection.findOne({ deviceId });
  }

  async updateLastActivity(
    deviceId: string,
    iat: number,
    exp: Date,
    lastActiveDate: string,
  ): Promise<void> {
    await devicesCollection.updateOne(
      { deviceId },
      { $set: { iat, exp, lastActiveDate } },
    );
  }

  async deleteByDeviceId(deviceId: string): Promise<void> {
    await devicesCollection.deleteOne({ deviceId });
  }

  async deleteAllOtherForUser(
    userId: string,
    currentDeviceId: string,
  ): Promise<void> {
    await devicesCollection.deleteMany({
      userId,
      deviceId: { $ne: currentDeviceId },
    });
  }
}
