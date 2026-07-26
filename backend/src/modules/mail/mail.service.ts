import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import FormData from 'form-data';
import Mailgun from 'mailgun.js';
import { IMailgunClient } from 'node_modules/mailgun.js/Types/Interfaces';
import { EnvService } from 'src/config/env.service';

@Injectable()
export class MailService implements OnModuleInit {
    private readonly logger = new Logger(MailService.name);
    private readonly from: string;
    private readonly fromName: string;

    private mailgunClient: IMailgunClient;
    private domain: string;

    constructor(private readonly envService: EnvService) {
        this.from = envService.mailFrom;
        this.fromName = envService.mailFromName;
    }

    onModuleInit() {
        const apiKey = this.envService.mailgunApiKey;
        this.domain = this.envService.mailgunDomain;

        const mailgun = new Mailgun(FormData);

        this.mailgunClient = mailgun.client({
            username: 'api',
            key: apiKey,
        });
    }

    private get fromAddress() {
        return `"${this.fromName}" <${this.from}>`;
    }

    private async send(
        to: string,
        subject: string,
        html: string,
    ): Promise<void> {
        try {
            if (this.mailgunClient) {
                await this.mailgunClient.messages.create(this.domain, {
                    from: this.fromAddress,
                    to: [to],
                    subject,
                    html,
                });
            } else {
                this.logger.warn(
                    `Mailgun not configured, skipping email to ${to}`,
                );
            }
        } catch (error) {
            this.logger.error(
                `Failed to send email to ${to}: ${subject}`,
                error,
            );
            throw error;
        }
    }

    async sendWelcome(to: string, name: string): Promise<void> {
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Welcome to Supportr</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:40px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:28px;font-weight:700;">Welcome to Supportr 🫶</h1>
            <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:16px;">Where creators get the support they deserve</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <h2 style="color:#fff;font-size:20px;margin:0 0 16px;">Hey ${name}! 👋</h2>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">
              Welcome aboard! We're thrilled to have you join the Supportr community.
              Your account is all set and ready to go.
            </p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 32px;">
              Start by customizing your profile and sharing it with your audience.
            </p>
            <a href="${this.envService.frontendUrl}/creator/dashboard"
               style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              Go to Dashboard →
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px 40px;border-top:1px solid rgba(255,255,255,0.05);">
            <p style="color:#555570;font-size:13px;margin:0;text-align:center;">
              © ${new Date().getFullYear()} Supportr. Made with 🫶
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(to, 'Welcome to Supportr! 🫶', html);
    }

    async sendEmailVerification(
        to: string,
        name: string,
        token: string,
    ): Promise<void> {
        const verifyUrl = `${this.envService.frontendUrl}/verify-email?token=${token}`;
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Verify your email</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:40px;text-align:center;">
            <div style="font-size:48px;">✉️</div>
            <h1 style="color:#fff;margin:12px 0 0;font-size:24px;font-weight:700;">Verify Your Email</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 16px;">Hi ${name},</p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 32px;">
              Please verify your email address by clicking the button below. This link expires in 24 hours.
            </p>
            <a href="${verifyUrl}"
               style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              Verify Email Address
            </a>
            <p style="color:#555570;font-size:13px;margin:24px 0 0;">
              Or copy and paste this URL: <a href="${verifyUrl}" style="color:#7c3aed;">${verifyUrl}</a>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px 40px;border-top:1px solid rgba(255,255,255,0.05);">
            <p style="color:#555570;font-size:13px;margin:0;text-align:center;">
              If you didn't create an account, you can safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(to, 'Verify your Supportr email address', html);
    }

