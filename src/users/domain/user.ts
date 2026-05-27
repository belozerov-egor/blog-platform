export type EmailConfirmation = {
  code: string;
  expiresAt: Date;
  isConfirmed: boolean;
};

export type PasswordRecovery = {
  code: string;
  expiresAt: Date;
};

export type User = {
  login: string;
  email: string;
  passwordHash: string;
  emailConfirmation: EmailConfirmation;
  passwordRecovery?: PasswordRecovery;
  createdAt: Date;
};

export type UserViewModel = Omit<
  User,
  'passwordHash' | 'emailConfirmation' | 'passwordRecovery'
> & {
  id: string;
};
