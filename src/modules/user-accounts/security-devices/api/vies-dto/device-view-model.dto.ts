import { DeviceDocument } from '../../domain/device.entity';

export class DeviceViewModelDto {
  ip: string;
  title: string;
  lastActiveDate: string;
  deviceId: string;
  static mapToViewModel(device: DeviceDocument): DeviceViewModelDto {
    const dto = new DeviceViewModelDto();
    dto.ip = device.ip;
    dto.title = device.title;
    dto.lastActiveDate = device.lastActiveDate.toISOString();
    dto.deviceId = device.deviceId;
    return dto;
  }
}
