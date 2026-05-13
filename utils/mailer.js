import "dotenv/config";
import nodemailer from "nodemailer";

export const sendMail = async (to, subject, text) => {
  try {
    if (
      !process.env.MAILTRAP_SMTP_HOST ||
      !process.env.MAILTRAP_SMTP_PORT ||
      !process.env.MAILTRAP_SMTP_USER ||
      !process.env.MAILTRAP_SMTP_PASS
    ) {
      console.warn("mail warning: smtp env vars missing, skipping email send");
      return null;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.MAILTRAP_SMTP_HOST,
      port: Number(process.env.MAILTRAP_SMTP_PORT),
      secure: false,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
      auth: {
        user: process.env.MAILTRAP_SMTP_USER,
        pass: process.env.MAILTRAP_SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: '"INGEST TMS"',
      to,
      subject,
      text,
    });

    console.log("Message sent: %s", info.messageId);
    return info;
  } catch (err) {
    console.error(`mail error ${err.message}`);
    throw err;
  }
};
