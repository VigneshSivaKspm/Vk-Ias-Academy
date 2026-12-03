import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getDb } from '../db/database.js';
import {
  mapAnnouncement,
  mapArticle,
  mapAuditLog,
  mapBatch,
  mapCategory,
  mapCourse,
  mapEnquiry,
  mapFaculty,
  mapFaq,
  mapResource,
  mapResult,
  mapTestimonial,
  mapWebsiteSettings,
} from '../db/mappers.js';
import {
  clearSessionCookie,
  requireAdminAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../utils/auth.js';
import { getTodayIstDate, recordAuditLog, sanitizeCsvCell } from '../utils/security.js';
import {
  adminEnquiryUpdateSchema,
  adminLoginSchema,
  batchUpsertSchema,
  courseUpsertSchema,
  websiteSettingsSchema,
} from '../../shared/validation.js';
import type { PublicationStatus } from '../../shared/types.js';

export const adminRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Please wait 15 minutes before retrying.' },
});

const allowedStatuses = new Set<PublicationStatus>(['draft', 'preview', 'published', 'archived']);

adminRouter.post('/auth/login', authLimiter, (req, res) => {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email and password.' });
    return;
  }

  const db = getDb();
  const userRow = db
    .prepare(
      `SELECT u.*, r.name as role_name
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.email = ? AND u.is_active = 1`
    )
    .get(parsed.data.email.toLowerCase()) as
    | {
        id: number;
        email: string;
        full_name: string;
        password_hash: string;
        role_name: string;
      }
    | undefined;

  if (!userRow || !verifyPassword(parsed.data.password, userRow.password_hash)) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).run(userRow.id);
  recordAuditLog(db, userRow.email, 'ADMIN_LOGIN', 'user', userRow.id, 'Authenticated session issued');

  const token = signSessionToken({
    userId: userRow.id,
    email: userRow.email,
    fullName: userRow.full_name,
    role: userRow.role_name,
  });

  setSessionCookie(res, token);
  res.json({
    user: {
      id: userRow.id,
      email: userRow.email,
      fullName: userRow.full_name,
      role: userRow.role_name,
    },
  });
});

