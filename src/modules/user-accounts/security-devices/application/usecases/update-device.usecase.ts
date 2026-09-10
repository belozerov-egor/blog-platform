import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DevicesRepository } from '../../infrastructure/devices.repository';
import { JwtService } from '@nestjs/jwt';
import { JwtMeta } from '../../../auth/application/auth.service';
import { UnauthorizedException } from '@nestjs/common';

export class UpdateDeviceCommand extends Command<void> {
  constructor(
    public readonly deviceId: string,
    public readonly token: string,
    public readonly userId: string,
  ) {
    super();
  }
}

@CommandHandler(UpdateDeviceCommand)
export class UpdateDeviceUseCase implements ICommandHandler<UpdateDeviceCommand> {
  constructor(
    private readonly devicesRepository: DevicesRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: UpdateDeviceCommand): Promise<void> {
    const { iat, exp } = this.jwtService.decode<JwtMeta>(command.token);
    const device = await this.devicesRepository.findDevice(command.deviceId);
    if (!device || device.userId !== command.userId) {
      throw new UnauthorizedException();
    }
    device.update({
      lastActiveDate: new Date(iat * 1000),
      exp: new Date(exp * 1000),
      token: command.token,
    });
    await this.devicesRepository.save(device);
  }
}
