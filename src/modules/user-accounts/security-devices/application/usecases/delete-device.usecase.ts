import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DevicesRepository } from '../../infrastructure/devices.repository';

export class DeleteDeviceCommand extends Command<void> {
  constructor(
    public readonly deviceId: string,
    public readonly userId: string,
  ) {
    super();
  }
}

@CommandHandler(DeleteDeviceCommand)
export class DeleteDeviceUseCase implements ICommandHandler<DeleteDeviceCommand> {
  constructor(private readonly devicesRepository: DevicesRepository) {}

  async execute({ deviceId, userId }: DeleteDeviceCommand): Promise<void> {
    await this.devicesRepository.delete(deviceId, userId);
  }
}
