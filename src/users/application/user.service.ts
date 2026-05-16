import crypto from 'crypto';
import { bcryptService } from '../../auth/application/bcrypt.service';
import { User, UserViewModel } from '../domain/user';
import { usersRepository } from '../repositories/users.repository';
import { UserAttributes } from './dtos/user-attributes';
import { UserQueryInput } from '../routers/input/user-query-input';
import { usersQueryRepository } from '../repositories/users.query.repository';
import { ConflictError } from '../../core/errors/conflict.error';
import { CONFIRMATION_CODE_TTL_MS } from '../../core/config/confirmation.config';

export const usersService = {
  async assertLoginAndEmailUnique(login: string, email: string): Promise<void> {
    const existingLogin = await usersRepository.findByLoginOrEmail(login);
    if (existingLogin) {
      throw new ConflictError('Login is already taken', 'login');
    }

    const existingEmail = await usersRepository.findByLoginOrEmail(email);
    if (existingEmail) {
      throw new ConflictError('Email is already taken', 'email');
    }
  },
  async findMany(queryDto: UserQueryInput): Promise<{
    items: UserViewModel[];
    totalCount: number;
    page: number;
    pageSize: number;
    pagesCount: number;
  }> {
    return usersQueryRepository.findMany(queryDto);
  },
  async findByIdOrFail(id: string): Promise<UserViewModel> {
    return usersQueryRepository.findByIdOrFail(id);
  },
  async create(dto: UserAttributes): Promise<string> {
    const { login, password, email } = dto;
    await usersService.assertLoginAndEmailUnique(login, email);
    const passwordHash = await bcryptService.generateHash(password);

    const newUser: User = {
      login,
      email,
      passwordHash,
      createdAt: new Date(),
      emailConfirmation: {
        code: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + CONFIRMATION_CODE_TTL_MS),
        isConfirmed: true,
      },
    };
    return await usersRepository.create(newUser);
  },

  async delete(id: string): Promise<void> {
    return await usersRepository.delete(id);
  },
};
