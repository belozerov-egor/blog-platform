import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetAllDevicesQuery } from '../application/queries/get-all-devices.query';
import { DeviceViewModelDto } from './vies-dto/device-view-model.dto';
import { DeleteOthersDevicesCommand } from '../application/usecases/delete-others-devices.usecase';
import { DeleteDeviceCommand } from '../application/usecases/delete-device.usecase';
import { RefreshTokenGuard } from '../../auth/guards/refresh/refresh-token.guard';
import { ExtractSessionFromRequest } from '../../auth/guards/decorators/param/extract-session-from-request.decorator';
import { RefreshTokenContextDto } from '../../auth/guards/dto/refresh-token-context.dto';

//все ручки авторизуются refresh токеном из куки, а не access токеном из заголовка
@UseGuards(RefreshTokenGuard)
@Controller('security/devices')
export class DevicesController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get()
  getAllDevices(
    @ExtractSessionFromRequest() session: RefreshTokenContextDto,
  ): Promise<DeviceViewModelDto[]> {
    return this.queryBus.execute(new GetAllDevicesQuery(session.userId));
  }
  @HttpCode(204)
  @Delete(':id')
  deleteDeviceById(
    @ExtractSessionFromRequest() session: RefreshTokenContextDto,
    @Param('id') id: string,
  ): Promise<void> {
    return this.commandBus.execute(new DeleteDeviceCommand(id, session.userId));
  }
  @HttpCode(204)
  @Delete()
  deleteOthersDevices(
    @ExtractSessionFromRequest() session: RefreshTokenContextDto,
  ): Promise<void> {
    return this.commandBus.execute(
      new DeleteOthersDevicesCommand(session.userId, session.deviceId),
    );
  }
}
