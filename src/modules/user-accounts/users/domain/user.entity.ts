import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { CreateUserDomainDto } from './dto/create-user-domain.dto';

export const loginConstraints = {
  minLength: 3,
  maxLength: 10,
};

@Schema({ timestamps: true })
export class User {
  _id: Types.ObjectId;
  @Prop({ type: String, required: true, ...loginConstraints, unique: true })
  login: string;
  @Prop({ type: String, required: true, unique: true })
  email: string;
  @Prop({ type: String, required: true })
  passwordHash: string;
  createdAt: Date;
  @Prop({ type: Date, default: null })
  deletedAt: Date | null;
  @Prop({ type: Boolean, default: false })
  isConfirmed: boolean;
  @Prop({ type: String, default: null })
  confirmationCode: string | null;
  @Prop({ type: String, default: null })
  recoveryCode: string | null;
  get id(): string {
    return this._id.toString();
  }
  makeDeleted() {
    if (this.deletedAt !== null) {
      throw new Error('Entity already deleted');
    }
    this.deletedAt = new Date();
  }
  static createInstance(
    dto: CreateUserDomainDto,
    isAdmin?: boolean,
    confirmationCode?: string,
  ): UserDocument {
    const user = new this();
    user.login = dto.login;
    user.email = dto.email;
    user.passwordHash = dto.passwordHash;
    user.isConfirmed = !!isAdmin;
    user.confirmationCode = confirmationCode ? confirmationCode : null;
    return user as UserDocument;
  }
}
export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.loadClass(User);
export type UserDocument = HydratedDocument<User>;
export type UserModelType = Model<UserDocument> & typeof User;
