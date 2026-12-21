import nodemailer from 'nodemailer';

const DEFAULT_BOOKING_RECIPIENT = 'vihangarukshan31@gmail.com';
const BOOKING_ALERT_WINDOW_MS = 15 * 60 * 1000;
const MAX_BOOKING_ALERTS_PER_WINDOW = 8;
const rateBuckets = new Map();

function cleanEnvValue(raw) {
  const val = String(raw || '').trim();
  if (!val || /^(MY_|YOUR_)/i.test(val)) return '';
  return val;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatLkrServer(amount) {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (safe <= 0) return 'Price on Request';
  return `Rs. ${safe.toLocaleString('en-LK')}`;
}

function consumeQuota(clientKey) {
  const now = Date.now();
  const entry = rateBuckets.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + BOOKING_ALERT_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_BOOKING_ALERTS_PER_WINDOW) {
    return false;
  }
  rateBuckets.set(clientKey, { count: entry.count + 1, resetAt: entry.resetAt });
  return true;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { sent: false, configured: true, error: 'Method not allowed.' });
  }

  const clientIp =
    event.headers?.['x-nf-client-connection-ip'] ||
    event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
    'unknown';

  if (!consumeQuota(clientIp)) {
    return jsonResponse(429, {
      sent: false,
      configured: true,
      error: 'Too many alert requests. Please wait a few minutes.',
    });
  }

  let body = {};
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, { sent: false, configured: true, error: 'Invalid JSON body.' });
  }

  const bookingRef = String(body.bookingRef || '').trim().slice(0, 30);
  const vehicleName = String(body.vehicleName || '').trim().slice(0, 140);
  const vehicleSku = String(body.vehicleSku || '').trim().slice(0, 40);
  const variant = String(body.variant || 'Standard').trim().slice(0, 60);
  const availability = body.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock';
  const priceNumeric = Math.max(0, Math.min(100_000_000, Math.round(Number(body.priceNumeric || 0))));
  const customerName = String(body.customerName || '').trim().slice(0, 120);
  const phone = String(body.phone || '').trim().slice(0, 25);
  const town = String(body.town || '').trim().slice(0, 80);
  const paymentTypeRaw = String(body.paymentType || '').trim();
  const paymentType =
    paymentTypeRaw === 'Cash' ||
    paymentTypeRaw === 'Leasing Plan' ||
    paymentTypeRaw === 'Pre-Order Reservation'
      ? paymentTypeRaw
      : 'Cash';
  const preferredDate = String(body.preferredDate || '').trim().slice(0, 20);
  const timeSlot = String(body.timeSlot || '').trim().slice(0, 30);
  const notes = String(body.notes || '').trim().slice(0, 400);

  if (
    bookingRef.length < 3 ||
    vehicleName.length < 2 ||
    customerName.length < 2 ||
    phone.length < 9 ||
    town.length < 2 ||
    preferredDate.length < 8
  ) {
    return jsonResponse(400, { sent: false, configured: true, error: 'Invalid booking details.' });
  }

  const resendKey = cleanEnvValue(process.env.RESEND_API_KEY);
  const emailUser = cleanEnvValue(process.env.EMAIL_USER);
  const emailPass = cleanEnvValue(process.env.EMAIL_PASS);
  const recipient =
    cleanEnvValue(process.env.EMAIL_TO) || emailUser || DEFAULT_BOOKING_RECIPIENT;
  const fromHeader =
    cleanEnvValue(process.env.EMAIL_FROM) ||
    (resendKey ? 'Tharanga Motors <onboarding@resend.dev>' : `Tharanga Motors <${emailUser}>`);

  if (!resendKey && (!emailUser || !emailPass)) {
    return jsonResponse(200, { sent: false, configured: false });
  }

  const phoneDigits = phone.replace(/\D/g, '');
  const waDigits = phoneDigits.startsWith('94')
    ? phoneDigits
    : phoneDigits.startsWith('0') && phoneDigits.length >= 10
      ? `94${phoneDigits.slice(1)}`
      : phoneDigits.length === 9
        ? `94${phoneDigits}`
        : '';
  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello ${customerName}, thank you for booking ${vehicleName} (${variant}) at Tharanga Motors, Kantale. Reference: ${bookingRef}.`,
      )}`
    : '';

  const subject = `New Vehicle Booking: ${vehicleName} (${bookingRef})`;
  const textBody = [
    `NEW VEHICLE BOOKING - THARANGA MOTORS`,
    `Reference: ${bookingRef}`,
    `Vehicle: ${vehicleName} (${vehicleSku || 'TVS'})`,
    `Variant / Color: ${variant}`,
    `Availability: ${availability}`,
    `Listed Price: ${formatLkrServer(priceNumeric)}`,
    `Payment Type: ${paymentType}`,
    ``,
    `Customer Name: ${customerName}`,
    `Phone: ${phone}`,
    `Town / Area: ${town}`,
    `Preferred Date: ${preferredDate}`,
    `Time Slot: ${timeSlot}`,
    notes ? `Notes: ${notes}` : '',
    waLink ? `WhatsApp Customer: ${waLink}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;color:#0b2545;">
      <div style="background:#0052cc;color:#ffffff;padding:18px 22px;">
        <p style="margin:0;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;opacity:0.9;">Tharanga Motors &middot; Kantale</p>
        <h2 style="margin:6px 0 0;font-size:20px;">New Vehicle Booking Received</h2>
      </div>
      <div style="padding:20px 22px;background:#ffffff;">
        <p style="margin:0 0 14px;font-size:13px;color:#33557a;">
          Booking Reference: <strong style="color:#0052cc;font-size:15px;">${escapeHtml(bookingRef)}</strong>
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr><td style="padding:7px 0;color:#47688c;width:40%;border-bottom:1px solid #eff6ff;">Vehicle Model</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(vehicleName)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Variant / Color</td><td style="padding:7px 0;font-weight:600;border-bottom:1px solid #eff6ff;">${escapeHtml(variant)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">SKU / Status</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(vehicleSku || 'TVS')} &middot; ${escapeHtml(availability)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Listed Price</td><td style="padding:7px 0;font-weight:700;color:#0052cc;border-bottom:1px solid #eff6ff;">${escapeHtml(formatLkrServer(priceNumeric))}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Payment Type</td><td style="padding:7px 0;font-weight:600;border-bottom:1px solid #eff6ff;">${escapeHtml(paymentType)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Customer Name</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(customerName)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Phone</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(phone)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Town / Area</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(town)}</td></tr>
          <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Preferred Date &amp; Time</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(preferredDate)} &middot; ${escapeHtml(timeSlot)}</td></tr>
          ${notes ? `<tr><td style="padding:7px 0;color:#47688c;">Notes</td><td style="padding:7px 0;">${escapeHtml(notes)}</td></tr>` : ''}
        </table>
        ${
          waLink
            ? `<div style="margin-top:18px;">
                 <a href="${escapeHtml(waLink)}" style="display:inline-block;background:#25D366;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 18px;border-radius:999px;">Message Customer on WhatsApp</a>
               </div>`
            : ''
        }
      </div>
    </div>
  `;

  try {
    if (resendKey) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [recipient],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!resp.ok) {
        return jsonResponse(502, { sent: false, configured: true });
      }
      return jsonResponse(200, { sent: true, configured: true, provider: 'resend' });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });
    await transporter.sendMail({
      from: fromHeader,
      to: recipient,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return jsonResponse(200, { sent: true, configured: true, provider: 'gmail' });
  } catch {
    return jsonResponse(502, { sent: false, configured: true });
  }
}
