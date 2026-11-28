import { z } from 'zod';
import { ApiError, assertSameOrigin, clientIp, handleRoute, jsonOk, readJson } from '@/lib/api';
import { run } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const Schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  subject: z.string().trim().min(3, 'Please add a subject.').max(160),
  projectType: z.string().trim().max(80).optional(),
  body: z.string().trim().min(20, 'Please add a little more detail (20+ characters).').max(5000),
  company: z.string().max(0).optional(), // honeypot — must stay empty
});

/**
 * Sends a notification through Resend when credentials exist.
 * Returns the real delivery status; never reports success optimistically.
 */
async function notify(message: { name: string; email: string; subject: string; body: string; projectType: string }) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !to || !from) return 'not-configured' as const;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: message.email,
        subject: `[IBSAM® TECH] ${message.subject}`,
        text: `From: ${message.name} <${message.email}>\nProject type: ${message.projectType}\n\n${message.body}`,
      }),
    });
    if (!response.ok) return 'failed' as const;
    return 'sent' as const;
  } catch {
    return 'failed' as const;
  }
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const ip = clientIp(request);
    const limit = rateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      throw new ApiError('Too many messages from this address. Please try again later.', 429);
    }

    const parsed = Schema.safeParse(await readJson(request));
    if (!parsed.success) {
      const details: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] === 'body' ? 'body' : String(issue.path[0] ?? 'form');
        details[key] = issue.message;
      }
      throw new ApiError('Please correct the highlighted fields.', 422, details);
    }

    const data = parsed.data;
    if (data.company) {
      // Bot filled the honeypot: accept silently, store nothing.
      return jsonOk({ received: true, emailDelivered: false });
    }

    const emailStatus = await notify({
      name: data.name,
      email: data.email,
      subject: data.subject,
      body: data.body,
      projectType: data.projectType ?? 'General enquiry',
    });

    run(
      `INSERT INTO contact_messages (name, email, subject, project_type, message, status, email_status, ip)
       VALUES (?, ?, ?, ?, ?, 'new', ?, ?)`,
      [data.name, data.email, data.subject, data.projectType ?? 'General enquiry', data.body, emailStatus, ip],
    );

    return jsonOk({ received: true, emailDelivered: emailStatus === 'sent', emailStatus });
  });
}
