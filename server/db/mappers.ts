import type {
  AcademicResource,
  Announcement,
  Article,
  AuditLogEntry,
  Batch,
  Course,
  CourseCategory,
  CourseModuleItem,
  EnquiryRecord,
  FacultyMember,
  FaqEntry,
  FeatureFlags,
  PublicationStatus,
  StudentResult,
  Testimonial,
  WebsiteSettings,
} from '../../shared/types.js';

type Row = Record<string, unknown>;

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapWebsiteSettings(row: Row): WebsiteSettings {
  const defaultFlags: FeatureFlags = {
    courses: true,
    testSeries: true,
    upcomingBatches: true,
    currentAffairs: true,
    studyMaterials: true,
    previousYearPapers: true,
    freeResources: true,
    admissions: true,
    blog: true,
    faq: true,
    facultyPage: false,
    resultsPage: false,
    testimonialsSection: false,
    bilingualTamil: true,
    studentPortalButton: false,
  };

  return {
    id: Number(row.id),
    academyName: String(row.academy_name),
    tagline: String(row.tagline),
    alternativeHeadline: String(row.alternative_headline),
    phone: row.phone ? String(row.phone) : null,
    whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : null,
    email: row.email ? String(row.email) : null,
    address: row.address ? String(row.address) : null,
    officeHours: row.office_hours ? String(row.office_hours) : null,
    mapEmbedUrl: row.map_embed_url ? String(row.map_embed_url) : null,
    socialLinks: safeJsonParse(row.social_links_json, {}),
    counsellingIsFree: Boolean(row.counselling_is_free),
    publicationMode: row.publication_mode === 'production' ? 'production' : 'preview',
    previewBannerText: String(row.preview_banner_text),
    globalSeoTitle: String(row.global_seo_title),
    globalSeoDescription: String(row.global_seo_description),
    disclaimerText: String(row.disclaimer_text),
    featureFlags: { ...defaultFlags, ...safeJsonParse<Partial<FeatureFlags>>(row.feature_flags_json, {}) },
    updatedAt: String(row.updated_at),
  };
}

export function mapCategory(row: Row): CourseCategory {
  return {
    id: Number(row.id),
    name: String(row.name),
    nameTa: row.name_ta ? String(row.name_ta) : '',
    slug: String(row.slug),
    examTrack: row.exam_track as CourseCategory['examTrack'],
    description: String(row.description),
    descriptionTa: row.description_ta ? String(row.description_ta) : '',
    sortOrder: Number(row.sort_order),
    status: row.status as PublicationStatus,
  };
}

export function mapCourseModule(row: Row): CourseModuleItem {
  return {
    id: Number(row.id),
    courseId: Number(row.course_id),
    title: String(row.title),
    titleTa: row.title_ta ? String(row.title_ta) : '',
    subjectArea: String(row.subject_area),
    hoursEstimate: row.hours_estimate ? String(row.hours_estimate) : '',
    topics: safeJsonParse<string[]>(row.topics_json, []),
    sortOrder: Number(row.sort_order),
  };
}

