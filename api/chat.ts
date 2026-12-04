// Vercel serverless function for /api/chat. Local and Node hosting use server/routes/public.ts instead.
import { handleChat, type ChatKnowledge } from '../server/chat/assistant.js';
import { getTodayIstDate } from '../server/utils/security.js';
import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_BATCHES,
  INITIAL_COURSES,
  INITIAL_FAQS,
} from '../shared/catalogData.js';

const WINDOW_MS = 5 * 60 * 1000;
const MAX_PER_WINDOW = 20;
// Best effort only: each serverless instance keeps its own counts
const hits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    if (hits.size > 1000) hits.clear();
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function getStaticKnowledge(): ChatKnowledge {
  const today = getTodayIstDate();
  return {
    settings: DEFAULT_WEBSITE_SETTINGS,
    courses: INITIAL_COURSES,
    batches: INITIAL_BATCHES.filter(
      (b) => b.commencementDate >= today && b.admissionStatus !== 'Closed'
    ),
    faqs: INITIAL_FAQS,
  };
}

export async function POST(request: Request): Promise<Response> {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) {
    return Response.json(
      { error: 'Too many chat messages. Please wait a few minutes before trying again.' },
      { status: 429 }
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const result = await handleChat(body, getStaticKnowledge);
  return Response.json(result.body, { status: result.status });
}
