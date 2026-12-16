// =====================================================================
// Transactional email — Resend wrapper + templates
// =====================================================================
// All sends are fire-and-forget; failures are logged but never thrown
// to the caller, so a flaky email service never breaks an RSVP / mentorship
// request / signup.
//
// Set RESEND_API_KEY in .env to enable. If unset (local dev, preview),
// emails are no-ops and we log what would have been sent.
// =====================================================================

import { Resend } from 'resend';

const FROM = process.env.RESEND_FROM || 'VIT Alumni <hello@vitalumni.com>';
const REPLY_TO = process.env.RESEND_REPLY_TO || 'contact@vitalumni.com';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://vitalumni.com';

let _resend: Resend | null = null;
function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!_resend) _resend = new Resend(key);
  return _resend;
}

interface SendArgs {
  to: string;
  subject: string;
  html: string;
  text?: string;
  tag?: string; // logical name for tracking (welcome, rsvp, mentorship_request…)
}

export async function sendEmail({ to, subject, html, text, tag }: SendArgs): Promise<void> {
  const r = client();
  if (!r) {
    // Loud in every environment: a missing RESEND_API_KEY in production must
    // never look like successful delivery. (Recipient omitted from logs.)
    console.error(
      `[email:${tag || 'untagged'}] RESEND_API_KEY is not configured — email NOT sent (subject="${subject}")`
    );
    return;
  }

  try {
    const result = await r.emails.send({
      from: FROM,
      to,
      replyTo: REPLY_TO,
      subject,
      html,
      text: text || stripHtml(html),
      tags: tag ? [{ name: 'type', value: tag }] : undefined,
    });
    if (result.error) {
      console.error(`[email:${tag}] resend error:`, result.error);
    }
  } catch (err) {
    console.error(`[email:${tag}] threw:`, err);
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------
// Layout — premium navy, mobile-friendly, inlines all critical styles
// ---------------------------------------------------------------------
function layout(opts: {
  title: string;
  preheader?: string;
  body: string;
  cta?: { label: string; url: string };
  footerNote?: string;
}) {
  const { title, preheader, body, cta, footerNote } = opts;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escape(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f7f8fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0f172a;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${escape(preheader)}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f8fb;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(15,23,42,0.04);">
        <tr>
          <td style="background:linear-gradient(135deg,#0A2A5E 0%,#082149 100%);padding:22px 28px;">
            <div style="color:#ffffff;font-size:14px;font-weight:600;letter-spacing:0.2px;">VIT Alumni Network</div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <h1 style="margin:0 0 14px;font-size:20px;line-height:1.3;color:#0f172a;font-weight:600;">${escape(title)}</h1>
            <div style="font-size:15px;line-height:1.6;color:#334155;">${body}</div>
            ${cta ? `
              <div style="margin-top:24px;">
                <a href="${escapeAttr(cta.url)}" style="display:inline-block;background:#0A2A5E;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:8px;">${escape(cta.label)}</a>
              </div>` : ''}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 28px 26px;border-top:1px solid #eef0f4;font-size:12px;color:#64748b;line-height:1.5;">
            ${footerNote ? `${footerNote}<br/><br/>` : ''}
            VIT Alumni Network · <a href="${escapeAttr(APP_URL)}" style="color:#0A2A5E;text-decoration:none;">vitalumni.com</a><br/>
            Manage notification preferences from your profile.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escape(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
function escapeAttr(s: string): string {
  return escape(s);
}

// ---------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------

export function welcomeEmail(p: { to: string; firstName: string }) {
  const url = `${APP_URL}/onboarding`;
  return sendEmail({
    tag: 'welcome',
    to: p.to,
    subject: `Welcome to VIT Alumni, ${p.firstName.split(' ')[0]}`,
    html: layout({
      title: `Welcome, ${escape(p.firstName.split(' ')[0])} 👋`,
      preheader: 'Your VIT alumni community in one place — referrals, mentors, meetups.',
      body: `
        <p style="margin:0 0 12px;">Glad to have you. The Alumni Network is the home for VITians who actually want to help each other — referrals at top companies, mentorship from seniors, city meetups, and exclusive perks.</p>
        <p style="margin:0 0 12px;"><strong>Two minutes to get value:</strong></p>
        <ol style="margin:0 0 16px 18px;padding:0;">
          <li style="margin-bottom:6px;">Finish your profile (we ask 4 quick steps).</li>
          <li style="margin-bottom:6px;">Browse alumni in your batch / city / company.</li>
          <li>Request a referral or mentor when you're ready.</li>
        </ol>
        <p style="margin:0;color:#64748b;font-size:13px;">PS — replying to this email reaches a real human.</p>
      `,
      cta: { label: 'Complete my profile', url },
    }),
  });
}

export function eventRsvpEmail(p: {
  to: string;
  attendeeName: string;
  eventTitle: string;
  eventStartsAt: Date | string;
  eventLocation?: string | null;
  eventId: string;
  status: 'going' | 'maybe' | 'not_going';
}) {
  const when = formatDateTime(p.eventStartsAt);
  const labels = { going: "You're in", maybe: 'You said maybe', not_going: 'No worries — you marked not attending' } as const;
  const subject = p.status === 'going' ? `You're going to ${p.eventTitle}` : `${labels[p.status]} — ${p.eventTitle}`;

  return sendEmail({
    tag: 'event_rsvp',
    to: p.to,
    subject,
    html: layout({
      title: subject,
      preheader: `${labels[p.status]} · ${when}`,
      body: `
        <p style="margin:0 0 14px;">Hey ${escape(p.attendeeName.split(' ')[0])},</p>
        <p style="margin:0 0 16px;">${labels[p.status]} for <strong>${escape(p.eventTitle)}</strong>.</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f7f8fb;border-radius:10px;border:1px solid #eef0f4;margin:0 0 18px;">
          <tr><td style="padding:14px 16px;font-size:14px;color:#334155;line-height:1.7;">
            <strong>When</strong> · ${escape(when)}<br/>
            ${p.eventLocation ? `<strong>Where</strong> · ${escape(p.eventLocation)}` : ''}
          </td></tr>
        </table>
        <p style="margin:0;color:#64748b;font-size:13px;">${p.status === 'going' ? "We'll send you a reminder closer to the date." : 'Change of plans? Update your RSVP any time.'}</p>
      `,
      cta: { label: 'View event', url: `${APP_URL}/events/${p.eventId}` },
    }),
  });
}

export function mentorshipRequestSentEmail(p: {
  to: string;
  menteeName: string;
  mentorName: string;
  conversationId: string;
}) {
  return sendEmail({
    tag: 'mentorship_request_sent',
    to: p.to,
    subject: `Your mentorship request to ${p.mentorName} was sent`,
    html: layout({
      title: 'Request sent',
      preheader: `${p.mentorName} now has your message in their inbox.`,
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.menteeName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;">Your mentorship request landed in <strong>${escape(p.mentorName)}</strong>'s inbox as a direct message. We've also nudged them by email.</p>
        <p style="margin:0;color:#64748b;font-size:13px;">Most senior alumni reply within a few days. When they do, you'll get a new-message notification.</p>
      `,
      cta: { label: 'Open conversation', url: `${APP_URL}/messages?c=${p.conversationId}` },
    }),
  });
}

export function mentorshipRequestReceivedEmail(p: {
  to: string;
  mentorName: string;
  menteeName: string;
  menteeBatch?: number | null;
  menteeCompany?: string | null;
  goals: string;
  conversationId: string;
}) {
  const credentials = [
    p.menteeBatch ? `Class of ${p.menteeBatch}` : null,
    p.menteeCompany ? `now at ${p.menteeCompany}` : null,
  ].filter(Boolean).join(' · ');

  return sendEmail({
    tag: 'mentorship_request_received',
    to: p.to,
    subject: `${p.menteeName} wants you as a mentor`,
    html: layout({
      title: `${escape(p.menteeName)} requested your mentorship`,
      preheader: p.goals.slice(0, 120),
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.mentorName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;">A fellow VITian, <strong>${escape(p.menteeName)}</strong>${credentials ? ` (${escape(credentials)})` : ''}, just asked if you'd mentor them.</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f7f8fb;border-radius:10px;border:1px solid #eef0f4;margin:0 0 16px;">
          <tr><td style="padding:14px 16px;font-size:14px;color:#334155;line-height:1.6;">
            <strong style="color:#0A2A5E;">What they're working on</strong><br/>
            ${escape(p.goals).replace(/\n/g, '<br/>')}
          </td></tr>
        </table>
        <p style="margin:0;color:#64748b;font-size:13px;">No pressure — accept, decline, or reply with questions, all from your dashboard.</p>
      `,
      cta: { label: 'Reply in messages', url: `${APP_URL}/messages?c=${p.conversationId}` },
    }),
  });
}

export function referralRequestSentEmail(p: {
  to: string;
  requesterName: string;
  referrerName: string;
  company: string;
  positionTitle?: string | null;
}) {
  const role = p.positionTitle ? `${p.positionTitle} at ${p.company}` : p.company;
  return sendEmail({
    tag: 'referral_request_sent',
    to: p.to,
    subject: `Your referral request to ${p.referrerName} was sent`,
    html: layout({
      title: 'Referral request sent',
      preheader: `${p.referrerName} can review your request at ${p.company}.`,
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.requesterName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;">We sent your referral request for <strong>${escape(role)}</strong> to <strong>${escape(p.referrerName)}</strong>.</p>
        <p style="margin:0;color:#64748b;font-size:13px;">Most VITians reply within a week. If they accept, you'll get an email and the introduction continues on the platform.</p>
      `,
      cta: { label: 'View my referrals', url: `${APP_URL}/referrals` },
    }),
  });
}

export function referralRequestReceivedEmail(p: {
  to: string;
  referrerName: string;
  requesterName: string;
  requesterBatch?: number | null;
  company: string;
  positionTitle?: string | null;
  message: string;
}) {
  const role = p.positionTitle ? `${p.positionTitle} at ${p.company}` : p.company;
  return sendEmail({
    tag: 'referral_request_received',
    to: p.to,
    subject: `${p.requesterName} asked you for a referral at ${p.company}`,
    html: layout({
      title: `Referral request — ${escape(role)}`,
      preheader: p.message.slice(0, 120),
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.referrerName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;"><strong>${escape(p.requesterName)}</strong>${p.requesterBatch ? ` (Class of ${p.requesterBatch})` : ''} asked if you'd refer them for <strong>${escape(role)}</strong>.</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f7f8fb;border-radius:10px;border:1px solid #eef0f4;margin:0 0 16px;">
          <tr><td style="padding:14px 16px;font-size:14px;color:#334155;line-height:1.6;">
            <strong style="color:#0A2A5E;">Their note</strong><br/>
            ${escape(p.message).replace(/\n/g, '<br/>')}
          </td></tr>
        </table>
        <p style="margin:0;color:#64748b;font-size:13px;">Accept, decline, or message back from your dashboard. The link is good even if you accept later.</p>
      `,
      cta: { label: 'Review request', url: `${APP_URL}/referrals` },
    }),
  });
}

export function newMessageEmail(p: {
  to: string;
  recipientName: string;
  senderName: string;
  senderBatch?: number | null;
  senderCompany?: string | null;
  preview: string;
  conversationId: string;
}) {
  const credentials = [
    p.senderBatch ? `Class of ${p.senderBatch}` : null,
    p.senderCompany ? `now at ${p.senderCompany}` : null,
  ].filter(Boolean).join(' · ');

  return sendEmail({
    tag: 'message_new',
    to: p.to,
    subject: `${p.senderName} sent you a message`,
    html: layout({
      title: `${escape(p.senderName)} sent you a message`,
      preheader: p.preview.slice(0, 120),
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.recipientName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;"><strong>${escape(p.senderName)}</strong>${credentials ? ` (${escape(credentials)})` : ''} reached out on the alumni network.</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f7f8fb;border-radius:10px;border:1px solid #eef0f4;margin:0 0 16px;">
          <tr><td style="padding:14px 16px;font-size:14px;color:#334155;line-height:1.6;font-style:italic;">
            ${escape(p.preview).replace(/\n/g, '<br/>')}
          </td></tr>
        </table>
        <p style="margin:0;color:#64748b;font-size:13px;">Reply on the platform — your conversation history is saved there.</p>
      `,
      cta: { label: 'Open conversation', url: `${APP_URL}/messages?c=${p.conversationId}` },
      footerNote: `Want fewer of these emails? Update your notification preferences in your profile.`,
    }),
  });
}

export function referralResponseEmail(p: {
  to: string;
  requesterName: string;
  referrerName: string;
  company: string;
  positionTitle?: string | null;
  status: 'accepted' | 'declined';
  responseMessage?: string | null;
}) {
  const role = p.positionTitle ? `${p.positionTitle} at ${p.company}` : p.company;
  const accepted = p.status === 'accepted';
  const subject = accepted
    ? `${p.referrerName} accepted your referral request at ${p.company}`
    : `${p.referrerName} responded to your referral request at ${p.company}`;
  return sendEmail({
    tag: 'referral_response',
    to: p.to,
    subject,
    html: layout({
      title: accepted ? 'Referral request accepted' : 'Referral request declined',
      preheader: `${p.referrerName} ${p.status} your referral request for ${role}.`,
      body: `
        <p style="margin:0 0 12px;">Hey ${escape(p.requesterName.split(' ')[0])},</p>
        <p style="margin:0 0 12px;"><strong>${escape(p.referrerName)}</strong> ${accepted ? 'accepted' : 'declined'} your referral request for <strong>${escape(role)}</strong>.</p>
        ${p.responseMessage ? `
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f7f8fb;border-radius:10px;border:1px solid #eef0f4;margin:0 0 16px;">
          <tr><td style="padding:14px 16px;font-size:14px;color:#334155;line-height:1.6;">
            <strong style="color:#0A2A5E;">Their note</strong><br/>
            ${escape(p.responseMessage).replace(/\n/g, '<br/>')}
          </td></tr>
        </table>` : ''}
        <p style="margin:0;color:#64748b;font-size:13px;">${accepted ? 'Keep an eye on your inbox — the next step is usually an introduction or a resume request.' : 'No hard feelings: other VITians at this company may be open to referring. Browse the directory for more options.'}</p>
      `,
      cta: { label: 'View my referrals', url: `${APP_URL}/referrals` },
    }),
  });
}

// ---------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------
function formatDateTime(d: Date | string): string {
  try {
    const date = typeof d === 'string' ? new Date(d) : d;
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return String(d);
  }
}
