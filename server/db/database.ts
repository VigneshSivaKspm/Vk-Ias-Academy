import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: DatabaseSync | null = null;

export function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH || './data/vk_ias_academy.db';
  return path.resolve(process.cwd(), configured);
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath = getDatabasePath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  initializeSchema(db);
  dbInstance = db;
  return db;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      permissions_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role_id INTEGER NOT NULL REFERENCES roles(id),
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      academy_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      alternative_headline TEXT NOT NULL,
      phone TEXT,
      whatsapp_number TEXT,
      email TEXT,
      address TEXT,
      office_hours TEXT,
      map_embed_url TEXT,
      social_links_json TEXT NOT NULL DEFAULT '{}',
      counselling_is_free INTEGER NOT NULL DEFAULT 0,
      publication_mode TEXT NOT NULL DEFAULT 'preview' CHECK (publication_mode IN ('preview', 'production')),
      preview_banner_text TEXT NOT NULL,
      global_seo_title TEXT NOT NULL,
      global_seo_description TEXT NOT NULL,
      disclaimer_text TEXT NOT NULL,
      feature_flags_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_ta TEXT NOT NULL DEFAULT '',
      slug TEXT NOT NULL UNIQUE,
      exam_track TEXT NOT NULL,
      description TEXT NOT NULL,
      description_ta TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES course_categories(id),
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      exam_track TEXT NOT NULL,
      short_description TEXT NOT NULL,
      short_description_ta TEXT NOT NULL DEFAULT '',
      overview TEXT NOT NULL,
      who_should_join_json TEXT NOT NULL DEFAULT '[]',
      learning_objectives_json TEXT NOT NULL DEFAULT '[]',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      learning_modes_json TEXT NOT NULL DEFAULT '[]',
      languages_json TEXT NOT NULL DEFAULT '[]',
      duration TEXT NOT NULL,
      schedule_summary TEXT NOT NULL,
      fee_display TEXT,
      fee_confirmed INTEGER NOT NULL DEFAULT 0,
      assessment_structure TEXT NOT NULL,
      study_materials_summary TEXT NOT NULL,
      mentorship_summary TEXT NOT NULL,
      admission_process_json TEXT NOT NULL DEFAULT '[]',
      thumbnail_url TEXT NOT NULL,
      brochure_url TEXT,
      seo_title TEXT,
      seo_description TEXT,
      faqs_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived')),
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      subject_area TEXT NOT NULL,
      hours_estimate TEXT NOT NULL DEFAULT '',
      topics_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      batch_code TEXT NOT NULL UNIQUE,
      exam_track TEXT NOT NULL,
      commencement_date TEXT NOT NULL,
      timing_ist TEXT NOT NULL,
      duration TEXT NOT NULL,
      learning_mode TEXT NOT NULL,
      language TEXT NOT NULL,
      admission_status TEXT NOT NULL DEFAULT 'Enquiry Open',
      brochure_url TEXT,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faculty (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      specialization TEXT NOT NULL,
      qualifications TEXT NOT NULL,
      experience_summary TEXT NOT NULL,
      bio TEXT NOT NULL,
      photo_url TEXT,
      is_verified INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'archived')),
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS course_faculty (
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      faculty_id INTEGER NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
      PRIMARY KEY (course_id, faculty_id)
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      district TEXT NOT NULL,
      preferred_exam TEXT NOT NULL,
      interested_course TEXT NOT NULL,
      learning_mode TEXT NOT NULL,
      preferred_language TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      consent_given INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Follow-up Scheduled', 'Interested', 'Admission Confirmed', 'Closed')),
      internal_notes TEXT NOT NULL DEFAULT '',
      follow_up_date TEXT,
      source_page TEXT NOT NULL DEFAULT '/',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiry_followups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enquiry_id INTEGER NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
      actor_email TEXT NOT NULL,
      note TEXT NOT NULL,
      follow_up_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS test_series (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      exam_track TEXT NOT NULL,
      tests_count_label TEXT NOT NULL,
      mode TEXT NOT NULL,
      evaluation_summary TEXT NOT NULL,
      schedule_summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL CHECK (kind IN ('current-affairs', 'blog')),
      title TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      content_markdown TEXT NOT NULL,
      official_reference_note TEXT,
      source_attribution TEXT,
      author_name TEXT,
      featured_image TEXT NOT NULL,
      reading_time_minutes INTEGER NOT NULL DEFAULT 5,
      published_date TEXT NOT NULL,
      updated_date TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      resource_type TEXT NOT NULL CHECK (resource_type IN ('study-material', 'pyq', 'syllabus', 'answer-writing', 'free-guide')),
      exam_track TEXT NOT NULL,
      subject TEXT NOT NULL,
      year INTEGER,
      title TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      source_attribution TEXT NOT NULL,
      official_distinction_note TEXT NOT NULL,
      content_body TEXT NOT NULL,
      download_url TEXT,
      published_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      alt_text TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'editorial',
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      exam_name TEXT NOT NULL,
      exam_year INTEGER NOT NULL,
      rank_label TEXT NOT NULL,
      programme_attended TEXT NOT NULL,
      achievement_note TEXT NOT NULL,
      photo_url TEXT,
      is_verified INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      programme_name TEXT NOT NULL,
      quote TEXT NOT NULL,
      quote_ta TEXT NOT NULL DEFAULT '',
      photo_url TEXT,
      video_url TEXT,
      has_permission INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL,
      link_label TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived')),
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      question_ta TEXT NOT NULL DEFAULT '',
      answer TEXT NOT NULL,
      answer_ta TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('draft', 'preview', 'published', 'archived'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);
    CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
    CREATE INDEX IF NOT EXISTS idx_batches_date ON batches(commencement_date);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_enquiries_ref ON enquiries(reference_code);
    CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
    CREATE INDEX IF NOT EXISTS idx_articles_kind ON articles(kind);
    CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(resource_type);
  `);
}
