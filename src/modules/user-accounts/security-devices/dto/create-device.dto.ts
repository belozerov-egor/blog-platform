export type CreateDeviceDto = {
  title: string;
  token: string;
  userId: string;
  deviceId: string;
  exp: Date;
  lastActiveDate: Date;
  ip: string;
};
