import { z } from 'zod';

const sanitize = (val: string) =>
  Array.from(val)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code === 10 || code === 13 || (code >= 32 && code !== 127);
    })
    .join('');

const cleanString = (max: number, min = 0) => {
  let schema = z.string().trim().max(max);
  if (min > 0) schema = schema.min(min);
  return schema.transform(sanitize);
};

export const enquirySubmissionSchema = z.object({
  fullName: cleanString(100, 2),
  mobile: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ''))
    .refine((v) => /^(\+91)?[6-9]\d{9}$/.test(v), {
      message: 'Please enter a valid 10-digit Indian mobile number.',
    }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: 'Please enter a valid email address.' })
    .max(150),
  district: cleanString(80, 2),
  preferredExam: z.enum([
    'UPSC CSE',
    'TNPSC Group I',
    'TNPSC Group II / IIA',
    'TNPSC Group IV / VAO',
    'Integrated UPSC + TNPSC',
    'Test Series / Mentorship',
  ]),
  interestedCourse: cleanString(160, 2),
  learningMode: z.enum(['Classroom', 'Live Online', 'Recorded', 'Weekend', 'Evening', 'Undecided']),
  preferredLanguage: z.enum(['English', 'Tamil', 'Bilingual (English & Tamil)']),
  message: cleanString(1000).optional().default(''),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: 'Consent is required so our academic team can respond to your enquiry.',
  }),
  sourcePage: cleanString(120).optional().default('/'),
  websiteTrap: z.string().optional().default(''),
});

export type EnquirySubmissionInput = z.infer<typeof enquirySubmissionSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Valid administrator email is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum([
    'New',
    'Contacted',
    'Follow-up Scheduled',
    'Interested',
    'Admission Confirmed',
    'Closed',
  ]),
  internalNotes: cleanString(2000).optional().default(''),
  followUpDate: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Follow-up date must be YYYY-MM-DD')
    .nullable()
    .optional(),
});

export const websiteSettingsSchema = z.object({
  academyName: cleanString(120, 2),
  tagline: cleanString(200, 2),
  alternativeHeadline: cleanString(200, 2),
  phone: cleanString(30).nullable().optional(),
  whatsappNumber: cleanString(30).nullable().optional(),
  email: z.union([z.string().trim().email(), z.literal(''), z.null()]).optional(),
  address: cleanString(300).nullable().optional(),
  officeHours: cleanString(160).nullable().optional(),
  mapEmbedUrl: z
    .union([
      z.string().trim().url().refine((u) => u.startsWith('https://www.google.com/maps/embed'), {
        message: 'Only https://www.google.com/maps/embed URLs are permitted.',
      }),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  counsellingIsFree: z.boolean(),
  publicationMode: z.enum(['preview', 'production']),
  previewBannerText: cleanString(300),
  globalSeoTitle: cleanString(140),
  globalSeoDescription: cleanString(320),
  disclaimerText: cleanString(500),
  socialLinks: z
    .object({
      youtube: z.string().trim().max(250).optional(),
      instagram: z.string().trim().max(250).optional(),
      telegram: z.string().trim().max(250).optional(),
      linkedin: z.string().trim().max(250).optional(),
      x: z.string().trim().max(250).optional(),
    })
    .optional(),
  featureFlags: z.object({
    courses: z.boolean(),
    testSeries: z.boolean(),
    upcomingBatches: z.boolean(),
    currentAffairs: z.boolean(),
    studyMaterials: z.boolean(),
    previousYearPapers: z.boolean(),
    freeResources: z.boolean(),
    admissions: z.boolean(),
    blog: z.boolean(),
    faq: z.boolean(),
    facultyPage: z.boolean(),
    resultsPage: z.boolean(),
    testimonialsSection: z.boolean(),
    bilingualTamil: z.boolean(),
    studentPortalButton: z.boolean(),
  }),
});

export const courseUpsertSchema = z.object({
  categoryId: z.number().int().positive(),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .transform(sanitize),
  title: cleanString(160, 3),
  titleTa: cleanString(200).optional().default(''),
  examTrack: z.enum(['UPSC', 'TNPSC', 'Integrated', 'Test Series']),
  shortDescription: cleanString(320, 10),
  shortDescriptionTa: cleanString(400).optional().default(''),
  overview: cleanString(3000, 20),
  learningModes: z.array(z.enum(['Classroom', 'Live Online', 'Recorded', 'Weekend', 'Evening'])).min(1),
  languages: z.array(z.enum(['English', 'Tamil', 'Bilingual'])).min(1),
  duration: cleanString(80, 2),
  scheduleSummary: cleanString(240, 2),
  feeDisplay: cleanString(120).nullable().optional(),
  feeConfirmed: z.boolean().default(false),
  thumbnailUrl: cleanString(300, 1),
  brochureUrl: cleanString(300).nullable().optional(),
  status: z.enum(['draft', 'preview', 'published', 'archived']),
  featured: z.boolean().default(false),
});

export const batchUpsertSchema = z.object({
  courseId: z.number().int().positive(),
  batchCode: cleanString(60, 2),
  examTrack: z.enum(['UPSC', 'TNPSC', 'Integrated', 'Test Series']),
  commencementDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timingIst: cleanString(100, 2),
  duration: cleanString(80, 2),
  learningMode: z.enum(['Classroom', 'Live Online', 'Recorded', 'Weekend', 'Evening']),
  language: z.enum(['English', 'Tamil', 'Bilingual']),
  admissionStatus: z.enum(['Admissions Open', 'Upcoming', 'Enquiry Open', 'Closed']),
  brochureUrl: cleanString(300).nullable().optional(),
  status: z.enum(['draft', 'preview', 'published', 'archived']),
});