    async sendPasswordReset(
        to: string,
        name: string,
        token: string,
    ): Promise<void> {
        const resetUrl = `${this.envService.frontendUrl}/reset-password?token=${token}`;
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Reset your password</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#dc2626,#9333ea);padding:40px;text-align:center;">
            <div style="font-size:48px;">🔐</div>
            <h1 style="color:#fff;margin:12px 0 0;font-size:24px;font-weight:700;">Reset Your Password</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 16px;">Hi ${name},</p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 32px;">
              We received a request to reset your password. Click the button below to create a new one.
              This link expires in 1 hour.
            </p>
            <a href="${resetUrl}"
               style="display:inline-block;background:linear-gradient(135deg,#dc2626,#9333ea);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              Reset Password
            </a>
            <p style="color:#555570;font-size:13px;margin:24px 0 0;">
              If you didn't request this, you can safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(to, 'Reset your Supportr password', html);
    }

    async sendPaymentSuccess(
        to: string,
        supporterName: string,
        creatorName: string,
        amount: number,
        tipId: string,
    ): Promise<void> {
        const amountFormatted = (amount / 100).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
        });
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Your support was sent!</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#059669,#0d9488);padding:40px;text-align:center;">
            <div style="font-size:48px;">🎉</div>
            <h1 style="color:#fff;margin:12px 0 0;font-size:24px;font-weight:700;">Support Sent!</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">Hi ${supporterName},</p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">
              Your support of <strong style="color:#fff;">${amountFormatted}</strong> to
              <strong style="color:#fff;">${creatorName}</strong> was successful! 🫶
            </p>
            <div style="background:#0f0f13;border-radius:12px;padding:24px;margin:0 0 32px;">
              <p style="color:#555570;font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px;">Receipt</p>
              <p style="color:#fff;font-size:28px;font-weight:700;margin:0;">${amountFormatted}</p>
              <p style="color:#555570;font-size:13px;margin:8px 0 0;">Tip ID: ${tipId}</p>
            </div>
            <a href="${this.envService.frontendUrl}/thank-you/${tipId}"
               style="display:inline-block;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              View Receipt
            </a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(
            to,
            `Your support of ${amountFormatted} was sent! 🎉`,
            html,
        );
    }

    async sendPaymentFailed(
        to: string,
        supporterName: string,
        creatorName: string,
        amount: number,
    ): Promise<void> {
        const amountFormatted = (amount / 100).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
        });
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Payment failed</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#dc2626,#b91c1c);padding:40px;text-align:center;">
            <div style="font-size:48px;">😔</div>
            <h1 style="color:#fff;margin:12px 0 0;font-size:24px;font-weight:700;">Payment Failed</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">Hi ${supporterName},</p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 32px;">
              Unfortunately, your payment of ${amountFormatted} to <strong style="color:#fff;">${creatorName}</strong>
              was not successful. No charges have been made to your account.
            </p>
            <a href="${this.envService.frontendUrl}/${creatorName}"
               style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              Try Again
            </a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(to, 'Your Supportr payment failed', html);
    }

    async sendCreatorPaymentReceived(
        to: string,
        creatorName: string,
        supporterName: string,
        amount: number,
        message: string | null,
    ): Promise<void> {
        const amountFormatted = (amount / 100).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
        });
        const messageBlock = message
            ? `<div style="background:#0f0f13;border-left:4px solid #7c3aed;border-radius:4px;padding:16px;margin:0 0 24px;">
           <p style="color:#a0a0b0;font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px;">Message</p>
           <p style="color:#fff;font-size:15px;margin:0;font-style:italic;">"${message}"</p>
         </div>`
            : '';
        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>You received support!</title></head>
<body style="margin:0;padding:0;background:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f13;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a24;border-radius:16px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:40px;text-align:center;">
            <div style="font-size:48px;">💜</div>
            <h1 style="color:#fff;margin:12px 0 0;font-size:24px;font-weight:700;">You received support!</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">Hey ${creatorName}!</p>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.6;margin:0 0 24px;">
              <strong style="color:#fff;">${supporterName}</strong> just sent you
              <strong style="color:#7c3aed;font-size:20px;">${amountFormatted}</strong> 🎉
            </p>
            ${messageBlock}
            <a href="${this.envService.frontendUrl}/creator/dashboard"
               style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
              View Dashboard →
            </a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
        await this.send(
            to,
            `${supporterName} just sent you ${amountFormatted}! 💜`,
            html,
        );
    }
}
