export type PublicationStatus = 'draft' | 'preview' | 'published' | 'archived';

export type ExamTrack = 'UPSC' | 'TNPSC' | 'Integrated' | 'Test Series';

export type LearningMode =
  | 'Classroom'
  | 'Live Online'
  | 'Recorded'
  | 'Weekend'
  | 'Evening';

export type InstructionLanguage = 'English' | 'Tamil' | 'Bilingual';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Follow-up Scheduled'
  | 'Interested'
  | 'Admission Confirmed'
  | 'Closed';

export interface FeatureFlags {
  courses: boolean;
  testSeries: boolean;
  upcomingBatches: boolean;
  currentAffairs: boolean;
  studyMaterials: boolean;
  previousYearPapers: boolean;
  freeResources: boolean;
  admissions: boolean;
  blog: boolean;
  faq: boolean;
  facultyPage: boolean;
  resultsPage: boolean;
  testimonialsSection: boolean;
  bilingualTamil: boolean;
  studentPortalButton: boolean;
}

export interface SocialLinks {
  youtube?: string;
  instagram?: string;
  telegram?: string;
  linkedin?: string;
  x?: string;
}

export interface WebsiteSettings {
  id: number;
  academyName: string;
  tagline: string;
  alternativeHeadline: string;
  phone: string | null;
  whatsappNumber: string | null;
  email: string | null;
  address: string | null;
  officeHours: string | null;
  mapEmbedUrl: string | null;
  socialLinks: SocialLinks;
  counsellingIsFree: boolean;
  publicationMode: 'preview' | 'production';
  previewBannerText: string;
  globalSeoTitle: string;
  globalSeoDescription: string;
  disclaimerText: string;
  featureFlags: FeatureFlags;
  updatedAt: string;
}

export interface CourseCategory {
  id: number;
  name: string;
  nameTa?: string;
  slug: string;
  examTrack: ExamTrack;
  description: string;
  descriptionTa?: string;
  sortOrder: number;
  status: PublicationStatus;
}

export interface CourseModuleItem {
  id: number;
  courseId: number;
  title: string;
  titleTa?: string;
  subjectArea: string;
  hoursEstimate?: string;
  topics: string[];
  sortOrder: number;
}

export interface CourseFaqItem {
  question: string;
  answer: string;
}

export interface Course {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  slug: string;
  title: string;
  titleTa?: string;
  examTrack: ExamTrack;
  shortDescription: string;
  shortDescriptionTa?: string;
  overview: string;
  whoShouldJoin: string[];
  learningObjectives: string[];
  highlights: string[];
  learningModes: LearningMode[];
  languages: InstructionLanguage[];
  duration: string;
  scheduleSummary: string;
  feeDisplay: string | null;
  feeConfirmed: boolean;
  assessmentStructure: string;
  studyMaterialsSummary: string;
  mentorshipSummary: string;
  admissionProcessSteps: string[];
  thumbnailUrl: string;
  brochureUrl: string | null;
  seoTitle?: string;
  seoDescription?: string;
  faqs: CourseFaqItem[];
  modules?: CourseModuleItem[];
  status: PublicationStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Batch {
  id: number;
  courseId: number;
  courseTitle: string;
  courseSlug: string;
  categorySlug: string;
  batchCode: string;
  examTrack: ExamTrack;
  commencementDate: string; // YYYY-MM-DD (IST calendar date)
  timingIst: string;
  duration: string;
  learningMode: LearningMode;
  language: InstructionLanguage;
  admissionStatus: 'Admissions Open' | 'Upcoming' | 'Enquiry Open' | 'Closed';
  brochureUrl: string | null;
  status: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FacultyMember {
  id: number;
  slug: string;
  name: string;
  designation: string;
  specialization: string;
  qualifications: string;
  experienceSummary: string;
  bio: string;
  photoUrl: string | null;
  isVerified: boolean;
  status: PublicationStatus;
  sortOrder: number;
}

export interface Article {
  id: number;
  slug: string;
  kind: 'current-affairs' | 'blog';
  title: string;
  titleTa?: string;
  category: string;
  summary: string;
  contentMarkdown: string;
  officialReferenceNote: string | null;
  sourceAttribution: string | null;
  authorName: string | null;
  featuredImage: string;
  readingTimeMinutes: number;
  publishedDate: string;
  updatedDate: string;
  isFeatured: boolean;
  status: PublicationStatus;
}

export interface AcademicResource {
  id: number;
  slug: string;
  resourceType: 'study-material' | 'pyq' | 'syllabus' | 'answer-writing' | 'free-guide';
  examTrack: ExamTrack;
  subject: string;
  year: number | null;
  title: string;
  titleTa?: string;
  description: string;
  sourceAttribution: string;
  officialDistinctionNote: string;
  contentBody: string;
  downloadUrl: string | null;
  publishedDate: string;
  status: PublicationStatus;
}

export interface StudentResult {
  id: number;
  studentName: string;
  examName: string;
  examYear: number;
  rankLabel: string;
  programmeAttended: string;
  achievementNote: string;
  photoUrl: string | null;
  isVerified: boolean;
  status: PublicationStatus;
}

export interface Testimonial {
  id: number;
  studentName: string;
  programmeName: string;
  quote: string;
  quoteTa?: string;
  photoUrl: string | null;
  videoUrl: string | null;
  hasPermission: boolean;
  status: PublicationStatus;
}

export interface Announcement {
  id: number;
  title: string;
  titleTa?: string;
  linkUrl: string;
  linkLabel: string;
  priority: number;
  status: PublicationStatus;
  expiresAt: string | null;
}

export interface FaqEntry {
  id: number;
  category: string;
  question: string;
  questionTa?: string;
  answer: string;
  answerTa?: string;
  sortOrder: number;
  status: PublicationStatus;
}

export interface EnquiryRecord {
  id: number;
  referenceCode: string;
  fullName: string;
  mobile: string;
  email: string;
  district: string;
  preferredExam: string;
  interestedCourse: string;
  learningMode: string;
  preferredLanguage: string;
  message: string;
  consentGiven: boolean;
  status: EnquiryStatus;
  internalNotes: string;
  followUpDate: string | null;
  sourcePage: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface PublicSiteBootstrap {
  settings: WebsiteSettings;
  announcements: Announcement[];
  categories: CourseCategory[];
  courses: Course[];
  batches: Batch[];
  faculty: FacultyMember[];
  articles: Article[];
  resources: AcademicResource[];
  results: StudentResult[];
  testimonials: Testimonial[];
  faqs: FaqEntry[];
}
