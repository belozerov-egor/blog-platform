export type EmailConfirmation = {
  code: string;
  expiresAt: Date;
  isConfirmed: boolean;
};

export type User = {
  login: string;
  email: string;
  passwordHash: string;
  emailConfirmation: EmailConfirmation;
  createdAt: Date;
};

export type UserViewModel = Omit<User, 'passwordHash' | 'emailConfirmation'> & {
  id: string;
};
