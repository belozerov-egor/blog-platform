import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { CreateDeviceDto } from '../dto/create-device.dto';

@Schema({ timestamps: true })
export class DeviceEntity {
  _id: Types.ObjectId;
  @Prop({ type: String, require: true })
  userId: string;
  @Prop({ type: String, require: true })
  title: string;
  @Prop({ type: String, require: true })
  token: string;
  @Prop({ type: String, require: true })
  deviceId: string;
  @Prop({ type: Date, require: true })
  lastActiveDate: Date;
  @Prop({ type: Date, require: true })
  exp: Date;
  @Prop({ type: String, require: true })
  ip: string;

  static createInstance(dto: CreateDeviceDto) {
    const device = new this();
    device.userId = dto.userId;
    device.title = dto.title;
    device.token = dto.token;
    device.deviceId = dto.deviceId;
    device.lastActiveDate = dto.lastActiveDate;
    device.exp = dto.exp;
    device.ip = dto.ip;
    return device as DeviceDocument;
  }
  update(dto: { token: string; lastActiveDate: Date; exp: Date }) {
    this.token = dto.token;
    this.lastActiveDate = dto.lastActiveDate;
    this.exp = dto.exp;
  }
}

export const DeviceSchema = SchemaFactory.createForClass(DeviceEntity);

DeviceSchema.loadClass(DeviceEntity);
export type DeviceDocument = HydratedDocument<DeviceEntity>;
export type DeviceModelType = Model<DeviceDocument> & typeof DeviceEntity;
