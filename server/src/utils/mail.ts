import nodemailer from "nodemailer";

// Cache for Ethereal test account transporter so we don't recreate it every time
let cachedTransporter: nodemailer.Transporter | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  // 1. Check if user configured SMTP in environment
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
    return nodemailer.createTransport({
      host: SMTP_HOST,
      port: parseInt(SMTP_PORT),
      secure: SMTP_PORT === "465", // true for 465, false for other ports
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }

  // 2. Fallback to cached Ethereal SMTP transporter
  if (cachedTransporter) {
    return cachedTransporter;
  }

  try {
    console.log("[MAIL UTILITY] Configuring fallback Ethereal SMTP account...");
    const testAccount = await nodemailer.createTestAccount();
    
    cachedTransporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    console.log(`[MAIL UTILITY] Ethereal account created: User = ${testAccount.user}`);
    return cachedTransporter;
  } catch (error) {
    console.error("[MAIL UTILITY] Failed to create Ethereal SMTP account:", error);
    // Return a dummy transporter that doesn't crash but logs
    return nodemailer.createTransport({
      streamTransport: true,
      newline: "unix",
      buffer: true
    });
  }
}

export interface SendBookingEmailParams {
  email: string;
  name: string;
  tourTitle: string;
  date: string;
  time: string;
  guests: number;
  totalCost: number;
  bookingCode: string;
}

export async function sendBookingConfirmation(params: SendBookingEmailParams): Promise<void> {
  const { email, name, tourTitle, date, time, guests, totalCost, bookingCode } = params;

  try {
    const transporter = await getTransporter();
    const fromAddress = process.env.SMTP_FROM || '"TipGo Sri Lanka" <bookings@tipgo-srilanka.com>';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Booking Confirmation - TipGo Sri Lanka</title>
        <style>
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f8fafc;
            color: #334155;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            border: 1px solid #e2e8f0;
          }
          .header {
            background-color: #10b981;
            padding: 32px 24px;
            text-align: center;
            color: #ffffff;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .header p {
            margin: 8px 0 0 0;
            font-size: 14px;
            opacity: 0.9;
          }
          .content {
            padding: 32px 24px;
          }
          .greeting {
            font-size: 16px;
            line-height: 1.5;
            margin-bottom: 24px;
          }
          .booking-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 24px;
          }
          .booking-title {
            font-size: 16px;
            font-weight: bold;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 12px;
            border-bottom: 1px dashed #cbd5e1;
            padding-bottom: 12px;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 13px;
          }
          .detail-label {
            color: #64748b;
            font-weight: 500;
          }
          .detail-value {
            color: #334155;
            font-weight: 700;
          }
          .price-row {
            display: flex;
            justify-content: space-between;
            margin-top: 12px;
            border-top: 1px dashed #cbd5e1;
            padding-top: 12px;
            font-size: 15px;
            font-weight: 800;
            color: #0f172a;
          }
          .code-box {
            background-color: #f1f5f9;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            text-align: center;
            font-family: monospace;
            font-size: 18px;
            font-weight: bold;
            color: #10b981;
            letter-spacing: 2px;
            margin-bottom: 24px;
          }
          .footer {
            background-color: #f1f5f9;
            padding: 24px;
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
          }
          .footer a {
            color: #10b981;
            text-decoration: none;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>TipGo Sri Lanka</h1>
            <p>Your Sri Lankan Adventure Awaits!</p>
          </div>
          <div class="content">
            <div class="greeting">
              Ayubowan &amp; Vanakkam <strong>${name}</strong>,<br/><br/>
              Thank you for booking your excursion with TipGo Sri Lanka! Your booking is successfully confirmed. Here are your booking details:
            </div>
            
            <div class="booking-card">
              <div class="booking-title">${tourTitle}</div>
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${date}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time Slot:</span>
                <span class="detail-value">${time}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Travelers:</span>
                <span class="detail-value">${guests} Guest(s)</span>
              </div>
              <div class="price-row">
                <span>Total Invested:</span>
                <span>LKR ${totalCost.toLocaleString()}</span>
              </div>
            </div>

            <div style="font-size: 13px; font-weight: bold; margin-bottom: 8px;">Your Voucher Reference Code:</div>
            <div class="code-box">${bookingCode}</div>

            <p style="font-size: 12px; line-height: 1.5; color: #64748b;">
              Please present this reference code or email at the assembly point of your tour. If you have any questions or need to make adjustments to your booking, please reply to this email or visit your profile page.
            </p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} TipGo Sri Lanka. All rights reserved.<br/>
            Sri Lanka Tourism Board Partner &bull; <a href="https://www.srilanka.travel" target="_blank">Official Tourism Site</a>
          </div>
        </div>
      </body>
      </html>
    `;

    const info = await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject: `Booking Confirmed: ${tourTitle} (${bookingCode})`,
      html: htmlContent,
    });

    console.log(`[MAIL UTILITY] Email successfully sent to ${email}. MessageId: ${info.messageId}`);
    
    // If Ethereal test account, print preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`[MAIL UTILITY] ✉️ Ethereal Email Preview URL: ${previewUrl}`);
      console.log(`[MAIL UTILITY] Click the link above to view your booking receipt email!`);
    }
  } catch (error) {
    console.error("[MAIL UTILITY] Error sending booking confirmation email:", error);
  }
}
