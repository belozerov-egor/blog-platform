import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_SMTP_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const emailService = {
  async sendConfirmationEmail(to: string, code: string): Promise<void> {
    await transporter.sendMail({
      from: `"Blog Platform" <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'register',
      html: `<h1>Thank for your registration</h1>
             <p>To finish registration please follow the link below:
             <a href="https://somesite.com/confirm-email?code=${code}">complete registration</a></p>`,
    });
  },

  async sendPasswordRecoveryEmail(to: string, code: string): Promise<void> {
    await transporter.sendMail({
      from: `"Blog Platform" <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'password recovery',
      html: `<h1>Password recovery</h1>
             <p>To finish password recovery please follow the link below:
             <a href="https://somesite.com/password-recovery?recoveryCode=${code}">recovery password</a></p>`,
    });
  },
};