adminRouter.post('/auth/logout', (req: AuthenticatedRequest, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

adminRouter.get('/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.adminUser });
});

// Protect all subsequent admin routes
adminRouter.use(requireAdminAuth);

adminRouter.get('/dashboard', (_req, res) => {
  const db = getDb();
  const todayIst = getTodayIstDate();

  const totalEnquiries = (db.prepare(`SELECT COUNT(*) as c FROM enquiries`).get() as { c: number }).c;
  const newEnquiries = (
    db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'`).get() as { c: number }
  ).c;
  const pendingFollowups = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM enquiries WHERE status IN ('Contacted', 'Follow-up Scheduled', 'Interested')`
      )
      .get() as { c: number }
  ).c;
  const confirmedAdmissions = (
    db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE status = 'Admission Confirmed'`).get() as {
      c: number;
    }
  ).c;
  const publishedCourses = (
    db.prepare(`SELECT COUNT(*) as c FROM courses WHERE status = 'published'`).get() as { c: number }
  ).c;
  const previewCourses = (
    db.prepare(`SELECT COUNT(*) as c FROM courses WHERE status = 'preview'`).get() as { c: number }
  ).c;
  const upcomingBatches = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM batches WHERE commencement_date >= ? AND status IN ('published', 'preview') AND admission_status != 'Closed'`
      )
      .get(todayIst) as { c: number }
  ).c;
  const publishedResources = (
    db.prepare(`SELECT COUNT(*) as c FROM resources WHERE status IN ('published', 'preview')`).get() as {
      c: number;
    }
  ).c;

  const recentActivities = db
    .prepare(`SELECT * FROM audit_logs ORDER BY id DESC LIMIT 12`)
    .all()
    .map((r) => mapAuditLog(r as Record<string, unknown>));

  res.json({
    metrics: {
      totalEnquiries,
      newEnquiries,
      pendingFollowups,
      confirmedAdmissions,
      publishedCourses,
      previewCourses,
      upcomingBatches,
      publishedResources,
    },
    recentActivities,
  });
});

adminRouter.get('/enquiries', (req, res) => {
  const db = getDb();
  const status = String(req.query.status || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let items = db
    .prepare(`SELECT * FROM enquiries ORDER BY id DESC`)
    .all()
    .map((r) => mapEnquiry(r as Record<string, unknown>));

  if (status && status !== 'All') {
    items = items.filter((e) => e.status === status);
  }
  if (search) {
    items = items.filter(
      (e) =>
        e.fullName.toLowerCase().includes(search) ||
        e.referenceCode.toLowerCase().includes(search) ||
        e.mobile.includes(search) ||
        e.email.toLowerCase().includes(search) ||
        e.district.toLowerCase().includes(search)
    );
  }

  res.json({ items });
});

adminRouter.get('/enquiries/export.csv', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const items = db
    .prepare(`SELECT * FROM enquiries ORDER BY id DESC`)
    .all()
    .map((r) => mapEnquiry(r as Record<string, unknown>));

  const headers = [
    'Reference Code',
    'Full Name',
    'Mobile',
    'Email',
    'District',
    'Preferred Exam',
    'Interested Course',
    'Learning Mode',
    'Language',
    'Status',
    'Follow-up Date',
    'Internal Notes',
    'Created At',
  ];

  const rows = items.map((e) =>
    [
      e.referenceCode,
      e.fullName,
      e.mobile,
      e.email,
      e.district,
      e.preferredExam,
      e.interestedCourse,
      e.learningMode,
      e.preferredLanguage,
      e.status,
      e.followUpDate || '',
      e.internalNotes,
      e.createdAt,
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );

  recordAuditLog(
    db,
    req.adminUser!.email,
    'EXPORT_ENQUIRIES_CSV',
    'enquiry',
    'all',
    `Exported ${items.length} enquiry records`
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="vk-ias-enquiries.csv"');
  res.send([headers.map(sanitizeCsvCell).join(','), ...rows].join('\n'));
});

adminRouter.patch('/enquiries/:id', (req: AuthenticatedRequest, res) => {
  const parsed = adminEnquiryUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid enquiry update payload.' });
    return;
  }

  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM enquiries WHERE id = ?`).get(id);
  if (!existing) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }

  db.prepare(
    `UPDATE enquiries
     SET status = ?, internal_notes = ?, follow_up_date = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    parsed.data.status,
    parsed.data.internalNotes || '',
    parsed.data.followUpDate || null,
    id
  );

  db.prepare(
    `INSERT INTO enquiry_followups (enquiry_id, actor_email, note, follow_up_date) VALUES (?, ?, ?, ?)`
  ).run(
    id,
    req.adminUser!.email,
    `Status -> ${parsed.data.status}${parsed.data.internalNotes ? `: ${parsed.data.internalNotes}` : ''}`,
    parsed.data.followUpDate || null
  );

  recordAuditLog(
    db,
    req.adminUser!.email,
    'ENQUIRY_UPDATED',
    'enquiry',
    id,
    `Status set to ${parsed.data.status}`
  );

  const updated = db.prepare(`SELECT * FROM enquiries WHERE id = ?`).get(id) as Record<string, unknown>;
  res.json({ item: mapEnquiry(updated) });
});

adminRouter.get('/courses', (_req, res) => {
  const db = getDb();
  const categories = db
    .prepare(`SELECT * FROM course_categories ORDER BY sort_order ASC`)
    .all()
    .map((r) => mapCategory(r as Record<string, unknown>));

  const courses = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       ORDER BY c.sort_order ASC, c.id DESC`
    )
    .all()
    .map((r) => mapCourse(r as Record<string, unknown>));

  res.json({ categories, courses });
});

