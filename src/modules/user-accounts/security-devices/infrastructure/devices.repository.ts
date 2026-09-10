import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  DeviceDocument,
  DeviceEntity,
  type DeviceModelType,
} from '../domain/device.entity';

@Injectable()
export class DevicesRepository {
  constructor(
    @InjectModel(DeviceEntity.name)
    private readonly deviceModel: DeviceModelType,
  ) {}

  async findDevice(id: string): Promise<DeviceDocument | null> {
    return this.deviceModel.findOne({ deviceId: id });
  }
  async save(device: DeviceDocument): Promise<void> {
    await device.save();
  }

  async delete(id: string, userId: string): Promise<void> {
    const device = await this.findDevice(id);
    if (!device) {
      throw new NotFoundException();
    }
    if (device.userId !== userId) {
      throw new ForbiddenException();
    }
    await this.deviceModel.deleteOne({ deviceId: id, userId });
  }
  async deleteAllOther(userId: string, currentDeviceId: string): Promise<void> {
    await this.deviceModel.deleteMany({
      userId,
      deviceId: { $ne: currentDeviceId },
    });
  }
}
