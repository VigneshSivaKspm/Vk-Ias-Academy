import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../utils/auth.js';
import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_BATCHES,
  INITIAL_CATEGORIES,
  INITIAL_COURSES,
  INITIAL_FAQS,
  INITIAL_MEDIA,
  INITIAL_RESOURCES,
  INITIAL_TEST_SERIES,
} from '../../shared/catalogData.js';

export function seedDatabase(db: DatabaseSync): void {
  const roleCount = (db.prepare('SELECT COUNT(*) as cnt FROM roles').get() as { cnt: number }).cnt;
  if (roleCount === 0) {
    db.prepare(`INSERT INTO roles (name, permissions_json) VALUES (?, ?)`).run(
      'admin',
      JSON.stringify(['*'])
    );
    db.prepare(`INSERT INTO roles (name, permissions_json) VALUES (?, ?)`).run(
      'academic_editor',
      JSON.stringify(['courses:write', 'articles:write', 'resources:write', 'enquiries:read'])
    );
  }

  const userCount = (db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
  if (userCount === 0) {
    const adminRole = db.prepare(`SELECT id FROM roles WHERE name = 'admin'`).get() as { id: number };
    const email = process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@vkiasacademy.local';
    const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || 'ChangeMe@VKIAS2026!';
    const fullName = process.env.ADMIN_BOOTSTRAP_NAME || 'Academy Administrator';

    db.prepare(
      `INSERT INTO users (email, full_name, password_hash, role_id) VALUES (?, ?, ?, ?)`
    ).run(email.toLowerCase(), fullName, hashPassword(password), adminRole.id);
  }

  const settingsExists = (
    db.prepare('SELECT COUNT(*) as cnt FROM website_settings WHERE id = 1').get() as { cnt: number }
  ).cnt;

  if (settingsExists === 0) {
    const defaultMode =
      process.env.DEFAULT_PUBLICATION_MODE === 'preview' ? 'preview' : 'production';

    db.prepare(`
      INSERT INTO website_settings (
        id, academy_name, tagline, alternative_headline,
        phone, whatsapp_number, email, address, office_hours, map_embed_url,
        social_links_json, counselling_is_free, publication_mode,
        preview_banner_text, global_seo_title, global_seo_description,
        disclaimer_text, feature_flags_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      DEFAULT_WEBSITE_SETTINGS.academyName,
      DEFAULT_WEBSITE_SETTINGS.tagline,
      DEFAULT_WEBSITE_SETTINGS.alternativeHeadline,
      null,
      null,
      null,
      null,
      null,
      null,
      JSON.stringify({}),
      0,
      defaultMode,
      DEFAULT_WEBSITE_SETTINGS.previewBannerText,
      DEFAULT_WEBSITE_SETTINGS.globalSeoTitle,
      DEFAULT_WEBSITE_SETTINGS.globalSeoDescription,
      DEFAULT_WEBSITE_SETTINGS.disclaimerText,
      JSON.stringify(DEFAULT_WEBSITE_SETTINGS.featureFlags)
    );
  }

  const catCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM course_categories').get() as { cnt: number }
  ).cnt;

  if (catCount > 0) {
    // Keep any existing database synchronized with English-only configuration
    db.prepare(`UPDATE courses SET title_ta = '', short_description_ta = '', languages_json = '["English"]'`).run();
    db.prepare(`UPDATE batches SET language = 'English'`).run();
    db.prepare(`UPDATE announcements SET title_ta = ''`).run();
    db.prepare(`UPDATE faqs SET question_ta = '', answer_ta = ''`).run();

    // One-time migration for existing pre-launch databases to live production mode
    const userVersion = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
    if (userVersion < 1) {
      db.prepare(`UPDATE website_settings SET publication_mode = 'production' WHERE id = 1`).run();
      for (const tbl of [
        'course_categories',
        'courses',
        'batches',
        'test_series',
        'articles',
        'resources',
        'announcements',
        'faqs',
      ]) {
        db.prepare(`UPDATE ${tbl} SET status = 'published' WHERE status = 'preview'`).run();
      }
      db.exec('PRAGMA user_version = 1;');
    }
    return;
  }

  const insertCat = db.prepare(`
    INSERT INTO course_categories (name, name_ta, slug, exam_track, description, description_ta, sort_order, status)
    VALUES (?, '', ?, ?, ?, '', ?, ?)
  `);
  const catIds = new Map<number, number>();
  for (const cat of INITIAL_CATEGORIES) {
    const res = insertCat.run(cat.name, cat.slug, cat.examTrack, cat.description, cat.sortOrder, cat.status);
    catIds.set(cat.id, Number(res.lastInsertRowid));
  }

  const insertCourse = db.prepare(`
    INSERT INTO courses (
      category_id, slug, title, title_ta, exam_track,
      short_description, short_description_ta, overview,
      who_should_join_json, learning_objectives_json, highlights_json,
      learning_modes_json, languages_json, duration, schedule_summary,
      fee_display, fee_confirmed, assessment_structure,
      study_materials_summary, mentorship_summary, admission_process_json,
      thumbnail_url, brochure_url, seo_title, seo_description, faqs_json,
      status, featured, sort_order
    ) VALUES (?, ?, ?, '', ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertModule = db.prepare(`
    INSERT INTO course_modules (course_id, title, title_ta, subject_area, hours_estimate, topics_json, sort_order)
    VALUES (?, ?, '', ?, ?, ?, ?)
  `);

  const courseIds = new Map<number, number>();
  for (const c of INITIAL_COURSES) {
    const dbCatId = catIds.get(c.categoryId) || 1;
    const res = insertCourse.run(
      dbCatId,
      c.slug,
      c.title,
      c.examTrack,
      c.shortDescription,
      c.overview,
      JSON.stringify(c.whoShouldJoin),
      JSON.stringify(c.learningObjectives),
      JSON.stringify(c.highlights),
      JSON.stringify(c.learningModes),
      JSON.stringify(c.languages),
      c.duration,
      c.scheduleSummary,
      c.feeDisplay,
      c.feeConfirmed ? 1 : 0,
      c.assessmentStructure,
      c.studyMaterialsSummary,
      c.mentorshipSummary,
      JSON.stringify(c.admissionProcessSteps),
      c.thumbnailUrl,
      c.brochureUrl,
      c.seoTitle || `${c.title} | VK IAS ACADEMY`,
      c.seoDescription || c.shortDescription,
      JSON.stringify(c.faqs),
      c.status,
      c.featured ? 1 : 0,
      c.sortOrder
    );
    const dbCourseId = Number(res.lastInsertRowid);
    courseIds.set(c.id, dbCourseId);

    for (const mod of c.modules || []) {
      insertModule.run(
        dbCourseId,
        mod.title,
        mod.subjectArea,
        mod.hoursEstimate || '',
        JSON.stringify(mod.topics),
        mod.sortOrder
      );
    }
  }

  const insertBatch = db.prepare(`
    INSERT INTO batches (
      course_id, batch_code, exam_track, commencement_date, timing_ist,
      duration, learning_mode, language, admission_status, brochure_url, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of INITIAL_BATCHES) {
    insertBatch.run(
      courseIds.get(b.courseId) || 1,
      b.batchCode,
      b.examTrack,
      b.commencementDate,
      b.timingIst,
      b.duration,
      b.learningMode,
      b.language,
      b.admissionStatus,
      b.brochureUrl,
      b.status
    );
  }

  const insertTs = db.prepare(`
    INSERT INTO test_series (slug, title, exam_track, tests_count_label, mode, evaluation_summary, schedule_summary, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'published')
  `);
  for (const ts of INITIAL_TEST_SERIES) {
    insertTs.run(
      ts.slug,
      ts.title,
      ts.exam_track,
      ts.tests_count_label,
      ts.mode,
      ts.evaluation_summary,
      ts.schedule_summary
    );
  }

  const insertArticle = db.prepare(`
    INSERT INTO articles (
      slug, kind, title, title_ta, category, summary, content_markdown,
      official_reference_note, source_attribution, author_name, featured_image,
      reading_time_minutes, published_date, updated_date, is_featured, status
    ) VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of INITIAL_ARTICLES) {
    insertArticle.run(
      a.slug,
      a.kind,
      a.title,
      a.category,
      a.summary,
      a.contentMarkdown,
      a.officialReferenceNote,
      a.sourceAttribution,
      a.authorName,
      a.featuredImage,
      a.readingTimeMinutes,
      a.publishedDate,
      a.updatedDate,
      a.isFeatured ? 1 : 0,
      a.status
    );
  }

  const insertResource = db.prepare(`
    INSERT INTO resources (
      slug, resource_type, exam_track, subject, year, title, title_ta,
      description, source_attribution, official_distinction_note,
      content_body, download_url, published_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of INITIAL_RESOURCES) {
    insertResource.run(
      r.slug,
      r.resourceType,
      r.examTrack,
      r.subject,
      r.year,
      r.title,
      r.description,
      r.sourceAttribution,
      r.officialDistinctionNote,
      r.contentBody,
      r.downloadUrl,
      r.publishedDate,
      r.status
    );
  }

  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (title, title_ta, link_url, link_label, priority, status)
    VALUES (?, '', ?, ?, ?, ?)
  `);
  for (const ann of INITIAL_ANNOUNCEMENTS) {
    insertAnnouncement.run(ann.title, ann.linkUrl, ann.linkLabel, ann.priority, ann.status);
  }

  const insertFaq = db.prepare(`
    INSERT INTO faqs (category, question, question_ta, answer, answer_ta, sort_order, status)
    VALUES (?, ?, '', ?, '', ?, ?)
  `);
  for (const f of INITIAL_FAQS) {
    insertFaq.run(f.category, f.question, f.answer, f.sortOrder, f.status);
  }

  const insertMedia = db.prepare(
    `INSERT INTO media (title, url, alt_text, category, mime_type) VALUES (?, ?, ?, ?, ?)`
  );
  for (const m of INITIAL_MEDIA) {
    insertMedia.run(m.title, m.url, m.altText, m.category, m.mimeType);
  }
  db.exec('PRAGMA user_version = 1;');
}
