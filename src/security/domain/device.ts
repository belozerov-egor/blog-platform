export type Device = {
  title: string;
  lastActiveDate: string;
  userId: string;
  ip: string;
  exp: Date;
  iat: number;
  deviceId: string;
};

export type DeviceViewModel = Pick<
  Device,
  'ip' | 'title' | 'lastActiveDate' | 'deviceId'
>;
