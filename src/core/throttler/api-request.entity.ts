import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';

/**
 * Лог запросов для ip-ограничения.
 * Лежит в базе намеренно: DELETE /testing/all-data чистит все коллекции,
 * поэтому счётчик лимита сбрасывается вместе с остальными данными.
 */
@Schema()
export class ApiRequest {
  //ключ, который формирует ThrottlerGuard: хэш от контроллера, ручки и ip
  @Prop({ type: String, required: true })
  key: string;

  @Prop({ type: Date, required: true })
  date: Date;
}

export const ApiRequestSchema = SchemaFactory.createForClass(ApiRequest);

ApiRequestSchema.index({ key: 1, date: 1 });

export type ApiRequestDocument = HydratedDocument<ApiRequest>;
export type ApiRequestModelType = Model<ApiRequestDocument>;
