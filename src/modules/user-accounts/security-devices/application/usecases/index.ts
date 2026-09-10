import { CreateDeviceUseCase } from './create-device.usecase';
import { DeleteDeviceUseCase } from './delete-device.usecase';
import { DeleteOthersDevicesUseCase } from './delete-others-devices.usecase';
import { UpdateDeviceUseCase } from './update-device.usecase';

export const DevicesUseCases = [
  CreateDeviceUseCase,
  DeleteOthersDevicesUseCase,
  DeleteDeviceUseCase,
  UpdateDeviceUseCase,
];
