import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DeviceEntity, type DeviceModelType } from '../../domain/device.entity';
import { DeviceViewModelDto } from '../../api/vies-dto/device-view-model.dto';

@Injectable()
export class DevicesQueryRepository {
  constructor(
    @InjectModel(DeviceEntity.name)
    private readonly DeviceModel: DeviceModelType,
  ) {}
  async findAll(userId: string): Promise<DeviceViewModelDto[]> {
    const filter = { userId };
    const devices = await this.DeviceModel.find(filter);

    return devices.map((device) => DeviceViewModelDto.mapToViewModel(device));
  }
}