adminRouter.post('/courses', (req: AuthenticatedRequest, res) => {
  const parsed = courseUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid course fields.', details: parsed.error.flatten() });
    return;
  }

  const db = getDb();
  const c = parsed.data;
  const existingSlug = db.prepare(`SELECT id FROM courses WHERE slug = ?`).get(c.slug);
  if (existingSlug) {
    res.status(409).json({ error: 'A course with this slug already exists.' });
    return;
  }

  const resInsert = db
    .prepare(
      `INSERT INTO courses (
        category_id, slug, title, title_ta, exam_track, short_description, short_description_ta,
        overview, learning_modes_json, languages_json, duration, schedule_summary,
        fee_display, fee_confirmed, assessment_structure, study_materials_summary, mentorship_summary,
        thumbnail_url, brochure_url, status, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      c.categoryId,
      c.slug,
      c.title,
      c.titleTa || '',
      c.examTrack,
      c.shortDescription,
      c.shortDescriptionTa || '',
      c.overview,
      JSON.stringify(c.learningModes),
      JSON.stringify(c.languages),
      c.duration,
      c.scheduleSummary,
      c.feeDisplay || null,
      c.feeConfirmed ? 1 : 0,
      'Periodic objective & descriptive evaluations mapped to course progress.',
      'Modular study materials aligned with syllabus units.',
      'Scheduled mentor reviews and doubt clarification.',
      c.thumbnailUrl,
      c.brochureUrl || null,
      c.status,
      c.featured ? 1 : 0
    );

  const newId = Number(resInsert.lastInsertRowid);
  recordAuditLog(db, req.adminUser!.email, 'COURSE_CREATED', 'course', newId, c.title);

  const created = db
    .prepare(
      `SELECT c.*, cc.slug as category_slug, cc.name as category_name
       FROM courses c JOIN course_categories cc ON cc.id = c.category_id WHERE c.id = ?`
    )
    .get(newId) as Record<string, unknown>;

  res.status(201).json({ item: mapCourse(created) });
});

adminRouter.patch('/courses/:id/status', (req: AuthenticatedRequest, res) => {
  const status = req.body?.status as PublicationStatus;
  if (!allowedStatuses.has(status)) {
    res.status(400).json({ error: 'Invalid publication status.' });
    return;
  }
  const db = getDb();
  const id = Number(req.params.id);
  const info = db.prepare(`UPDATE courses SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Course not found.' });
    return;
  }
  recordAuditLog(db, req.adminUser!.email, 'COURSE_STATUS_CHANGED', 'course', id, `Status -> ${status}`);
  res.json({ ok: true, status });
});

