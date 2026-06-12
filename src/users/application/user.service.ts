import crypto from 'crypto';
import { BcryptService } from '../../auth/application/bcrypt.service';
import { User, UserViewModel } from '../domain/user';
import { UserAttributes } from './dtos/user-attributes';
import { UserQueryInput } from '../routers/input/user-query-input';
import { ConflictError } from '../../core/errors/conflict.error';
import { CONFIRMATION_CODE_TTL_MS } from '../../core/config/confirmation.config';
import { UsersRepository } from '../repositories/users.repository';
import { UsersQueryRepository } from '../repositories/users.query.repository';
import { inject } from 'inversify';

export class UsersService {
  constructor(
    @inject(UsersRepository) public usersRepository: UsersRepository,
    @inject(UsersQueryRepository)
    public usersQueryRepository: UsersQueryRepository,
    @inject(BcryptService) public bcryptService: BcryptService,
  ) {}

  async assertLoginAndEmailUnique(login: string, email: string): Promise<void> {
    const existingLogin = await this.usersRepository.findByLoginOrEmail(login);
    if (existingLogin) {
      throw new ConflictError('Login is already taken', 'login');
    }

    const existingEmail = await this.usersRepository.findByLoginOrEmail(email);
    if (existingEmail) {
      throw new ConflictError('Email is already taken', 'email');
    }
  }
  async findMany(queryDto: UserQueryInput): Promise<{
    items: UserViewModel[];
    totalCount: number;
    page: number;
    pageSize: number;
    pagesCount: number;
  }> {
    return this.usersQueryRepository.findMany(queryDto);
  }
  async findByIdOrFail(id: string): Promise<UserViewModel> {
    return this.usersQueryRepository.findByIdOrFail(id);
  }
  async create(dto: UserAttributes): Promise<string> {
    const { login, password, email } = dto;
    await this.assertLoginAndEmailUnique(login, email);
    const passwordHash = await this.bcryptService.generateHash(password);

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
    return await this.usersRepository.create(newUser);
  }

  async delete(id: string): Promise<void> {
    return await this.usersRepository.delete(id);
  }
}
