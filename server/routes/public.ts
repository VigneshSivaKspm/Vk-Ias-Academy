import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getDb } from '../db/database.js';
import {
  getVisibleStatusesClause,
  mapAnnouncement,
  mapArticle,
  mapBatch,
  mapCategory,
  mapCourse,
  mapCourseModule,
  mapFaculty,
  mapFaq,
  mapResource,
  mapResult,
  mapTestimonial,
  mapWebsiteSettings,
} from '../db/mappers.js';
import { enquirySubmissionSchema } from '../../shared/validation.js';
import { generateEnquiryReference, getTodayIstDate, recordAuditLog } from '../utils/security.js';
import { handleChat, type ChatKnowledge } from '../chat/assistant.js';
import type { PublicSiteBootstrap } from '../../shared/types.js';

export const publicRouter = Router();

const enquiryRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many counselling requests submitted from this network. Please wait a few minutes before trying again.',
  },
});

const chatRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many chat messages. Please wait a few minutes before trying again.' },
});

function getSettingsRow() {
  const db = getDb();
  const row = db.prepare('SELECT * FROM website_settings WHERE id = 1').get() as Record<string, unknown>;
  return mapWebsiteSettings(row);
}

function getChatKnowledge(): ChatKnowledge {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const courses = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.status IN ${statuses}
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((r) => mapCourse(r as Record<string, unknown>));

  const batches = db
    .prepare(
      `SELECT b.*, c.title as course_title, c.slug as course_slug, cc.slug as category_slug
       FROM batches b
       JOIN courses c ON c.id = b.course_id
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE b.status IN ${statuses}
         AND b.commencement_date >= ?
         AND b.admission_status != 'Closed'
       ORDER BY b.commencement_date ASC`
    )
    .all(getTodayIstDate())
    .map((r) => mapBatch(r as Record<string, unknown>));

  const faqs = db
    .prepare(`SELECT * FROM faqs WHERE status IN ${statuses} ORDER BY sort_order ASC`)
    .all()
    .map((r) => mapFaq(r as Record<string, unknown>));

  return { settings, courses, batches, faqs };
}

publicRouter.post('/chat', chatRateLimiter, async (req, res) => {
  const result = await handleChat(req.body, getChatKnowledge);
  res.status(result.status).json(result.body);
});

publicRouter.get('/health', (_req, res) => {
  const db = getDb();
  const check = db.prepare('SELECT 1 as ok').get() as { ok: number };
  res.json({
    status: check.ok === 1 ? 'healthy' : 'degraded',
    timestampIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  });
});

publicRouter.get('/public/bootstrap', (_req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);
  const todayIst = getTodayIstDate();

  const categories = db
    .prepare(`SELECT * FROM course_categories WHERE status IN ${statuses} ORDER BY sort_order ASC`)
    .all()
    .map((r) => mapCategory(r as Record<string, unknown>));

  const courses = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.status IN ${statuses}
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((r) => mapCourse(r as Record<string, unknown>));

  const batches = db
    .prepare(
      `SELECT b.*, c.title as course_title, c.slug as course_slug, cc.slug as category_slug
       FROM batches b
       JOIN courses c ON c.id = b.course_id
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE b.status IN ${statuses}
         AND b.commencement_date >= ?
         AND b.admission_status != 'Closed'
       ORDER BY b.commencement_date ASC`
    )
    .all(todayIst)
    .map((r) => mapBatch(r as Record<string, unknown>));

  const announcements = db
    .prepare(
      `SELECT * FROM announcements
       WHERE status IN ${statuses}
         AND (expires_at IS NULL OR expires_at >= ?)
       ORDER BY priority ASC`
    )
    .all(todayIst)
    .map((r) => mapAnnouncement(r as Record<string, unknown>));

  const articles = db
    .prepare(`SELECT * FROM articles WHERE status IN ${statuses} ORDER BY is_featured DESC, published_date DESC`)
    .all()
    .map((r) => mapArticle(r as Record<string, unknown>));

  const resources = db
    .prepare(`SELECT * FROM resources WHERE status IN ${statuses} ORDER BY published_date DESC`)
    .all()
    .map((r) => mapResource(r as Record<string, unknown>));

  const faqs = db
    .prepare(`SELECT * FROM faqs WHERE status IN ${statuses} ORDER BY sort_order ASC`)
    .all()
    .map((r) => mapFaq(r as Record<string, unknown>));

  // Enforce Section 26 integrity strictly: only return verified faculty/results/testimonials when feature flag is enabled
  const faculty = settings.featureFlags.facultyPage
    ? db
        .prepare(`SELECT * FROM faculty WHERE status = 'published' AND is_verified = 1 ORDER BY sort_order ASC`)
        .all()
        .map((r) => mapFaculty(r as Record<string, unknown>))
    : [];

  const results = settings.featureFlags.resultsPage
    ? db
        .prepare(`SELECT * FROM results WHERE status = 'published' AND is_verified = 1 ORDER BY exam_year DESC`)
        .all()
        .map((r) => mapResult(r as Record<string, unknown>))
    : [];

  const testimonials = settings.featureFlags.testimonialsSection
    ? db
        .prepare(`SELECT * FROM testimonials WHERE status = 'published' AND has_permission = 1 ORDER BY id DESC`)
        .all()
        .map((r) => mapTestimonial(r as Record<string, unknown>))
    : [];

  const payload: PublicSiteBootstrap = {
    settings,
    announcements,
    categories,
    courses,
    batches,
    faculty,
    articles,
    resources,
    results,
    testimonials,
    faqs,
  };

  res.json(payload);
});