adminRouter.get('/batches', (_req, res) => {
  const db = getDb();
  const items = db
    .prepare(
      `SELECT b.*, c.title as course_title, c.slug as course_slug, cc.slug as category_slug
       FROM batches b
       JOIN courses c ON c.id = b.course_id
       JOIN course_categories cc ON cc.id = c.category_id
       ORDER BY b.commencement_date DESC`
    )
    .all()
    .map((r) => mapBatch(r as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post('/batches', (req: AuthenticatedRequest, res) => {
  const parsed = batchUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid batch configuration.', details: parsed.error.flatten() });
    return;
  }
  const db = getDb();
  const b = parsed.data;
  const result = db
    .prepare(
      `INSERT INTO batches (
        course_id, batch_code, exam_track, commencement_date, timing_ist,
        duration, learning_mode, language, admission_status, brochure_url, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      b.courseId,
      b.batchCode,
      b.examTrack,
      b.commencementDate,
      b.timingIst,
      b.duration,
      b.learningMode,
      b.language,
      b.admissionStatus,
      b.brochureUrl || null,
      b.status
    );

  const newId = Number(result.lastInsertRowid);
  recordAuditLog(db, req.adminUser!.email, 'BATCH_CREATED', 'batch', newId, b.batchCode);
  const created = db
    .prepare(
      `SELECT b.*, c.title as course_title, c.slug as course_slug, cc.slug as category_slug
       FROM batches b JOIN courses c ON c.id = b.course_id JOIN course_categories cc ON cc.id = c.category_id
       WHERE b.id = ?`
    )
    .get(newId) as Record<string, unknown>;
  res.status(201).json({ item: mapBatch(created) });
});

adminRouter.patch('/batches/:id/status', (req: AuthenticatedRequest, res) => {
  const status = req.body?.status as PublicationStatus;
  if (!allowedStatuses.has(status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  const db = getDb();
  const id = Number(req.params.id);
  db.prepare(`UPDATE batches SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, id);
  recordAuditLog(db, req.adminUser!.email, 'BATCH_STATUS_CHANGED', 'batch', id, `Status -> ${status}`);
  res.json({ ok: true });
});

adminRouter.get('/content-hub', (_req, res) => {
  const db = getDb();
  res.json({
    faculty: db.prepare(`SELECT * FROM faculty ORDER BY sort_order ASC`).all().map((r) => mapFaculty(r as Record<string, unknown>)),
    articles: db.prepare(`SELECT * FROM articles ORDER BY published_date DESC`).all().map((r) => mapArticle(r as Record<string, unknown>)),
    resources: db.prepare(`SELECT * FROM resources ORDER BY published_date DESC`).all().map((r) => mapResource(r as Record<string, unknown>)),
    announcements: db.prepare(`SELECT * FROM announcements ORDER BY priority ASC`).all().map((r) => mapAnnouncement(r as Record<string, unknown>)),
    faqs: db.prepare(`SELECT * FROM faqs ORDER BY sort_order ASC`).all().map((r) => mapFaq(r as Record<string, unknown>)),
    results: db.prepare(`SELECT * FROM results ORDER BY id DESC`).all().map((r) => mapResult(r as Record<string, unknown>)),
    testimonials: db.prepare(`SELECT * FROM testimonials ORDER BY id DESC`).all().map((r) => mapTestimonial(r as Record<string, unknown>)),
    media: db.prepare(`SELECT * FROM media ORDER BY id DESC`).all(),
    auditLogs: db.prepare(`SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50`).all().map((r) => mapAuditLog(r as Record<string, unknown>)),
  });
});

adminRouter.patch('/entity/:table/:id/status', (req: AuthenticatedRequest, res) => {
  const table = String(req.params.table);
  const id = String(req.params.id);
  const status = req.body?.status as PublicationStatus;
  const allowedTables = new Set([
    'articles',
    'resources',
    'announcements',
    'faqs',
    'faculty',
    'results',
    'testimonials',
    'test_series',
  ]);
  if (!allowedTables.has(table) || !allowedStatuses.has(status)) {
    res.status(400).json({ error: 'Invalid table or status.' });
    return;
  }

  const db = getDb();
  // Prevent publishing unverified faculty or results without explicit verification flag
  if ((table === 'faculty' || table === 'results') && status === 'published') {
    const row = db.prepare(`SELECT is_verified FROM ${table} WHERE id = ?`).get(Number(id)) as
      | { is_verified: number }
      | undefined;
    if (!row || row.is_verified !== 1) {
      res.status(400).json({ error: 'Record must be verified before public publication.' });
      return;
    }
  }

  db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, Number(id));
  recordAuditLog(db, req.adminUser!.email, 'CONTENT_STATUS_CHANGED', table, id, `Status -> ${status}`);
  res.json({ ok: true });
});

adminRouter.get('/settings', (_req, res) => {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM website_settings WHERE id = 1`).get() as Record<string, unknown>;
  res.json({ settings: mapWebsiteSettings(row) });
});

adminRouter.put('/settings', (req: AuthenticatedRequest, res) => {
  const parsed = websiteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid settings input.', details: parsed.error.flatten() });
    return;
  }

  const db = getDb();
  const s = parsed.data;
  db.prepare(`
    UPDATE website_settings SET
      academy_name = ?,
      tagline = ?,
      alternative_headline = ?,
      phone = ?,
      whatsapp_number = ?,
      email = ?,
      address = ?,
      office_hours = ?,
      map_embed_url = ?,
      social_links_json = ?,
      counselling_is_free = ?,
      publication_mode = ?,
      preview_banner_text = ?,
      global_seo_title = ?,
      global_seo_description = ?,
      disclaimer_text = ?,
      feature_flags_json = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
    s.academyName,
    s.tagline,
    s.alternativeHeadline,
    s.phone || null,
    s.whatsappNumber || null,
    s.email || null,
    s.address || null,
    s.officeHours || null,
    s.mapEmbedUrl || null,
    JSON.stringify(s.socialLinks || {}),
    s.counsellingIsFree ? 1 : 0,
    s.publicationMode,
    s.previewBannerText,
    s.globalSeoTitle,
    s.globalSeoDescription,
    s.disclaimerText,
    JSON.stringify(s.featureFlags)
  );

  recordAuditLog(
    db,
    req.adminUser!.email,
    'SETTINGS_UPDATED',
    'website_settings',
    1,
    `Publication mode: ${s.publicationMode}`
  );

  const row = db.prepare(`SELECT * FROM website_settings WHERE id = 1`).get() as Record<string, unknown>;
  res.json({ settings: mapWebsiteSettings(row) });
});
