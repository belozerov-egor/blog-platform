import { Injectable } from '@nestjs/common';
import { LikeStatus } from '../../domain/like-status.enum';
import { InjectModel } from '@nestjs/mongoose';
import { Like, type LikeModelType } from '../../domain/like.entity';

export type LikesInfo = {
  likesCount: number;
  dislikesCount: number;
  myStatus: LikeStatus;
};

export type NewestLike = {
  addedAt: Date;
  userId: string;
  login: string;
};

export type ExtendedLikesInfo = LikesInfo & { newestLikes: NewestLike[] };

@Injectable()
export class LikesQueryRepository {
  constructor(@InjectModel(Like.name) private LikeModel: LikeModelType) {}

  /** Счётчики + myStatus сразу для пачки родителей. Один запрос вместо N. */
  async getLikesInfoMap(
    parentIds: string[],
    userId: string | null,
  ): Promise<Map<string, LikesInfo>> {
    const result = new Map<string, LikesInfo>();
    if (parentIds.length === 0) return result;

    // дефолт для каждого родителя — важно, иначе у постов без лайков не будет блока вовсе
    for (const id of parentIds) {
      result.set(id, {
        likesCount: 0,
        dislikesCount: 0,
        myStatus: LikeStatus.None,
      });
    }

    const [counts, myLikes] = await Promise.all([
      this.LikeModel.aggregate<{
        _id: { parentId: string; status: LikeStatus };
        count: number;
      }>([
        {
          $match: {
            parentId: { $in: parentIds },
            status: { $ne: LikeStatus.None },
          },
        },
        {
          $group: {
            _id: { parentId: '$parentId', status: '$status' },
            count: { $sum: 1 },
          },
        },
      ]),
      userId
        ? this.LikeModel.find({ parentId: { $in: parentIds }, userId }).lean()
        : Promise.resolve([]),
    ]);

    for (const row of counts) {
      const info = result.get(row._id.parentId)!;
      if (row._id.status === LikeStatus.Like) info.likesCount = row.count;
      else info.dislikesCount = row.count;
    }

    for (const like of myLikes) {
      result.get(like.parentId)!.myStatus = like.status;
    }

    return result;
  }

  /** Три последних Like на каждого родителя — тоже одним запросом. */
  async getNewestLikesMap(
    parentIds: string[],
  ): Promise<Map<string, NewestLike[]>> {
    const result = new Map<string, NewestLike[]>();
    if (parentIds.length === 0) return result;
    for (const id of parentIds) result.set(id, []);

    const rows = await this.LikeModel.aggregate<{
      _id: string;
      newestLikes: NewestLike[];
    }>([
      { $match: { parentId: { $in: parentIds }, status: LikeStatus.Like } },
      { $sort: { addedAt: -1 } },
      {
        $group: {
          _id: '$parentId',
          newestLikes: {
            $push: { addedAt: '$addedAt', userId: '$userId', login: '$login' },
          },
        },
      },
      { $project: { newestLikes: { $slice: ['$newestLikes', 3] } } },
    ]);

    for (const row of rows) result.set(row._id, row.newestLikes);
    return result;
  }
}
