import { HydratedDocument, Model, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LikeStatus } from './like-status.enum';

export enum LikeParentType {
  Post = 'Post',
  Comment = 'Comment',
}

@Schema({ timestamps: true })
export class Like {
  _id: Types.ObjectId;

  @Prop({ type: String, required: true })
  parentId: string;

  @Prop({ type: String, enum: LikeParentType, required: true })
  parentType: LikeParentType;

  @Prop({ type: String, required: true })
  userId: string;

  @Prop({ type: String, required: true })
  login: string;

  @Prop({ type: String, enum: LikeStatus, required: true })
  status: LikeStatus;

  @Prop({ type: Date, required: true })
  addedAt: Date;

  static createInstance(dto: {
    parentId: string;
    parentType: LikeParentType;
    userId: string;
    login: string;
    status: LikeStatus;
  }): LikeDocument {
    const like = new this();
    like.parentId = dto.parentId;
    like.parentType = dto.parentType;
    like.userId = dto.userId;
    like.login = dto.login;
    like.status = dto.status;
    like.addedAt = new Date();
    return like as LikeDocument;
  }

  // вся смена состояния — здесь, а не в сервисе через прямое присваивание полей
  updateStatus(status: LikeStatus) {
    if (this.status === status) return; // идемпотентность: addedAt не трогаем
    this.status = status;
    this.addedAt = new Date();
  }
}

export const LikeSchema = SchemaFactory.createForClass(Like);
LikeSchema.loadClass(Like);

LikeSchema.index({ parentId: 1, userId: 1 }, { unique: true });
LikeSchema.index({ parentId: 1, status: 1, addedAt: -1 });

export type LikeDocument = HydratedDocument<Like>;
export type LikeModelType = Model<LikeDocument> & typeof Like;
