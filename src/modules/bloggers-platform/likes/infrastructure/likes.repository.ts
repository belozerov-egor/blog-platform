import { Like, LikeDocument, type LikeModelType } from '../domain/like.entity';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class LikesRepository {
  constructor(@InjectModel(Like.name) private LikeModel: LikeModelType) {}

  async findByParentAndUser(
    parentId: string,
    userId: string,
  ): Promise<LikeDocument | null> {
    return this.LikeModel.findOne({ parentId, userId });
  }

  async save(like: LikeDocument): Promise<void> {
    await like.save();
  }
}
