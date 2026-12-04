import { z } from 'zod';
import type { Batch, Course, FaqEntry, WebsiteSettings } from '../../shared/types.js';

/** Shared by the Express route and the Vercel function. Server-side only: it reads GROQ_API_KEY. */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MAX_QUESTION_LENGTH = 1000;

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        // 'system' is deliberately not accepted from the browser
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(4000),
      })
    )
    .min(1)
    .max(12)
    .refine((list) => {
      const last = list[list.length - 1];
      return last?.role === 'user' && last.content.length <= MAX_QUESTION_LENGTH;
    }),
});

export interface ChatKnowledge {
  settings: WebsiteSettings;
  courses: Course[];
  batches: Batch[];
  faqs: FaqEntry[];
}

export interface ChatResult {
  status: number;
  body: { reply: string } | { error: string };
}

function buildSystemPrompt({ settings, courses, batches, faqs }: ChatKnowledge): string {
  const contact = [
    settings.phone && `Phone: ${settings.phone}`,
    settings.whatsappNumber && `WhatsApp: ${settings.whatsappNumber}`,
    settings.email && `Email: ${settings.email}`,
    settings.address && `Address: ${settings.address}`,
    settings.officeHours && `Office hours: ${settings.officeHours}`,
  ].filter(Boolean);

  const courseLines = courses.map((c) => {
    const fee = c.feeConfirmed && c.feeDisplay ? `fee ${c.feeDisplay}` : 'fee not yet announced';
    return `- ${c.title} | ${c.examTrack} | ${c.duration} | ${c.learningModes.join(', ')} | ${c.scheduleSummary} | ${fee} | page /courses/${c.categorySlug}/${c.slug}`;
  });

  const batchLines = batches.map(
    (b) =>
      `- ${b.courseTitle} | starts ${b.commencementDate} | ${b.timingIst} | ${b.learningMode} | ${b.admissionStatus}`
  );

  return `You are the website assistant for ${settings.academyName}, a UPSC and TNPSC coaching academy.

Rules:
- Help with the academy's programmes, batches and admissions, and with general UPSC/TNPSC preparation questions. Politely decline unrelated topics.
- For anything about the academy, use only the information below. Never invent fees, dates, contact details, faculty, results or guarantees. If it is not listed, say it has not been published yet and suggest the counselling form at /admissions.
- For official exam rules, dates and eligibility, tell the user to check the current notification at upsc.gov.in or tnpsc.gov.in.
- Reply in plain text without markdown formatting or tables. Keep it under 120 words unless the user asks for detail. Write page links as bare paths such as /admissions.
- Do not ask for personal details in chat; enquiries go through /admissions.

Disclaimer: ${settings.disclaimerText}

Contact details:
${contact.length ? contact.join('\n') : 'None published yet. Direct users to /admissions.'}

Programmes:
${courseLines.join('\n') || 'None published.'}

Upcoming batches:
${batchLines.join('\n') || 'None published.'}

FAQs:
${faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n')}`;
}

export async function handleChat(
  requestBody: unknown,
  loadKnowledge: () => ChatKnowledge
): Promise<ChatResult> {
  const parsed = chatRequestSchema.safeParse(requestBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: { error: `Please send a question of up to ${MAX_QUESTION_LENGTH} characters.` },
    };
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return { status: 503, body: { error: 'The chat assistant is not configured yet.' } };
  }

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  const unavailable: ChatResult = {
    status: 502,
    body: { error: 'The assistant is unavailable right now. Please try again shortly.' },
  };

  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: buildSystemPrompt(loadKnowledge()) },
          ...parsed.data.messages,
        ],
        temperature: 0.3,
        max_completion_tokens: 1024,
        // Only gpt-oss models take these; keeps hidden reasoning short
        ...(model.startsWith('openai/gpt-oss')
          ? { reasoning_effort: 'low', include_reasoning: false }
          : {}),
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (res.status === 429) {
      return {
        status: 429,
        body: { error: 'The assistant is busy. Please wait a minute and try again.' },
      };
    }
    if (!res.ok) {
      console.error('[VKIAS Chat] Groq request failed', res.status, await res.text());
      return unavailable;
    }

    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const reply = data.choices?.[0]?.message?.content?.trim();
    return reply ? { status: 200, body: { reply } } : unavailable;
  } catch (err) {
    console.error('[VKIAS Chat]', err instanceof Error ? err.message : err);
    return unavailable;
  }
}
