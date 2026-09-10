import { ThrottlerStorage } from '@nestjs/throttler';
import { ApiRequestModelType } from './api-request.entity';

//пакет не реэкспортит ThrottlerStorageRecord из index, описываем структурно
type ThrottlerStorageRecord = {
  totalHits: number;
  timeToExpire: number;
  isBlocked: boolean;
  timeToBlockExpire: number;
};

/**
 * Хранилище лимитера на mongo: скользящее окно длиной ttl по каждому ключу.
 * In-memory хранилище из коробки переживает DELETE /testing/all-data,
 * из-за чего лимит утекает между наборами тестов — здесь этой проблемы нет.
 */
export class MongoThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly ApiRequestModel: ApiRequestModelType) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
  ): Promise<ThrottlerStorageRecord> {
    const now = Date.now();

    await this.ApiRequestModel.create({ key, date: new Date(now) });

    const requests = await this.ApiRequestModel.find({
      key,
      date: { $gte: new Date(now - ttl) },
    })
      .sort({ date: 1 })
      .lean();

    const totalHits = requests.length;
    //окно закончится, когда из него выпадет самый старый запрос
    const oldestAt = totalHits ? new Date(requests[0].date).getTime() : now;

    return {
      totalHits,
      timeToExpire: Math.ceil((oldestAt + ttl - now) / 1000),
      isBlocked: totalHits > limit,
      timeToBlockExpire:
        totalHits > limit ? Math.ceil(blockDuration / 1000) : 0,
    };
  }
}
