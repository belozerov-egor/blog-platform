import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private mailerService: MailerService) {}

  async sendConfirmationEmail(to: string, code: string): Promise<void> {
    await this.mailerService.sendMail({
      from: `"Blog Platform" <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'Welcome to Blog Platform! Confirm your Email',
      html: `<h1>Thank for your registration</h1>
             <p>To finish registration please follow the link below:
             <a href="https://somesite.com/confirm-email?code=${code}">complete registration</a></p>`,
    });
  }

  async sendPasswordRecoveryEmail(to: string, code: string): Promise<void> {
    await this.mailerService.sendMail({
      to,
      subject: 'password recovery',
      html: `<h1>Password recovery</h1>
             <p>To finish password recovery please follow the link below:
             <a href="https://somesite.com/password-recovery?recoveryCode=${code}">recovery password</a></p>`,
    });
  }
}
