import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { CreateCommentInputDto } from '../api/input-dto/create-comment.input-dto';

@Schema({ _id: false })
export class Commentator {
  @Prop({ type: String, required: true })
  userLogin: string;
  @Prop({ type: String, required: true })
  userId: string;
}

export const CommentatorSchema = SchemaFactory.createForClass(Commentator);

@Schema({ timestamps: true })
export class Comment {
  _id: Types.ObjectId;
  @Prop({ type: CommentatorSchema, required: true })
  commentatorInfo: Commentator;
  @Prop({ type: String, required: true })
  content: string;
  @Prop({ type: String, required: true })
  postId: string;
  createdAt: Date;
  @Prop({ type: Date, default: null })
  deletedAt: Date | null;

  get id(): string {
    return this._id.toString();
  }

  static createInstance(dto: CreateCommentDto): CommentDocument {
    const comment = new this();
    comment.content = dto.content;
    comment.commentatorInfo = {
      userId: dto.commentatorInfo.userId,
      userLogin: dto.commentatorInfo.userLogin,
    };
    comment.postId = dto.postId;

    return comment as CommentDocument;
  }
  makeDeleted() {
    if (this.deletedAt !== null) {
      throw new Error('Entity already deleted');
    }
    this.deletedAt = new Date();
  }
  update(dto: CreateCommentInputDto) {
    this.content = dto.content;
  }
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

CommentSchema.loadClass(Comment);

export type CommentDocument = HydratedDocument<Comment>;

export type CommentModelType = Model<CommentDocument> & typeof Comment;
