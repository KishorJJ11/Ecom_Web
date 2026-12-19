const nodemailer = require('nodemailer');

const isMailConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const createTransporter = () => {
  if (!isMailConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.SMTP_PORT) || 2525,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 10000,
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    throw new Error('Email service is not configured on this server.');
  }
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  return transporter.sendMail({
    from: `"MethaKadai Security" <${fromAddress}>`,
    to,
    subject,
    html,
  });
};

const sendTelegramOrderAlert = async (order) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const itemsText = order.cartItems
    .map((item) => `- ${item.name} (Qty: ${item.quantity}) - Rs.${item.price * item.quantity}`)
    .join('\n');

  const text = [
    '<b>New Order Received!</b>',
    '',
    `<b>Customer:</b> ${order.name}`,
    `<b>Phone:</b> ${order.phone}`,
    `<b>Address:</b> ${order.address}`,
    '',
    '<b>Items:</b>',
    itemsText,
    '',
    `<b>Total Amount:</b> Rs.${order.totalAmount}`,
    `<b>Payment Mode:</b> ${order.paymentMethod}`,
    `<b>Transaction ID:</b> ${order.transactionId}`,
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });
    if (!response.ok) {
      console.warn('Telegram alert returned non-OK status:', response.status);
    }
  } catch (err) {
    console.warn('Telegram notification failed:', err.message);
  }
};

module.exports = {
  isMailConfigured,
  sendEmail,
  sendTelegramOrderAlert,
};