publicRouter.get('/public/courses', (req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();
  const exam = String(req.query.exam || '').trim();
  const mode = String(req.query.mode || '').trim();
  const language = String(req.query.language || '').trim();
  const upcomingOnly = req.query.upcomingOnly === 'true';
  const sort = String(req.query.sort || 'recommended');
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 12));

  let courses = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.status IN ${statuses}
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((r) => mapCourse(r as Record<string, unknown>));

  const todayIst = getTodayIstDate();
  const upcomingCourseIds = new Set(
    (
      db
        .prepare(
          `SELECT DISTINCT course_id FROM batches WHERE status IN ${statuses} AND commencement_date >= ? AND admission_status != 'Closed'`
        )
        .all(todayIst) as Array<{ course_id: number }>
    ).map((x) => Number(x.course_id))
  );

  if (search) {
    courses = courses.filter(
      (c) =>
        c.title.toLowerCase().includes(search) ||
        c.shortDescription.toLowerCase().includes(search) ||
        c.examTrack.toLowerCase().includes(search)
    );
  }
  if (category && category !== 'all') {
    courses = courses.filter((c) => c.categorySlug === category);
  }
  if (exam && exam !== 'All') {
    courses = courses.filter((c) => c.examTrack === exam);
  }
  if (mode && mode !== 'All') {
    courses = courses.filter((c) => c.learningModes.includes(mode as never));
  }
  if (language && language !== 'All') {
    courses = courses.filter((c) => c.languages.includes(language as never));
  }
  if (upcomingOnly) {
    courses = courses.filter((c) => upcomingCourseIds.has(c.id));
  }

  if (sort === 'title-asc') {
    courses.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'featured') {
    courses.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
  }

  const total = courses.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = courses.slice(start, start + limit);

  res.json({
    items,
    total,
    page: safePage,
    totalPages,
    upcomingCourseIds: Array.from(upcomingCourseIds),
  });
});

publicRouter.get('/public/courses/:category/:slug', (req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);
  const { category, slug } = req.params;

  const row = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.slug = ? AND cc.slug = ? AND c.status IN ${statuses}`
    )
    .get(slug, category) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Course programme not found or currently unpublished.' });
    return;
  }

  const modules = db
    .prepare(`SELECT * FROM course_modules WHERE course_id = ? ORDER BY sort_order ASC`)
    .all(Number(row.id))
    .map((m) => mapCourseModule(m as Record<string, unknown>));

  const course = mapCourse(row, modules);
  const todayIst = getTodayIstDate();

  const batches = db
    .prepare(
      `SELECT b.*, c.title as course_title, c.slug as course_slug, cc.slug as category_slug
       FROM batches b
       JOIN courses c ON c.id = b.course_id
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE b.course_id = ? AND b.status IN ${statuses} AND b.commencement_date >= ? AND b.admission_status != 'Closed'
       ORDER BY b.commencement_date ASC`
    )
    .all(course.id, todayIst)
    .map((b) => mapBatch(b as Record<string, unknown>));

  const related = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.id != ? AND c.status IN ${statuses} AND (c.exam_track = ? OR c.category_id = ?)
       ORDER BY c.featured DESC, c.sort_order ASC
       LIMIT 3`
    )
    .all(course.id, course.examTrack, course.categoryId)
    .map((r) => mapCourse(r as Record<string, unknown>));

  const faculty = settings.featureFlags.facultyPage
    ? db
        .prepare(
          `SELECT f.* FROM faculty f
           JOIN course_faculty cf ON cf.faculty_id = f.id
           WHERE cf.course_id = ? AND f.status = 'published' AND f.is_verified = 1
           ORDER BY f.sort_order ASC`
        )
        .all(course.id)
        .map((f) => mapFaculty(f as Record<string, unknown>))
    : [];

  res.json({ course, batches, related, faculty });
});

