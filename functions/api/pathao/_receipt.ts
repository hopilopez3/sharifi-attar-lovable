import { connect } from 'cloudflare:sockets';

export interface ReceiptLine { name: string; variantLabel: string; price: number; quantity: number }
export interface ReceiptData {
  to: string; orderId?: string; consignmentId?: string; merchantOrderId: string; trackingUrl?: string;
  name: string; phone: string; address: string; cityName: string; zoneName: string; areaName: string;
  lines: ReceiptLine[]; subtotal: number; deliveryFee: number; total: number; insideDhaka: boolean;
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const b64wrap = (s: string) => b64(s).replace(/(.{76})/g, '$1\r\n');

function build(data: ReceiptData) {
  const date = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' });
  const eta = data.insideDhaka ? 'within 2 days' : 'within 3 days';
  const rows = data.lines.map((l) => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${esc(l.name)}<br><small>${esc(l.variantLabel)}</small></td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${l.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">৳${l.price}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">৳${l.price * l.quantity}</td></tr>`).join('');
  const track = data.trackingUrl ? `<p style="text-align:center;margin:24px 0"><a href="${data.trackingUrl}" style="background:#14532d;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">Track your order</a></p>` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#f6f3ec;font-family:Arial,sans-serif;color:#17201b"><div style="max-width:600px;margin:0 auto;padding:24px"><div style="background:#fff;border-radius:16px;padding:28px"><h1 style="margin:0;color:#14532d">Sharifi Attar BD</h1><p style="margin:4px 0 20px">100% Pure Alcohol-Free Attar</p><h2>Digital receipt — cash on delivery</h2><p>Thank you, ${esc(data.name)}. Your order is confirmed.</p><p><strong>Date:</strong> ${date} (Dhaka)<br><strong>Pathao order ID:</strong> ${esc(data.orderId || '—')}<br><strong>Consignment ID:</strong> ${esc(data.consignmentId || '—')}<br><strong>Reference:</strong> ${esc(data.merchantOrderId)}</p><table style="width:100%;border-collapse:collapse"><tr><th align="left" style="padding:8px">Item</th><th style="padding:8px">Qty</th><th align="right" style="padding:8px">Unit</th><th align="right" style="padding:8px">Total</th></tr>${rows}</table><p style="text-align:right">Subtotal: ৳${data.subtotal}<br>Delivery: ৳${data.deliveryFee}<br><strong style="font-size:18px">Pay on delivery: ৳${data.total}</strong></p><p><strong>Delivery to:</strong><br>${esc(data.name)} · ${esc(data.phone)}<br>${esc(data.address)}<br>${esc(data.areaName)}, ${esc(data.zoneName)}, ${esc(data.cityName)}</p><p><strong>Estimated delivery:</strong> ${eta}.</p>${track}<p style="text-align:center"><a href="https://wa.me/8801620413401" style="background:#25d366;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">WhatsApp help +8801620413401</a></p><hr><p style="font-size:13px;color:#555">Sharifi Attar BD | 100% Pure Alcohol-Free Attar | <a href="https://sharifiattar.com">sharifiattar.com</a> | WhatsApp +8801620413401 | Bashundhara City L1 Block C Shop95 Dhaka1215</p></div></div></body></html>`;
  const text = ['Sharifi Attar BD — 100% Pure Alcohol-Free Attar', 'Digital receipt — cash on delivery', `Date: ${date} (Dhaka)`, `Pathao order ID: ${data.orderId || '-'}`, `Consignment ID: ${data.consignmentId || '-'}`, `Reference: ${data.merchantOrderId}`, '', ...data.lines.map((l) => `${l.name} (${l.variantLabel}) x${l.quantity} — ৳${l.price * l.quantity}`), `Subtotal: ৳${data.subtotal}`, `Delivery: ৳${data.deliveryFee}`, `Pay on delivery: ৳${data.total}`, '', `Delivery to: ${data.name}, ${data.phone}, ${data.address}, ${data.areaName}, ${data.zoneName}, ${data.cityName}`, `Estimated delivery: ${eta}.`, data.trackingUrl ? `Track your order: ${data.trackingUrl}` : '', 'WhatsApp help: +8801620413401', 'Sharifi Attar BD | sharifiattar.com | Bashundhara City L1 Block C Shop95 Dhaka1215'].join('\n');
  return { html, text };
}

export async function sendReceipt(user: string, password: string, data: ReceiptData): Promise<void> {
  const { html, text } = build(data);
  const boundary = 'sa-' + data.merchantOrderId.replace(/[^A-Za-z0-9]/g, '');
  const headers = [
    `From: Sharifi Attar BD <${user}>`, `To: ${data.to}`,
    ...(data.to.toLowerCase() !== user.toLowerCase() ? [`Bcc: ${user}`] : []),
    `Subject: Your Sharifi Attar BD receipt ${data.orderId || data.merchantOrderId} - pay BDT ${data.total} on delivery`,
    `Message-ID: <${data.merchantOrderId}@sharifiattar.com>`, `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0', `Content-Type: multipart/alternative; boundary="${boundary}"`, '',
  ].join('\r\n');
  const body = `--${boundary}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64wrap(text)}\r\n--${boundary}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64wrap(html)}\r\n--${boundary}--\r\n`;
  const socket = connect({ hostname: 'smtp.zoho.com', port: 465 }, { secureTransport: 'on', allowHalfOpen: false });
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const decoder = new TextDecoder();
  let buffer = '';
  async function readReply(): Promise<string> {
    for (;;) {
      const lines = buffer.split('\r\n');
      const done = lines.findIndex((l) => /^[0-9]{3} /.test(l));
      if (done >= 0) { const reply = lines.slice(0, done + 1).join('\n'); buffer = lines.slice(done + 1).join('\r\n'); return reply; }
      const { value, done: eof } = await reader.read();
      if (eof) throw new Error('SMTP connection closed');
      buffer += decoder.decode(value, { stream: true });
    }
  }
  async function cmd(line: string, expect: string): Promise<void> {
    await writer.write(new TextEncoder().encode(line + '\r\n'));
    const reply = await readReply();
    if (!reply.startsWith(expect)) throw new Error('SMTP rejected step ' + expect);
  }
  try {
    if (!(await readReply()).startsWith('220')) throw new Error('SMTP greeting failed');
    await cmd('EHLO sharifiattar.com', '250');
    await cmd('AUTH LOGIN', '334');
    await cmd(b64(user), '334');
    await cmd(b64(password.replace(/\s+/g, '')), '235');
    await cmd(`MAIL FROM:<${user}>`, '250');
    await cmd(`RCPT TO:<${data.to}>`, '250');
    if (data.to.toLowerCase() !== user.toLowerCase()) await cmd(`RCPT TO:<${user}>`, '250');
    await cmd('DATA', '354');
    await writer.write(new TextEncoder().encode(headers + '\r\n' + body + '\r\n.\r\n'));
    if (!(await readReply()).startsWith('250')) throw new Error('SMTP message rejected');
    await cmd('QUIT', '221').catch(() => undefined);
  } finally {
    await writer.close().catch(() => undefined);
    await socket.close().catch(() => undefined);
  }
}
