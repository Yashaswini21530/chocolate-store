const nodemailer = require('nodemailer');
let transporter;
const isEmailConfigured = () => !!(process.env.BREVO_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS));
const fromEmail = () => process.env.EMAIL_FROM || process.env.SMTP_USER;
const getTransporter = () => {
  if (!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)) return null;
  if (!transporter)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  return transporter;
};
const wrap = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #eee">
<div style="background:#3E2723;color:#FFF8E7;padding:18px;text-align:center;font-size:22px">🍫 ChocoDelight</div>
<div style="padding:22px;color:#333"><h2 style="color:#3E2723">${title}</h2>${body}</div>
<div style="background:#FFF8E7;padding:12px;text-align:center;font-size:12px;color:#6D4C41">Discover the Taste of Happiness</div></div>`;

const sendEmail = async ({ to, subject, html }) => {
  // Option 1: Brevo HTTP API (works on hosts that block SMTP ports, e.g. Render free plan)
  if (process.env.BREVO_API_KEY) {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ sender: { name: 'ChocoDelight', email: fromEmail() }, to: [{ email: to }], subject, htmlContent: html }),
      });
      if (!r.ok) { console.error('Brevo email error:', r.status, await r.text()); return false; }
      return true;
    } catch (e) { console.error('Brevo email error:', e.message); return false; }
  }
  // Option 2: classic SMTP
  const t = getTransporter();
  if (!t) { console.log(`[email skipped - email not configured] "${subject}" -> ${to}`); return false; }
  try { await t.sendMail({ from: `"ChocoDelight" <${fromEmail()}>`, to, subject, html }); return true; }
  catch (e) { console.error('Email error:', e.message); return false; }
};

const money = (n) => `₹${Number(n).toFixed(2)}`;
const orderRows = (o) => o.items.map((i) => `<tr><td>${i.name} (${i.weight}g) × ${i.quantity}</td><td align="right">${money(i.price * i.quantity)}</td></tr>`).join('');
const orderTable = (o) => `<table width="100%" cellpadding="6">${orderRows(o)}
<tr><td align="right"><b>Total</b></td><td align="right"><b>${money(o.total)}</b></td></tr></table>`;

module.exports = {
  isEmailConfigured, sendEmail,
  orderConfirmationHtml: (o) => wrap(`Thank you! Order ${o.orderNumber} confirmed`, `<p>Hi ${o.shippingAddress.fullName}, we received your order.</p>${orderTable(o)}<p>Payment: ${o.paymentMethod.toUpperCase()} (${o.paymentStatus})</p>`),
  orderStatusHtml: (o) => wrap(`Order ${o.orderNumber} is now ${o.status}`, `<p>Hi ${o.shippingAddress.fullName}, your order status was updated to <b>${o.status}</b>.</p>${orderTable(o)}`),
  resetPasswordHtml: (url) => wrap('Reset your password', `<p>Click the button below to reset your password. The link is valid for 30 minutes.</p><p><a href="${url}" style="background:#C49A5A;color:#fff;padding:10px 18px;text-decoration:none;border-radius:4px">Reset Password</a></p><p>If you did not request this, ignore this email.</p>`),
  welcomeHtml: (name) => wrap(`Welcome, ${name}!`, '<p>Thanks for joining ChocoDelight. Use code <b>WELCOME10</b> for 10% off your first order.</p>'),
  newsletterHtml: () => wrap('You are subscribed!', '<p>Thanks for subscribing. Expect sweet offers and new arrivals in your inbox.</p>'),
  lowStockHtml: (list) => wrap('Low stock alert', `<ul>${list.map((p) => `<li>${p.name}: <b>${p.stock}</b> left</li>`).join('')}</ul>`),
  contactHtml: (b) => wrap('New contact message', `<p><b>${b.name}</b> (${b.email})</p><p>${String(b.message).replace(/</g, '&lt;')}</p>`),
};