publicRouter.get('/public/test-series', (_req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);
  const items = db.prepare(`SELECT * FROM test_series WHERE status IN ${statuses} ORDER BY id ASC`).all();
  res.json(items);
});

publicRouter.get('/public/articles/:slug', (req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const row = db
    .prepare(`SELECT * FROM articles WHERE slug = ? AND status IN ${statuses}`)
    .get(req.params.slug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  const article = mapArticle(row);
  const related = db
    .prepare(
      `SELECT * FROM articles WHERE id != ? AND kind = ? AND status IN ${statuses} ORDER BY published_date DESC LIMIT 3`
    )
    .all(article.id, article.kind)
    .map((r) => mapArticle(r as Record<string, unknown>));

  res.json({ article, related });
});

publicRouter.get('/resources/:slug/download', (req, res) => {
  const db = getDb();
  const settings = getSettingsRow();
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const row = db
    .prepare(`SELECT * FROM resources WHERE slug = ? AND status IN ${statuses}`)
    .get(req.params.slug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Academic resource not found.' });
    return;
  }

  const resource = mapResource(row);
  const safeFilename = resource.slug.replace(/[^a-z0-9-_]/gi, '_') + '.txt';
  const body = `${resource.title}\nPublished: ${resource.publishedDate}\nSource Attribution: ${resource.sourceAttribution}\nNote: ${resource.officialDistinctionNote}\n\n${resource.contentBody}\n`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
  res.send(body);
});

publicRouter.post('/public/enquiries', enquiryRateLimiter, (req, res) => {
  const parsed = enquirySubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed. Please review the highlighted fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const input = parsed.data;
  if (input.websiteTrap && input.websiteTrap.length > 0) {
    res.status(400).json({ error: 'Submission rejected by spam protection.' });
    return;
  }

  const db = getDb();

  // Duplicate protection within 15 minutes for same mobile/email + course
  const recentDuplicate = db
    .prepare(
      `SELECT reference_code FROM enquiries
       WHERE (mobile = ? OR email = ?)
         AND interested_course = ?
         AND datetime(created_at) >= datetime('now', '-15 minutes')
       ORDER BY id DESC
       LIMIT 1`
    )
    .get(input.mobile, input.email, input.interestedCourse) as { reference_code: string } | undefined;

  if (recentDuplicate) {
    res.status(200).json({
      duplicate: true,
      referenceCode: recentDuplicate.reference_code,
      message:
        'A counselling request for this programme was already recorded shortly ago. Please keep your reference code handy.',
    });
    return;
  }

  const referenceCode = generateEnquiryReference();
  const stmt = db.prepare(`
    INSERT INTO enquiries (
      reference_code, full_name, mobile, email, district,
      preferred_exam, interested_course, learning_mode, preferred_language,
      message, consent_given, status, source_page
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)
  `);

  const result = stmt.run(
    referenceCode,
    input.fullName,
    input.mobile,
    input.email,
    input.district,
    input.preferredExam,
    input.interestedCourse,
    input.learningMode,
    input.preferredLanguage,
    input.message || '',
    input.consentGiven ? 1 : 0,
    input.sourcePage || '/'
  );

  recordAuditLog(
    db,
    input.email,
    'PUBLIC_ENQUIRY_CREATED',
    'enquiry',
    Number(result.lastInsertRowid),
    `Ref ${referenceCode} for ${input.interestedCourse}`
  );

  res.status(201).json({
    duplicate: false,
    referenceCode,
    message: 'Your admission counselling request has been successfully recorded.',
  });
});
