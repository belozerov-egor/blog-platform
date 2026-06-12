import { apiCallLogCollection } from '../../db/mongo.db';

export class ApiCallLogRepository {
  async add(ip: string, url: string, date: Date): Promise<void> {
    await apiCallLogCollection.insertOne({ ip, url, date });
  }

  async countSince(ip: string, url: string, since: Date): Promise<number> {
    return apiCallLogCollection.countDocuments({
      ip,
      url,
      date: { $gte: since },
    });
  }
}
