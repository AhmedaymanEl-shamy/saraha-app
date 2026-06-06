import nodemailer from "nodemailer";
import { emailSend, passSend } from "../../config/env.config.js";
export const sendMail = async ({ to, subject, html } = {}) => {
  const transportert = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    auth: {
      user: emailSend,
      pass: passSend,
    },
  });
  await transportert.sendMail({
    from: '"saraha-app"<dummymail@gmail.com>',
    to,
    subject,
    html,
  });
};
