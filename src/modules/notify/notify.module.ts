import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { EmailService } from './email.service';

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        service: 'gmail',
        auth: {
          user: '@gmail.com',
          pass: '',
        },
      },
      defaults: {
        from: `"Blog Platform" <@gmail.com>"`,
      },
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class NotifyModule {}
