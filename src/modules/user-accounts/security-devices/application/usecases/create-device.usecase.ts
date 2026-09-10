import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateDeviceDto } from '../../dto/create-device.dto';
import { InjectModel } from '@nestjs/mongoose';
import { DeviceEntity, type DeviceModelType } from '../../domain/device.entity';
import { DevicesRepository } from '../../infrastructure/devices.repository';

export class CreateDeviceCommand extends Command<void> {
  constructor(public readonly dto: CreateDeviceDto) {
    super();
  }
}

@CommandHandler(CreateDeviceCommand)
export class CreateDeviceUseCase implements ICommandHandler<CreateDeviceCommand> {
  constructor(
    @InjectModel(DeviceEntity.name)
    private readonly deviceModel: DeviceModelType,
    private readonly devicesRepository: DevicesRepository,
  ) {}
  async execute({ dto }: CreateDeviceCommand): Promise<void> {
    const device = this.deviceModel.createInstance(dto);
    await this.devicesRepository.save(device);
  }
}
