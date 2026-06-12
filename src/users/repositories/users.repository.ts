import { User } from '../domain/user';
import { usersCollection } from '../../db/mongo.db';
import { ObjectId, WithId } from 'mongodb';
import { RepositoryNotFoundError } from '../../core/errors/repository-not-found.error';
import { BadRequestError } from '../../core/errors/bad-request.error';
import { injectable } from 'inversify';

@injectable()
export class UsersRepository {
  async findByLoginOrEmail(loginOrEmail: string): Promise<WithId<User> | null> {
    return usersCollection.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
  }

  async create(user: User): Promise<string> {
    const insertResult = await usersCollection.insertOne(user);
    return insertResult.insertedId.toString();
  }
  async delete(id: string): Promise<void> {
    const deleteResult = await usersCollection.deleteOne({
      _id: new ObjectId(id),
    });
    if (deleteResult.deletedCount < 1) {
      throw new RepositoryNotFoundError('User not found');
    }
    return;
  }
  async findByEmailOrFail(email: string): Promise<WithId<User>> {
    const user = await usersCollection.findOne({ email });
    if (!user) {
      throw new RepositoryNotFoundError('User not found');
    }
    return user;
  }

  async updateConfirmationCode(
    email: string,
    code: string,
    expiresAt: Date,
  ): Promise<void> {
    await usersCollection.updateOne(
      { email },
      {
        $set: {
          'emailConfirmation.code': code,
          'emailConfirmation.expiresAt': expiresAt,
        },
      },
    );
  }

  async setPasswordRecoveryCode(
    email: string,
    code: string,
    expiresAt: Date,
  ): Promise<void> {
    await usersCollection.updateOne(
      { email },
      { $set: { passwordRecovery: { code, expiresAt } } },
    );
  }

  async findByRecoveryCode(code: string): Promise<WithId<User> | null> {
    return usersCollection.findOne({ 'passwordRecovery.code': code });
  }

  async updatePasswordHash(
    userId: ObjectId,
    passwordHash: string,
  ): Promise<void> {
    await usersCollection.updateOne(
      { _id: userId },
      {
        $set: { passwordHash },
        $unset: { passwordRecovery: '' },
      },
    );
  }

  async confirm(code: string): Promise<void> {
    const user = await usersCollection.findOne({
      'emailConfirmation.code': code,
    });
    if (!user) {
      throw new BadRequestError('Confirmation code not found', 'code');
    }
    if (user.emailConfirmation.isConfirmed) {
      throw new BadRequestError('Email already confirmed', 'code');
    }
    if (user.emailConfirmation.expiresAt < new Date()) {
      throw new BadRequestError('Confirmation code expired', 'code');
    }
    await usersCollection.updateOne(
      { 'emailConfirmation.code': code },
      { $set: { 'emailConfirmation.isConfirmed': true } },
    );
  }
}
