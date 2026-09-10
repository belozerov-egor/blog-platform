import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { DeviceViewModelDto } from '../../api/vies-dto/device-view-model.dto';
import { DevicesQueryRepository } from '../../infrastructure/query/devices.query-repository';

export class GetAllDevicesQuery extends Query<DeviceViewModelDto[]> {
  constructor(public readonly userId: string) {
    super();
  }
}

@QueryHandler(GetAllDevicesQuery)
export class GetAllDevicesQueryHandler implements IQueryHandler<GetAllDevicesQuery> {
  constructor(
    private readonly devicesQueryRepository: DevicesQueryRepository,
  ) {}
  async execute({ userId }: GetAllDevicesQuery): Promise<DeviceViewModelDto[]> {
    return this.devicesQueryRepository.findAll(userId);
  }
}