export function mapCourse(row: Row, modules?: CourseModuleItem[]): Course {
  return {
    id: Number(row.id),
    categoryId: Number(row.category_id),
    categorySlug: String(row.category_slug || ''),
    categoryName: String(row.category_name || ''),
    slug: String(row.slug),
    title: String(row.title),
    titleTa: row.title_ta ? String(row.title_ta) : '',
    examTrack: row.exam_track as Course['examTrack'],
    shortDescription: String(row.short_description),
    shortDescriptionTa: row.short_description_ta ? String(row.short_description_ta) : '',
    overview: String(row.overview),
    whoShouldJoin: safeJsonParse<string[]>(row.who_should_join_json, []),
    learningObjectives: safeJsonParse<string[]>(row.learning_objectives_json, []),
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    learningModes: safeJsonParse(row.learning_modes_json, []),
    languages: safeJsonParse(row.languages_json, []),
    duration: String(row.duration),
    scheduleSummary: String(row.schedule_summary),
    feeDisplay: row.fee_display ? String(row.fee_display) : null,
    feeConfirmed: Boolean(row.fee_confirmed),
    assessmentStructure: String(row.assessment_structure),
    studyMaterialsSummary: String(row.study_materials_summary),
    mentorshipSummary: String(row.mentorship_summary),
    admissionProcessSteps: safeJsonParse<string[]>(row.admission_process_json, []),
    thumbnailUrl: String(row.thumbnail_url),
    brochureUrl: row.brochure_url ? String(row.brochure_url) : null,
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    faqs: safeJsonParse(row.faqs_json, []),
    modules,
    status: row.status as PublicationStatus,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapBatch(row: Row): Batch {
  return {
    id: Number(row.id),
    courseId: Number(row.course_id),
    courseTitle: String(row.course_title || ''),
    courseSlug: String(row.course_slug || ''),
    categorySlug: String(row.category_slug || ''),
    batchCode: String(row.batch_code),
    examTrack: row.exam_track as Batch['examTrack'],
    commencementDate: String(row.commencement_date),
    timingIst: String(row.timing_ist),
    duration: String(row.duration),
    learningMode: row.learning_mode as Batch['learningMode'],
    language: row.language as Batch['language'],
    admissionStatus: row.admission_status as Batch['admissionStatus'],
    brochureUrl: row.brochure_url ? String(row.brochure_url) : null,
    status: row.status as PublicationStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapFaculty(row: Row): FacultyMember {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    designation: String(row.designation),
    specialization: String(row.specialization),
    qualifications: String(row.qualifications),
    experienceSummary: String(row.experience_summary),
    bio: String(row.bio),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    isVerified: Boolean(row.is_verified),
    status: row.status as PublicationStatus,
    sortOrder: Number(row.sort_order),
  };
}

export function mapArticle(row: Row): Article {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    kind: row.kind as Article['kind'],
    title: String(row.title),
    titleTa: row.title_ta ? String(row.title_ta) : '',
    category: String(row.category),
    summary: String(row.summary),
    contentMarkdown: String(row.content_markdown),
    officialReferenceNote: row.official_reference_note ? String(row.official_reference_note) : null,
    sourceAttribution: row.source_attribution ? String(row.source_attribution) : null,
    authorName: row.author_name ? String(row.author_name) : null,
    featuredImage: String(row.featured_image),
    readingTimeMinutes: Number(row.reading_time_minutes),
    publishedDate: String(row.published_date),
    updatedDate: String(row.updated_date),
    isFeatured: Boolean(row.is_featured),
    status: row.status as PublicationStatus,
  };
}

export function mapResource(row: Row): AcademicResource {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    resourceType: row.resource_type as AcademicResource['resourceType'],
    examTrack: row.exam_track as AcademicResource['examTrack'],
    subject: String(row.subject),
    year: row.year === null || row.year === undefined ? null : Number(row.year),
    title: String(row.title),
    titleTa: row.title_ta ? String(row.title_ta) : '',
    description: String(row.description),
    sourceAttribution: String(row.source_attribution),
    officialDistinctionNote: String(row.official_distinction_note),
    contentBody: String(row.content_body),
    downloadUrl: row.download_url ? String(row.download_url) : null,
    publishedDate: String(row.published_date),
    status: row.status as PublicationStatus,
  };
}

export function mapResult(row: Row): StudentResult {
  return {
    id: Number(row.id),
    studentName: String(row.student_name),
    examName: String(row.exam_name),
    examYear: Number(row.exam_year),
    rankLabel: String(row.rank_label),
    programmeAttended: String(row.programme_attended),
    achievementNote: String(row.achievement_note),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    isVerified: Boolean(row.is_verified),
    status: row.status as PublicationStatus,
  };
}

export function mapTestimonial(row: Row): Testimonial {
  return {
    id: Number(row.id),
    studentName: String(row.student_name),
    programmeName: String(row.programme_name),
    quote: String(row.quote),
    quoteTa: row.quote_ta ? String(row.quote_ta) : '',
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    videoUrl: row.video_url ? String(row.video_url) : null,
    hasPermission: Boolean(row.has_permission),
    status: row.status as PublicationStatus,
  };
}

export function mapAnnouncement(row: Row): Announcement {
  return {
    id: Number(row.id),
    title: String(row.title),
    titleTa: row.title_ta ? String(row.title_ta) : '',
    linkUrl: String(row.link_url),
    linkLabel: String(row.link_label),
    priority: Number(row.priority),
    status: row.status as PublicationStatus,
    expiresAt: row.expires_at ? String(row.expires_at) : null,
  };
}

export function mapFaq(row: Row): FaqEntry {
  return {
    id: Number(row.id),
    category: String(row.category),
    question: String(row.question),
    questionTa: row.question_ta ? String(row.question_ta) : '',
    answer: String(row.answer),
    answerTa: row.answer_ta ? String(row.answer_ta) : '',
    sortOrder: Number(row.sort_order),
    status: row.status as PublicationStatus,
  };
}

export function mapEnquiry(row: Row): EnquiryRecord {
  return {
    id: Number(row.id),
    referenceCode: String(row.reference_code),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    district: String(row.district),
    preferredExam: String(row.preferred_exam),
    interestedCourse: String(row.interested_course),
    learningMode: String(row.learning_mode),
    preferredLanguage: String(row.preferred_language),
    message: String(row.message),
    consentGiven: Boolean(row.consent_given),
    status: row.status as EnquiryRecord['status'],
    internalNotes: String(row.internal_notes || ''),
    followUpDate: row.follow_up_date ? String(row.follow_up_date) : null,
    sourcePage: String(row.source_page || '/'),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapAuditLog(row: Row): AuditLogEntry {
  return {
    id: Number(row.id),
    actorEmail: String(row.actor_email),
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: String(row.entity_id),
    details: String(row.details || ''),
    createdAt: String(row.created_at),
  };
}

export function getVisibleStatusesClause(publicationMode: 'preview' | 'production'): string {
  return publicationMode === 'production' ? `('published')` : `('published', 'preview')`;
}
