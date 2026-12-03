import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { CONTACT_FIELD_LIMITS } from '@/constants/oceanVisuals';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import type {
  ContactFormValidation,
  ContactFormValues,
  ContactRequestBody,
} from '@/types/GlobalTypes';
import {
  escapeHtml,
  sanitizeHeaderValue,
  validateContactForm,
} from '@/utils/validation';

export async function POST(request: Request) {
  let body: ContactRequestBody;

  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }
    body = parsed as ContactRequestBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const values: ContactFormValues = {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim() : '',
    message: typeof body.message === 'string' ? body.message.trim() : '',
  };

  const validation = validateContactForm(values);
  const errors: ContactFormValidation['errors'] = { ...validation.errors };

  if (!errors.name && values.name.length > CONTACT_FIELD_LIMITS.maxNameLength) {
    errors.name = `Name must be ${CONTACT_FIELD_LIMITS.maxNameLength} characters or fewer.`;
  }
  if (!errors.email && values.email.length > CONTACT_FIELD_LIMITS.maxEmailLength) {
    errors.email = 'Email address is too long.';
  }
  if (!errors.message && values.message.length > CONTACT_FIELD_LIMITS.maxMessageLength) {
    errors.message = `Message must be ${CONTACT_FIELD_LIMITS.maxMessageLength} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: 'Please fix the highlighted fields and try again.', errors },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error('Missing RESEND_API_KEY environment variable.');
    return NextResponse.json(
      {
        error:
          'Email delivery is not configured right now. Please reach out directly by email.',
      },
      { status: 500 },
    );
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
  const to = process.env.CONTACT_TO_EMAIL?.trim() || PORTFOLIO_PROFILE.email;
  const safeSubjectName = sanitizeHeaderValue(values.name);

  const escapedName = escapeHtml(values.name);
  const escapedEmail = escapeHtml(values.email);
  const escapedMessage = escapeHtml(values.message).replaceAll('\n', '<br />');

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: values.email,
      subject: `Portfolio message from ${safeSubjectName}`,
      text: [
        'New message from your portfolio contact form',
        '',
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        '',
        'Message:',
        values.message,
      ].join('\n'),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px;">
          <h2 style="margin: 0 0 16px; font-size: 18px; color: #0284c7;">New Portfolio Contact Message</h2>
          <p style="margin: 0 0 8px;"><strong>Name:</strong> ${escapedName}</p>
          <p style="margin: 0 0 16px;"><strong>Email:</strong> <a href="mailto:${escapedEmail}">${escapedEmail}</a></p>
          <div style="padding: 14px 16px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
            ${escapedMessage}
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('Resend email error:', error);
      return NextResponse.json(
        {
          error:
            'Unable to send your message right now. Please try again or email directly.',
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, id: data?.id ?? null });
  } catch (err) {
    console.error('Unexpected error sending contact email:', err);
    return NextResponse.json(
      {
        error:
          'Unable to send your message right now. Please try again or email directly.',
      },
      { status: 500 },
    );
  }
}
