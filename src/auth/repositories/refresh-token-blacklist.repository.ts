import { refreshTokenBlacklistCollection } from '../../db/mongo.db';

export const refreshTokenBlacklistRepository = {
  async add(jti: string, expiresAt: Date): Promise<void> {
    await refreshTokenBlacklistCollection.insertOne({ jti, expiresAt });
  },

  async isBlacklisted(jti: string): Promise<boolean> {
    const doc = await refreshTokenBlacklistCollection.findOne({ jti });
    return doc !== null;
  },
};
