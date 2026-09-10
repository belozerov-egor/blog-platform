import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DevicesRepository } from '../../infrastructure/devices.repository';

export class DeleteOthersDevicesCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly currentDeviceId: string,
  ) {
    super();
  }
}
@CommandHandler(DeleteOthersDevicesCommand)
export class DeleteOthersDevicesUseCase implements ICommandHandler<DeleteOthersDevicesCommand> {
  constructor(private readonly devicesRepository: DevicesRepository) {}

  async execute({
    userId,
    currentDeviceId,
  }: DeleteOthersDevicesCommand): Promise<void> {
    await this.devicesRepository.deleteAllOther(userId, currentDeviceId);
  }
}
