import type {
  AcademicResource,
  Announcement,
  Article,
  Batch,
  Course,
  CourseCategory,
  FaqEntry,
  WebsiteSettings,
} from './types';

export interface TestSeriesOverview {
  id: number;
  slug: string;
  title: string;
  exam_track: string;
  tests_count_label: string;
  mode: string;
  evaluation_summary: string;
  schedule_summary: string;
}

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  id: 1,
  academyName: 'VK IAS ACADEMY',
  tagline: 'Prepare with Purpose. Lead with Confidence.',
  alternativeHeadline: 'Your Ambition. Our Guidance. Your Future.',
  phone: null,
  whatsappNumber: null,
  email: null,
  address: null,
  officeHours: null,
  mapEmbedUrl: null,
  socialLinks: {},
  counsellingIsFree: false,
  publicationMode: 'production',
  previewBannerText:
    'Preview Blueprint Mode: Displaying proposed curriculum architecture. Official contact details, verified faculty, fees, and batch dates will appear once published by academy leadership.',
  globalSeoTitle: 'VK IAS ACADEMY | Structured UPSC & TNPSC Civil Services Preparation',
  globalSeoDescription:
    'Modern civil services preparation academy supporting UPSC CSE and TNPSC aspirants across Tamil Nadu and India through structured mentorship, conceptual clarity and disciplined testing.',
  disclaimerText:
    'VK IAS ACADEMY is an independent private educational preparation institution and has no official affiliation, endorsement, or association with the Union Public Service Commission (UPSC), Tamil Nadu Public Service Commission (TNPSC), or any government body.',
  featureFlags: {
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
    studentPortalButton: false,
  },
  updatedAt: '2026-12-03',
};

export const INITIAL_CATEGORIES: CourseCategory[] = [
  {
    id: 1,
    name: 'UPSC Civil Services Programmes',
    slug: 'upsc',
    examTrack: 'UPSC',
    description:
      'Comprehensive General Studies, CSAT, Optional Subjects, Answer Writing, and Personality Test modules aligned with UPSC CSE stages.',
    sortOrder: 1,
    status: 'published',
  },
  {
    id: 2,
    name: 'TNPSC State Services Programmes',
    slug: 'tnpsc',
    examTrack: 'TNPSC',
    description:
      'Focused preparation for TNPSC Group I, Group II & IIA, Group IV and VAO examinations with structured conceptual coaching.',
    sortOrder: 2,
    status: 'published',
  },
  {
    id: 3,
    name: 'Online & Working Professional Programmes',
    slug: 'online',
    examTrack: 'UPSC',
    description:
      'Live interactive evening, weekend, and structured recorded pathways built for college students and working professionals.',
    sortOrder: 3,
    status: 'published',
  },
  {
    id: 4,
    name: 'Test Series & Evaluation Programmes',
    slug: 'test-series',
    examTrack: 'Test Series',
    description:
      'Prelims objective test cycles and Mains answer-sheet evaluation frameworks with analytical mentor feedback.',
    sortOrder: 4,
    status: 'published',
  },
];

const ts = '2026-12-03';

export const INITIAL_COURSES: Course[] = [
  {
    id: 1,
    categoryId: 1,
    categorySlug: 'upsc',
    categoryName: 'UPSC Civil Services Programmes',
    slug: 'upsc-gs-foundation-programme',
    title: 'UPSC GS Foundation Programme (Prelims cum Mains)',
    examTrack: 'UPSC',
    shortDescription:
      'A structured multi-stage classroom and live-online foundation covering NCERT fundamentals, GS Papers I–IV, Essay, CSAT orientation, and integrated answer writing.',
    overview:
      'Designed for fresh graduates and first-time civil services aspirants seeking a methodical conceptual foundation. The curriculum transitions deliberately from core NCERT textbooks to standard analytical frameworks, linking constitutional, economic, and environmental fundamentals with contemporary national developments.',
    whoShouldJoin: [
      'Final-year undergraduates and recent graduates beginning structured UPSC CSE preparation.',
      'Aspirants transitioning from unorganized self-study to a disciplined syllabus timeline.',
      'Candidates aiming to synchronize Prelims retention with Mains analytical answer writing from Day 1.',
    ],
    learningObjectives: [
      'Master core NCERT concepts across Polity, History, Geography, Economy, and Science.',
      'Develop multi-dimensional Mains answer structuring across GS Papers I, II, III, and IV.',
      'Build current affairs synthesis habits grounded in primary official reports and policy documents.',
      'Cultivate elimination accuracy and time allocation discipline for Prelims GS & CSAT.',
    ],
    highlights: [
      'Foundation NCERT bridge modules before advanced GS units',
      'Integrated Prelims MCQ drills paired with weekly Mains answer practice',
      'Dedicated Ethics (GS-IV) case-study & Essay workshops',
      'Structured study-planner check-ins in IST-scheduled cohorts',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '12 Months Instructional Cycle',
    scheduleSummary: 'Monday to Friday · Structured morning or evening cohorts (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure:
      'Bi-weekly topic-wise Prelims MCQ evaluations, weekly 2-question Mains practice drills, and progressive sectional mock tests mapped to completed syllabus units.',
    studyMaterialsSummary:
      'Curated modular workbooks, syllabus-mapped conceptual handouts, official-source reading guides, and monthly Current Affairs compendiums.',
    mentorshipSummary:
      'Planned periodic academic check-ins focused on timetable adherence, subject-wise weakness diagnosis, and answer-writing rubric progression.',
    admissionProcessSteps: [
      'Submit an Academic Counselling Request specifying your graduation background and target exam year.',
      'Consult with the academic desk to review syllabus alignment and cohort format (Classroom / Live Online).',
      'Confirm seat allocation and batch timing once official cohort dates open.',
    ],
    thumbnailUrl: '/images/course-upsc-foundation.jpg',
    brochureUrl: null,
    seoTitle: 'UPSC GS Foundation Programme (Prelims cum Mains) | VK IAS ACADEMY',
    seoDescription:
      'A structured multi-stage foundation covering NCERT fundamentals, GS Papers I–IV, Essay, CSAT orientation, and integrated answer writing.',
    status: 'published',
    featured: true,
    sortOrder: 1,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 101,
        courseId: 1,
        title: 'Stage I: Conceptual Bridge (NCERT Foundations)',
        subjectArea: 'Core Fundamentals',
        hoursEstimate: '60+ Hours',
        topics: [
          'Indian Constitution at Work',
          'Physical & Indian Geography Basics',
          'Ancient & Medieval Historical Frameworks',
          'Macroeconomic Principles',
        ],
        sortOrder: 1,
      },
      {
        id: 102,
        courseId: 1,
        title: 'Stage II: Indian Polity, Governance & International Relations (GS-II)',
        subjectArea: 'Polity & Governance',
        hoursEstimate: '110+ Hours',
        topics: [
          'Constitutional Framework & Amendments',
          'Parliament, Federalism & Judiciary',
          'Welfare Governance & Statutory Bodies',
          'India & Neighbourhood Diplomacy',
        ],
        sortOrder: 2,
      },
      {
        id: 103,
        courseId: 1,
        title: 'Stage III: Economy, Environment & Science (GS-III)',
        subjectArea: 'Economy & Ecology',
        hoursEstimate: '115+ Hours',
        topics: [
          'Monetary Policy, Fiscal Architecture & Budgeting',
          'Agriculture & Supply Chains',
          'Biodiversity, Climate Conventions & EIA',
          'Emerging Technologies & Internal Security',
        ],
        sortOrder: 3,
      },
      {
        id: 104,
        courseId: 1,
        title: 'Stage IV: History, Society, Ethics & Essay (GS-I & GS-IV)',
        subjectArea: 'Culture & Ethics',
        hoursEstimate: '105+ Hours',
        topics: [
          'Modern Indian National Movement',
          'Post-Independence & Indian Society',
          'Philosophical & Administrative Ethics',
          'Case Study Frameworks & Philosophical Essays',
        ],
        sortOrder: 4,
      },
    ],
    faqs: [
      {
        question: 'Do I need prior humanities knowledge before joining the Foundation Programme?',
        answer:
          'No. The programme opens with structured NCERT bridge modules designed to orient engineering, science, commerce, and humanities graduates equally.',
      },
      {
        question: 'Are course fees finalized publicly on this page?',
        answer:
          'Course fee schedules will be confirmed and published upon official batch launch. You can request academic counselling to receive updates once confirmed.',
      },
    ],
  },
  {
    id: 2,
    categoryId: 1,
    categorySlug: 'upsc',
    categoryName: 'UPSC Civil Services Programmes',
    slug: 'upsc-integrated-prelims-mains',
    title: 'UPSC Integrated Prelims & Mains Programme',
    examTrack: 'UPSC',
    shortDescription:
      'Unified preparation framework connecting Prelims factual precision with Mains analytical depth and continuous current affairs integration.',
    overview:
      'Built for aspirants targeting the upcoming UPSC CSE cycle who want seamless alignment between objective Prelims mastery and descriptive Mains writing without artificial compartmentalization.',
    whoShouldJoin: [
      'Aspirants targeting their first or second full UPSC attempt with 12–14 months horizon.',
      'Candidates who need guided integration between static syllabus and dynamic current issues.',
    ],
    learningObjectives: [
      'Connect static concepts directly to UPSC analytical question themes.',
      'Complete full GS I–IV and Prelims coverage ahead of the pre-exam sprint.',
      'Establish structured weekly revision loops.',
    ],
    highlights: [
      'Synchronized static + current affairs modular timetable',
      'CSAT quantitative & comprehension readiness track',
      'Dedicated Mains test evaluation rubrics',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '14 Months Integrated Track',
    scheduleSummary: 'Weekday Academic Sessions (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure:
      'Weekly objective checkpoints combined with bi-weekly descriptive answer sheets evaluated against UPSC presentation standards.',
    studyMaterialsSummary:
      'Concise subject-wise reference readers, annotated previous year question banks, and policy summary briefs.',
    mentorshipSummary:
      'Structured study audit milestones before Prelims shift and post-Prelims Mains consolidation.',
    admissionProcessSteps: [
      'Complete the online counselling inquiry form.',
      'Review diagnostic readiness guidelines with an academic advisor.',
      'Enroll upon official batch confirmation.',
    ],
    thumbnailUrl: '/images/academy-welcome.jpg',
    brochureUrl: null,
    seoTitle: 'UPSC Integrated Prelims & Mains Programme | VK IAS ACADEMY',
    seoDescription:
      'Unified preparation framework connecting Prelims factual precision with Mains analytical depth.',
    status: 'published',
    featured: true,
    sortOrder: 2,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 201,
        courseId: 2,
        title: 'Integrated Prelims & Mains Static Core',
        subjectArea: 'GS Papers I–III',
        hoursEstimate: '240+ Hours',
        topics: [
          'Constitutional Law & Polity',
          'Modern History & Culture',
          'Macroeconomy & External Sector',
          'Geomorphology & Climatology',
        ],
        sortOrder: 1,
      },
      {
        id: 202,
        courseId: 2,
        title: 'Ethics, Integrity & Essay Craft',
        subjectArea: 'GS Paper IV & Essay',
        hoursEstimate: '75+ Hours',
        topics: [
          'Public Service Values',
          'Emotional Intelligence in Governance',
          'Structured Argumentation for Essays',
        ],
        sortOrder: 2,
      },
    ],
    faqs: [
      {
        question: 'When does the batch shift exclusively toward Prelims revision?',
        answer:
          'Approximately 100 days prior to the UPSC Prelims window, the cohort transitions systematically to full-length objective revision and CSAT drills.',
      },
    ],
  },
  {
    id: 3,
    categoryId: 3,
    categorySlug: 'online',
    categoryName: 'Online & Working Professional Programmes',
    slug: 'upsc-online-evening-programme',
    title: 'UPSC Online Evening Programme (Working Professionals & Students)',
    examTrack: 'UPSC',
    shortDescription:
      'Live interactive weekday evening sessions (IST) paired with structured weekend revision and recorded access for working professionals and college students.',
    overview:
      'Inspired by the scheduling realities of working engineers, corporate analysts, educators, and university undergraduates, this programme delivers full UPSC GS + CSAT structure in distraction-free evening IST slots with flexible recorded catch-up.',
    whoShouldJoin: [
      'Full-time working professionals balancing 9-to-6 careers alongside UPSC preparation.',
      'Undergraduate students wanting disciplined evening preparation without relocating.',
      'Aspirants across Tamil Nadu and India seeking high-touch live academic instruction online.',
    ],
    learningObjectives: [
      'Sustain steady 2.5–3 hour daily study velocity without burnout.',
      'Cover complete GS Prelims & Mains syllabus on a predictable annual calendar.',
      'Access high-clarity digital workbooks and live doubt resolution.',
    ],
    highlights: [
      'Live evening classes scheduled cleanly at 7:00 PM – 9:30 PM IST',
      'Structured weekend consolidation & answer-writing clinics',
      'Curated digital study notes tailored for concise evening revision',
      'On-demand session archives for shift or exam conflicts',
    ],
    learningModes: ['Live Online', 'Evening', 'Recorded'],
    languages: ['English'],
    duration: '12 Months Live + Extended Revision Access',
    scheduleSummary: 'Monday to Friday · 7:00 PM – 9:30 PM IST + Saturday Practice Clinic',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure:
      'Online weekly MCQ benchmarks, digital Mains answer upload with annotated review, and monthly progress tracking.',
    studyMaterialsSummary:
      'Downloadable modular PDF workbooks, current affairs weekly capsules, and micro-syllabus checklists.',
    mentorshipSummary:
      'Dedicated working-professional study timetable customization and weekend doubt-clearing rooms.',
    admissionProcessSteps: [
      'Request evening batch counselling via the admission form.',
      'Receive timetable compatibility check and sample study schedule.',
      'Complete registration once cohort intake opens.',
    ],
    thumbnailUrl: '/images/course-online-learning.svg',
    brochureUrl: null,
    seoTitle: 'UPSC Online Evening Programme | VK IAS ACADEMY',
    seoDescription:
      'Live interactive weekday evening sessions (IST) paired with structured weekend revision for working professionals.',
    status: 'published',
    featured: true,
    sortOrder: 3,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 301,
        courseId: 3,
        title: 'Evening Core: Polity, Economy & Modern History',
        subjectArea: 'Foundation Pillars',
        hoursEstimate: '180+ Hours',
        topics: [
          'High-Yield Polity Articles & Judgments',
          'Fiscal Policy & Banking Architecture',
          'Freedom Struggle Chronology',
        ],
        sortOrder: 1,
      },
      {
        id: 302,
        courseId: 3,
        title: 'Weekend Synthesis: Geography, Environment, CSAT & Answer Writing',
        subjectArea: 'Applied & Analytical',
        hoursEstimate: '140+ Hours',
        topics: [
          'Indian Physiography & Monsoon Dynamics',
          'Biodiversity & Climate Action',
          'Weekend 2-Hour Answer Writing Lab',
        ],
        sortOrder: 2,
      },
    ],
    faqs: [
      {
        question: 'What happens if work commitments cause me to miss a live evening class?',
        answer:
          'Structured session recordings and class handouts remain accessible inside the planned online schedule so you can catch up over the weekend.',
      },
    ],
  },
  {
    id: 4,
    categoryId: 2,
    categorySlug: 'tnpsc',
    categoryName: 'TNPSC State Services Programmes',
    slug: 'tnpsc-group-1-comprehensive',
    title: 'TNPSC Group I Comprehensive Programme (Prelims, Mains & Interview)',
    examTrack: 'TNPSC',
    shortDescription:
      'End-to-end preparation tailored to the Tamil Nadu Public Service Commission Group I syllabus including Unit 8, Unit 9, and descriptive Mains papers.',
    overview:
      'Crafted specifically for aspirants targeting Deputy Collector, DSP, and Group I state administrative services in Tamil Nadu. Combines deep coverage of Samacheer Kalvi fundamentals, socio-political heritage (Unit 8), Development Administration in Tamil Nadu (Unit 9), and descriptive Mains writing.',
    whoShouldJoin: [
      'Graduates across Tamil Nadu preparing seriously for TNPSC Group I administrative cadres.',
      'Aspirants seeking clear structured instruction in English medium.',
    ],
    learningObjectives: [
      'Build mastery over TNPSC Units 1–10 and Tamil Nadu specific administrative frameworks.',
      'Practice structured descriptive answers tailored to TNPSC Mains Paper I, II, III & IV.',
      'Strengthen aptitude & mental ability for high Prelims cut-off margins.',
    ],
    highlights: [
      'Dedicated deep-dive modules for Unit 8 & Unit 9 (TN Administration)',
      'Samacheer Kalvi structured revision guides paired with reference volumes',
      'Compulsory Eligibility & Mains descriptive workshops',
    ],
    learningModes: ['Classroom', 'Live Online', 'Weekend'],
    languages: ['English'],
    duration: '10 Months Instructional Programme',
    scheduleSummary: 'Morning Classroom & Live Online Cohorts (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure:
      'Unit-wise objective tests aligned to TNPSC patterns, full-length 200-question OMR simulations, and Mains descriptive evaluation.',
    studyMaterialsSummary:
      'Unit-wise compiled notes incorporating Samacheer textbooks and Tamil Nadu Budget/Policy highlights.',
    mentorshipSummary:
      'Guided study pacing from Prelims factual consolidation to Mains descriptive presentation.',
    admissionProcessSteps: [
      'Submit an enquiry selecting TNPSC Group I.',
      'Discuss study baseline with our TNPSC academic team.',
      'Confirm batch enrollment upon official commencement announcement.',
    ],
    thumbnailUrl: '/images/course-tnpsc.svg',
    brochureUrl: null,
    seoTitle: 'TNPSC Group I Comprehensive Programme | VK IAS ACADEMY',
    seoDescription:
      'End-to-end preparation tailored to the TNPSC Group I syllabus including Unit 8, Unit 9, and descriptive Mains papers.',
    status: 'published',
    featured: true,
    sortOrder: 4,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 401,
        courseId: 4,
        title: 'TNPSC Prelims Units I–VII & Aptitude Mastery',
        subjectArea: 'Core GS & Mental Ability',
        hoursEstimate: '150+ Hours',
        topics: [
          'General Science & Current Events',
          'Indian Polity & Geography',
          'Indian Economy & National Movement',
          'Aptitude & Mental Ability Drills',
        ],
        sortOrder: 1,
      },
      {
        id: 402,
        courseId: 4,
        title: 'Unit 8 & Unit 9: Heritage & Development Administration in Tamil Nadu',
        subjectArea: 'State Focus',
        hoursEstimate: '95+ Hours',
        topics: [
          'Heritage, Literature & Ethical Administrative Texts',
          'Social Justice & Reform Movements',
          'E-Governance, Welfare Schemes & Industrial Growth of Tamil Nadu',
        ],
        sortOrder: 2,
      },
      {
        id: 403,
        courseId: 4,
        title: 'Group I Descriptive Mains Preparation',
        subjectArea: 'Mains Writing',
        hoursEstimate: '110+ Hours',
        topics: [
          'Modern History & State Culture',
          'Social Issues & Governance',
          'Indian Administration & Economic Development',
        ],
        sortOrder: 3,
      },
    ],
    faqs: [
      {
        question: 'Does the course include Unit 8 and Unit 9 coverage?',
        answer:
          'Yes. Dedicated instructional modules cover all syllabus units including Unit 8 and Unit 9 alongside Samacheer Kalvi mapping.',
      },
    ],
  },
  {
    id: 5,
    categoryId: 2,
    categorySlug: 'tnpsc',
    categoryName: 'TNPSC State Services Programmes',
    slug: 'tnpsc-group-2-2a-foundation',
    title: 'TNPSC Group II & IIA Integrated Foundation',
    examTrack: 'TNPSC',
    shortDescription:
      'Structured classroom and online preparation covering Prelims, General English, General Studies, and Group II Mains written expression.',
    overview:
      'Designed in alignment with updated TNPSC Group II and IIA examination patterns, focusing strongly on high-scoring General Studies, General English precision, and structured Mains answer formatting.',
    whoShouldJoin: [
      'Graduates preparing for Sub-Registrar, Municipal Commissioner, Assistant Section Officer, and Group IIA cadres.',
    ],
    learningObjectives: [
      'Achieve high accuracy across General Studies, General English, and Aptitude papers.',
      'Build concise written competence for descriptive Group II Mains tasks.',
    ],
    highlights: [
      'Comprehensive General English & General Studies orientation',
      'Line-by-line Samacheer textbook conceptual mapping',
      'Timed OMR & Mains answer practice tests',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '8 Months',
    scheduleSummary: 'Morning & Weekend Schedules (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Sectional tests, full mock Prelims papers, and written evaluation checkpoints.',
    studyMaterialsSummary: 'Samacheer-aligned study booklets and topic-wise practice question sheets.',
    mentorshipSummary: 'Scheduled doubt resolution and study roadmap check-ins.',
    admissionProcessSteps: [
      'Request academic counselling.',
      'Select preferred schedule.',
      'Complete confirmation once dates open.',
    ],
    thumbnailUrl: '/images/course-tnpsc.svg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 5,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 501,
        courseId: 5,
        title: 'General English & Core General Studies',
        subjectArea: 'Group II Prelims',
        hoursEstimate: '160+ Hours',
        topics: [
          'General English Grammar & Literature',
          'Indian Polity & Economy',
          'Unit 8 & Unit 9 Foundations',
        ],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
  {
    id: 6,
    categoryId: 2,
    categorySlug: 'tnpsc',
    categoryName: 'TNPSC State Services Programmes',
    slug: 'tnpsc-group-4-vao-intensive',
    title: 'TNPSC Group IV & VAO Intensive Foundation',
    examTrack: 'TNPSC',
    shortDescription:
      'Focused syllabus coverage from 6th–12th Samacheer fundamentals, General Studies, and Mental Ability speed drills.',
    overview:
      'A high-discipline preparation track dedicated to accuracy and recall across all 200 objective questions of TNPSC Group IV & VAO.',
    whoShouldJoin: [
      'SSLC, HSC, and degree holders targeting Group IV / Village Administrative Officer services.',
    ],
    learningObjectives: [
      'Master Samacheer 6th–12th GS concepts thoroughly.',
      'Improve calculation speed across 25 Aptitude questions.',
    ],
    highlights: [
      'Complete 6th–12th textbook revision cycles',
      'Daily 50-question micro-drills',
      'Structured English-medium concept explanations',
    ],
    learningModes: ['Classroom', 'Live Online', 'Weekend'],
    languages: ['English'],
    duration: '6 Months',
    scheduleSummary: 'Weekday & Weekend Sessions (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Daily recall quizzes + weekly 200-question OMR evaluations.',
    studyMaterialsSummary: 'Structured GS & Aptitude revision workbooks.',
    mentorshipSummary: 'Regular score tracking and revision guidance.',
    admissionProcessSteps: [
      'Submit enquiry form.',
      'Attend orientation briefing.',
      'Confirm batch seat.',
    ],
    thumbnailUrl: '/images/course-tnpsc.svg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 6,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 601,
        courseId: 6,
        title: 'Samacheer GS & Aptitude Mastery',
        subjectArea: 'Group IV Core',
        hoursEstimate: '140+ Hours',
        topics: ['General Science & Polity', 'History & Geography', 'GS & Aptitude Speed Lab'],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
  {
    id: 7,
    categoryId: 1,
    categorySlug: 'upsc',
    categoryName: 'UPSC Civil Services Programmes',
    slug: 'upsc-csat-mastery-programme',
    title: 'UPSC CSAT Comprehension & Quantitative Readiness',
    examTrack: 'UPSC',
    shortDescription:
      'Targeted analytical programme tackling evolving UPSC Prelims Paper-II difficulty across Reading Comprehension, Number System, Permutation, and Logical Reasoning.',
    overview:
      'Specifically designed to remove the CSAT bottleneck by building structured logical reasoning and elimination comfort without rushing through formulas.',
    whoShouldJoin: [
      'Aspirants from non-mathematics backgrounds or repeaters seeking reliable comfort above the CSAT qualifying threshold.',
    ],
    learningObjectives: [
      'Solve inference & assumption comprehension passages reliably.',
      'Build accuracy in high-weightage quantitative topics.',
    ],
    highlights: [
      'Inference-first RC decoding method',
      'Topic-graded problem sets from basic to UPSC level',
      'Timed 2-hour sectional simulation tests',
    ],
    learningModes: ['Live Online', 'Classroom', 'Weekend'],
    languages: ['English'],
    duration: '12 Weeks',
    scheduleSummary: 'Weekend & Evening Slots (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: '8 sectional tests + 5 full-length CSAT simulations.',
    studyMaterialsSummary: 'Graded practice sheets & annotated PYQ solution manuals.',
    mentorshipSummary: 'Individual attempt-strategy diagnosis.',
    admissionProcessSteps: ['Enquire online.', 'Take diagnostic baseline check.', 'Join upcoming CSAT cohort.'],
    thumbnailUrl: '/images/course-test-series.svg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 7,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 701,
        courseId: 7,
        title: 'Reading Comprehension & Analytical Logic',
        subjectArea: 'CSAT Paper II',
        hoursEstimate: '36 Hours',
        topics: ['Assumption vs Corollary', 'Main Idea Synthesis', 'Syllogisms & Data Sufficiency'],
        sortOrder: 1,
      },
      {
        id: 702,
        courseId: 7,
        title: 'Quantitative & Permutation Foundations',
        subjectArea: 'CSAT Numeracy',
        hoursEstimate: '44 Hours',
        topics: [
          'Number System & Divisibility',
          'Percentages, Ratios & Averages',
          'Permutations, Combinations & Probability',
        ],
        sortOrder: 2,
      },
    ],
    faqs: [],
  },
  {
    id: 8,
    categoryId: 4,
    categorySlug: 'test-series',
    categoryName: 'Test Series & Evaluation Programmes',
    slug: 'upsc-prelims-test-series',
    title: 'UPSC Prelims Structured Test Series',
    examTrack: 'Test Series',
    shortDescription:
      'Multi-tier objective test cycle featuring NCERT tests, subject-wise analytical papers, Current Affairs rounds, CSAT mocks, and detailed explanatory solutions.',
    overview:
      'Built to simulate the analytical rigor and conceptual traps of modern UPSC Prelims papers, paired with structured performance diagnostics and post-test revision notes.',
    whoShouldJoin: ['Self-study aspirants and classroom students preparing systematically for upcoming UPSC Prelims.'],
    learningObjectives: [
      'Calibrate risk-taking vs elimination ratios.',
      'Identify blind spots across static & current themes early.',
    ],
    highlights: [
      'Tiered progression: Fundamental -> Sectional -> Full Length',
      'Detailed explanations referencing official sources',
      'Flexible online + offline OMR evaluation',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '5 Months Test Cycle',
    scheduleSummary: 'Scheduled Sundays · 9:30 AM IST (with flexible attempt window)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Structured sectional + full-length GS & CSAT evaluation cycle.',
    studyMaterialsSummary: 'Comprehensive test explanation dossiers after every test.',
    mentorshipSummary: 'Post-test error-log analysis templates.',
    admissionProcessSteps: ['Submit test-series enquiry.', 'Review test calendar.', 'Confirm enrollment.'],
    thumbnailUrl: '/images/course-test-series.svg',
    brochureUrl: null,
    status: 'published',
    featured: true,
    sortOrder: 8,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 801,
        courseId: 8,
        title: 'Tier 1 & 2: Fundamental & Subject-Wise Tests',
        subjectArea: 'Prelims Assessment',
        hoursEstimate: '20 Sectional Tests',
        topics: ['Polity & Governance', 'Economy & Budget', 'History & Art Culture', 'Geography & Ecology'],
        sortOrder: 1,
      },
      {
        id: 802,
        courseId: 8,
        title: 'Tier 3: Comprehensive Full-Length GS & CSAT Mocks',
        subjectArea: 'Simulation',
        hoursEstimate: '10 Full Mocks',
        topics: ['GS Paper I Simulations', 'CSAT Paper II Simulations', 'Current Affairs Consolidation'],
        sortOrder: 2,
      },
    ],
    faqs: [],
  },
  {
    id: 9,
    categoryId: 4,
    categorySlug: 'test-series',
    categoryName: 'Test Series & Evaluation Programmes',
    slug: 'upsc-mains-answer-writing-test-series',
    title: 'UPSC Mains Answer Writing & Evaluation Series',
    examTrack: 'Test Series',
    shortDescription:
      'Structured descriptive test series covering GS Papers I–IV and Essay with rubric-based line-by-line evaluation and model approach frameworks.',
    overview:
      'Focused on transforming raw subject knowledge into structured, high-clarity 150-word and 250-word UPSC Mains answers under strict exam time constraints.',
    whoShouldJoin: [
      'Aspirants who have covered basic GS reading and need structured answer-sheet evaluation and directive word mastery.',
    ],
    learningObjectives: [
      'Master directive keywords (Discuss, Critically Analyze, Examine).',
      'Incorporate diagrams, constitutional articles, and committees seamlessly.',
    ],
    highlights: [
      'Time-bound evaluation with qualitative rubric commentary',
      'Model answer approach frameworks',
      'One-on-one copy review options',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '4–6 Months Flexible Window',
    scheduleSummary: 'Weekly / Bi-Weekly Evaluation Cycle (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure:
      'Sectional GS I–IV tests, Ethics Case Studies, Essay tests, and full-length simulation pairs.',
    studyMaterialsSummary: 'Value-addition model answer synopsis sheets.',
    mentorshipSummary: 'Detailed rubric review on structure, content relevance, and presentation.',
    admissionProcessSteps: ['Enquire for Mains Test Series.', 'Receive proposed test schedule.', 'Confirm registration.'],
    thumbnailUrl: '/images/course-test-series.svg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 9,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 901,
        courseId: 9,
        title: 'GS I–IV Sectional & Full-Length Evaluation',
        subjectArea: 'Mains Evaluation',
        hoursEstimate: '16–24 Tests',
        topics: [
          'Introduction-Body-Conclusion Precision',
          'Data & Constitutional Case Citations',
          'Ethics Stakeholder Frameworks',
        ],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
  {
    id: 10,
    categoryId: 3,
    categorySlug: 'online',
    categoryName: 'Online & Working Professional Programmes',
    slug: 'upsc-weekend-programme',
    title: 'UPSC Weekend Classroom & Hybrid Programme',
    examTrack: 'UPSC',
    shortDescription:
      'Intensive Saturday and Sunday academic sessions (IST) tailored for college undergraduates and professionals who prefer focused weekend blocks.',
    overview:
      'Provides structured weekend lectures paired with curated weekday self-study guides so students build momentum consistently throughout the week.',
    whoShouldJoin: [
      'College students in Chennai/Tamil Nadu and weekday working professionals seeking interactive weekend sessions.',
    ],
    learningObjectives: [
      'Cover full GS framework systematically over weekend blocks.',
      'Maintain guided Monday–Friday self-study execution.',
    ],
    highlights: [
      'Full Saturday & Sunday classroom/hybrid sessions',
      'Structured Monday–Friday reading tracker',
      'Integrated weekly recap assessments',
    ],
    learningModes: ['Weekend', 'Classroom', 'Live Online'],
    languages: ['English'],
    duration: '15 Months',
    scheduleSummary: 'Saturday & Sunday · 9:30 AM – 4:30 PM IST',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Sunday evening objective/subjective synthesis checkpoints.',
    studyMaterialsSummary: 'Weekend digest handouts + full modular workbooks.',
    mentorshipSummary: 'Weekly target planning every Sunday.',
    admissionProcessSteps: ['Request counselling.', 'Verify schedule fit.', 'Confirm admission upon launch.'],
    thumbnailUrl: '/images/hero-aspirants.jpg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 10,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 1001,
        courseId: 10,
        title: 'Weekend Core Syllabus & Weekly Self-Study Sync',
        subjectArea: 'Hybrid Foundation',
        hoursEstimate: '360+ Classroom Hours',
        topics: [
          'Polity & Economy Blocks',
          'History, Geography & Ecology Blocks',
          'Current Affairs & Answer Writing Workshops',
        ],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
  {
    id: 11,
    categoryId: 1,
    categorySlug: 'upsc',
    categoryName: 'UPSC Civil Services Programmes',
    slug: 'upsc-optional-interview-guidance',
    title: 'UPSC Optional Subject & Personality Test Readiness',
    examTrack: 'UPSC',
    shortDescription:
      'Dedicated academic modules for selected UPSC Optional papers alongside balanced, ethical DAF analysis and interview readiness preparation.',
    overview:
      'Supports Mains-stage and interview-stage aspirants in developing deep conceptual command over Optional Paper I & II and clear, balanced administrative articulation.',
    whoShouldJoin: ['Aspirants finalizing Optional subjects or preparing for Mains/Personality Test stages.'],
    learningObjectives: [
      'Align Optional thinkers and case studies with contemporary relevance.',
      'Build composed, honest, and well-reasoned DAF responses.',
    ],
    highlights: [
      'Structured Optional Paper I & II syllabus mapping',
      'Periodic Optional answer writing drills',
      'Balanced DAF-review mock panel orientation',
    ],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '4–5 Months (Optional) / Stage-Based (Interview)',
    scheduleSummary: 'Scheduled Afternoon / Weekend Slots (IST)',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Topic-wise Optional tests and structured mock interview feedback.',
    studyMaterialsSummary: 'Optional syllabus roadmaps & model conceptual notes.',
    mentorshipSummary: 'Personalized Optional writing review.',
    admissionProcessSteps: [
      'Enquire specifying your chosen Optional subject.',
      'Confirm subject availability.',
      'Register when cohort opens.',
    ],
    thumbnailUrl: '/images/academy-welcome.jpg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 11,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 1101,
        courseId: 11,
        title: 'Optional Paper I & II Conceptual Architecture',
        subjectArea: 'Optional Modules',
        hoursEstimate: '180+ Hours',
        topics: ['Core Thinkers & Theories', 'Indian Context Application', 'Previous Year Trend Mapping'],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
  {
    id: 12,
    categoryId: 4,
    categorySlug: 'test-series',
    categoryName: 'Test Series & Evaluation Programmes',
    slug: 'tnpsc-integrated-test-series',
    title: 'TNPSC Group I & II/IIA Integrated Test Series',
    examTrack: 'Test Series',
    shortDescription:
      'Standardized Samacheer-linked Prelims OMR mock series and descriptive Mains evaluation in English medium.',
    overview:
      'Crafted meticulously around TNPSC recent trend shifts—emphasizing assertion-reason clarity, Unit 8/9 depth, and Aptitude precision.',
    whoShouldJoin: ['TNPSC Group I, II & IIA aspirants evaluating their readiness across structured mock cycles.'],
    learningObjectives: ['Eliminate careless OMR errors.', 'Benchmark Unit 8, Unit 9, and Aptitude speed.'],
    highlights: ['English-medium test papers', 'Full Unit 8 & 9 coverage', 'Detailed explanation keys'],
    learningModes: ['Classroom', 'Live Online'],
    languages: ['English'],
    duration: '4 Months Cycle',
    scheduleSummary: 'Scheduled Sundays · 10:00 AM IST',
    feeDisplay: null,
    feeConfirmed: false,
    assessmentStructure: 'Subject tests, revision mocks, and full 200-question simulations.',
    studyMaterialsSummary: 'Detailed explanation booklets.',
    mentorshipSummary: 'Section-wise accuracy diagnostics.',
    admissionProcessSteps: ['Enquire selecting target TNPSC exam.', 'Review test calendar.', 'Confirm batch registration.'],
    thumbnailUrl: '/images/course-tnpsc.svg',
    brochureUrl: null,
    status: 'published',
    featured: false,
    sortOrder: 12,
    createdAt: ts,
    updatedAt: ts,
    modules: [
      {
        id: 1201,
        courseId: 12,
        title: 'Samacheer Prelims & Unit 8/9 Assessment Cycle',
        subjectArea: 'TNPSC Testing',
        hoursEstimate: '25+ Tests',
        topics: ['Class 6–12 Science & Social', 'Unit 8 & 9 Comprehensive', 'Full-Length Mock Cycles'],
        sortOrder: 1,
      },
    ],
    faqs: [],
  },
];

export const INITIAL_BATCHES: Batch[] = [
  {
    id: 1,
    courseId: 1,
    courseTitle: 'UPSC GS Foundation Programme (Prelims cum Mains)',
    courseSlug: 'upsc-gs-foundation-programme',
    categorySlug: 'upsc',
    batchCode: 'VK-UPSC-GS-2027-A',
    examTrack: 'UPSC',
    commencementDate: '2027-01-11',
    timingIst: '09:30 AM – 12:30 PM IST (Mon–Fri)',
    duration: '12 Months',
    learningMode: 'Classroom',
    language: 'English',
    admissionStatus: 'Enquiry Open',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 2,
    courseId: 3,
    courseTitle: 'UPSC Online Evening Programme (Working Professionals & Students)',
    courseSlug: 'upsc-online-evening-programme',
    categorySlug: 'online',
    batchCode: 'VK-UPSC-EVE-2027-A',
    examTrack: 'UPSC',
    commencementDate: '2027-01-18',
    timingIst: '07:00 PM – 09:30 PM IST (Mon–Fri)',
    duration: '12 Months',
    learningMode: 'Live Online',
    language: 'English',
    admissionStatus: 'Enquiry Open',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 3,
    courseId: 4,
    courseTitle: 'TNPSC Group I Comprehensive Programme (Prelims, Mains & Interview)',
    courseSlug: 'tnpsc-group-1-comprehensive',
    categorySlug: 'tnpsc',
    batchCode: 'VK-TNPSC-G1-2027-A',
    examTrack: 'TNPSC',
    commencementDate: '2027-01-25',
    timingIst: '10:00 AM – 01:00 PM IST (Mon–Fri)',
    duration: '10 Months',
    learningMode: 'Classroom',
    language: 'English',
    admissionStatus: 'Upcoming',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 4,
    courseId: 5,
    courseTitle: 'TNPSC Group II & IIA Integrated Foundation',
    courseSlug: 'tnpsc-group-2-2a-foundation',
    categorySlug: 'tnpsc',
    batchCode: 'VK-TNPSC-G2-2027-A',
    examTrack: 'TNPSC',
    commencementDate: '2027-02-01',
    timingIst: '06:30 PM – 08:30 PM IST (Mon–Fri)',
    duration: '8 Months',
    learningMode: 'Live Online',
    language: 'English',
    admissionStatus: 'Upcoming',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 5,
    courseId: 10,
    courseTitle: 'UPSC Weekend Classroom & Hybrid Programme',
    courseSlug: 'upsc-weekend-programme',
    categorySlug: 'online',
    batchCode: 'VK-UPSC-WKD-2027-A',
    examTrack: 'UPSC',
    commencementDate: '2027-02-06',
    timingIst: '09:30 AM – 04:30 PM IST (Sat–Sun)',
    duration: '15 Months',
    learningMode: 'Weekend',
    language: 'English',
    admissionStatus: 'Upcoming',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 6,
    courseId: 8,
    courseTitle: 'UPSC Prelims Structured Test Series',
    courseSlug: 'upsc-prelims-test-series',
    categorySlug: 'test-series',
    batchCode: 'VK-TS-PRE-2027-A',
    examTrack: 'Test Series',
    commencementDate: '2027-01-10',
    timingIst: '09:30 AM IST (Sundays)',
    duration: '5 Months',
    learningMode: 'Live Online',
    language: 'English',
    admissionStatus: 'Enquiry Open',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  // Intentional past batch to verify automatic exclusion from upcoming views
  {
    id: 7,
    courseId: 1,
    courseTitle: 'UPSC GS Foundation Programme (Prelims cum Mains)',
    courseSlug: 'upsc-gs-foundation-programme',
    categorySlug: 'upsc',
    batchCode: 'VK-UPSC-ARCHIVE-2026',
    examTrack: 'UPSC',
    commencementDate: '2026-10-05',
    timingIst: '09:30 AM – 12:30 PM IST',
    duration: '12 Months',
    learningMode: 'Classroom',
    language: 'English',
    admissionStatus: 'Closed',
    brochureUrl: null,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
];

export const INITIAL_TEST_SERIES: TestSeriesOverview[] = [
  {
    id: 1,
    slug: 'upsc-prelims-cycle',
    title: 'UPSC CSE Prelims Analytical Test Cycle',
    exam_track: 'UPSC',
    tests_count_label: 'Structured Tiered Prelims & CSAT Framework',
    mode: 'Classroom & Live Online',
    evaluation_summary:
      'Automated OMR / online analytics mapping subject accuracy, negative marking ratio, and NCERT vs current affairs gap.',
    schedule_summary: 'Proposed Sunday 9:30 AM IST cycle with flexible online window.',
  },
  {
    id: 2,
    slug: 'upsc-mains-evaluation',
    title: 'UPSC CSE Mains Answer-Writing & Rubric Evaluation',
    exam_track: 'UPSC',
    tests_count_label: 'GS Papers I–IV, Ethics Case Studies & Essay',
    mode: 'Classroom & Live Online',
    evaluation_summary:
      'Qualitative rubric feedback assessing question-demand adherence, structural hierarchy, diagrams, and committee citations.',
    schedule_summary: 'Weekly / bi-weekly submission window in IST.',
  },
  {
    id: 3,
    slug: 'tnpsc-bilingual-tests',
    title: 'TNPSC Group I, II & IV Assessment Series',
    exam_track: 'TNPSC',
    tests_count_label: 'Unit-Wise Samacheer + Unit 8/9 + Full Mock Cycle',
    mode: 'Classroom & Live Online',
    evaluation_summary:
      'Detailed explanatory keys in English with dedicated descriptive review for Group I & II Mains.',
    schedule_summary: 'Scheduled Sunday 10:00 AM IST cohorts.',
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 1,
    slug: 'cooperative-federalism-finance-commission-framework',
    kind: 'current-affairs',
    title: 'Cooperative Federalism & Fiscal Devolution: Analytical Framework for GS-II & GS-III',
    category: 'Indian Polity',
    summary:
      'An academic examination of vertical and horizontal fiscal devolution principles under Article 280 and how aspirants should structure constitutional arguments.',
    contentMarkdown: `## Relevance to UPSC & TNPSC Syllabi

Questions on centre-state financial relations frequently bridge **GS Paper II (Indian Polity & Federalism)** and **GS Paper III (Government Budgeting & Resource Mobilisation)**, as well as **TNPSC Group I Paper II**.

## Constitutional Foundations

Article 280 of the Constitution of India provides for the constitution of a Finance Commission every five years to recommend the distribution of net proceeds of taxes between the Union and the States, as well as principles governing grants-in-aid from the Consolidated Fund of India.

### Key Analytical Dimensions for Mains

1. **Vertical Devolution Balance:** Assessing predictability of untied transfers to States against Union fiscal commitments.
2. **Horizontal Equity vs Efficiency Criteria:** Balancing population, demographic performance, income distance, forest/ecology cover, and tax effort.
3. **Local Body Grants:** Strengthening third-tier fiscal autonomy under the 73rd and 74th Constitutional Amendments.

## Structured Answer-Writing Approach

- **Introduction:** Ground your opening in Article 280 and constitutional fiscal federalism.
- **Body:** Use clear sub-headings dividing structural strengths, challenges (cess/surcharge pool exclusion, conditional grants), and way forward.
- **Conclusion:** Tie fiscal empowerment directly to cooperative governance and sustainable state development.`,
    officialReferenceNote:
      'Academic Study Brief — Based on constitutional provisions under Article 280 of the Constitution of India. Distinguished from official government press releases.',
    sourceAttribution:
      'Constitution of India (Article 280); Finance Commission Public Archives (fincomindia.nic.in)',
    authorName: 'VK IAS Academic Editorial Desk (Preview Sample)',
    featuredImage: '/images/editorial-current-affairs.svg',
    readingTimeMinutes: 6,
    publishedDate: '2026-12-03',
    updatedDate: '2026-12-03',
    isFeatured: true,
    status: 'published',
  },
  {
    id: 2,
    slug: 'tamil-nadu-industrial-green-corridor-governance',
    kind: 'current-affairs',
    title: 'Industrial Policy, Water Resilience & Green Transition in Tamil Nadu (Unit 9 Study Guide)',
    category: 'Tamil Nadu Affairs',
    summary:
      'Connecting state-level industrial diversification, MSME clusters, and renewable energy transition to TNPSC Unit 9 and UPSC GS-III frameworks.',
    contentMarkdown: `## Syllabus Mapping

Relevant for **TNPSC Group I & II (Unit 9: Development Administration in Tamil Nadu)** and **UPSC Mains GS Paper III (Infrastructure, Energy & Inclusive Growth)**.

## Core Analytical Themes

### 1. Balanced Regional Industrialization
Examining how distributed industrial parks and sector-specific corridors diversify employment beyond metropolitan centres while requiring synchronized skill development.

### 2. Urban Water & Climate Resilience
Integrating watershed restoration, stormwater management, and industrial water recycling into state urban governance policy.

### 3. Academic Study Tip for Aspirants
When writing TNPSC Mains answers, link constitutional welfare objectives (Directive Principles) with concrete administrative delivery mechanisms.`,
    officialReferenceNote:
      'Academic Analysis — Prepared as a sample study framework. Refer to official Tamil Nadu Policy Notes (tn.gov.in) for primary statutory statistics.',
    sourceAttribution: 'Tamil Nadu State Planning & Policy Notes Framework (tn.gov.in)',
    authorName: 'VK IAS Academic Editorial Desk (Preview Sample)',
    featuredImage: '/images/course-tnpsc.svg',
    readingTimeMinutes: 5,
    publishedDate: '2026-12-02',
    updatedDate: '2026-12-02',
    isFeatured: false,
    status: 'published',
  },
  {
    id: 3,
    slug: 'wetland-conservation-ramsar-framework-upsc',
    kind: 'current-affairs',
    title: 'Wetland Conservation, Mangrove Ecology & Coastal Resilience under Ramsar Guidelines',
    category: 'Environment',
    summary:
      'Understanding wetland ecosystem services, coastal shelterbelts, and Prelims-relevant ecological classification criteria.',
    contentMarkdown: `## Why Wetlands Matter in Prelims & Mains

Environment and Ecology consistently commands high weightage in UPSC CSE Prelims as well as GS Paper III conservation discussions.

## Key Ecological Functions

- **Hydrological Regulation:** Flood attenuation, groundwater recharge, and sediment filtration.
- **Blue Carbon Storage:** Mangrove and coastal marsh sequestration capacity.
- **Biodiversity Corridors:** Supporting migratory avian flyways and estuarine breeding grounds.

## Preliminary Exam Checklist

Focus on distinguishing statutory protections under the **Wetlands (Conservation and Management) Rules** alongside international Ramsar designations and Montreux Record criteria.`,
    officialReferenceNote:
      'Academic Summary — Cross-referenced against Ministry of Environment, Forest & Climate Change public guidelines.',
    sourceAttribution: 'MoEFCC Public Notifications & Ramsar Convention Information Portal',
    authorName: 'VK IAS Academic Editorial Desk (Preview Sample)',
    featuredImage: '/images/editorial-current-affairs.svg',
    readingTimeMinutes: 5,
    publishedDate: '2026-12-01',
    updatedDate: '2026-12-01',
    isFeatured: false,
    status: 'published',
  },
  {
    id: 4,
    slug: 'how-to-begin-upsc-preparation-step-by-step',
    kind: 'blog',
    title: 'How to Begin UPSC Civil Services Preparation Without Overwhelm',
    category: 'Preparation Strategy',
    summary:
      'A disciplined 4-pillar roadmap covering syllabus decoding, NCERT sequencing, limited booklists, and realistic daily study blocks.',
    contentMarkdown: `## Why Most Beginners Lose Momentum

New aspirants frequently collect dozens of reference books before reading the official UPSC syllabus line by line or analyzing the past ten years of Previous Year Questions (PYQs).

## Four Grounding Steps for Your First 60 Days

### 1. Decode the Syllabus & Last 5 Years' PYQs First
Treat the official UPSC notification syllabus as your anchor document. Map every static topic to actual question depth.

### 2. Build Conceptual Depth with Limited Core Sources
Complete Class 6–12 NCERTs across Polity, Geography, Economy, and History before opening advanced reference texts.

### 3. Protect Daily Revision Slots
Without scheduled weekly revision (minimum 20% of weekly hours), high study hours fail to convert into exam recall.

### 4. Start Simple Answer Structuring Early
Write two concise answers each weekend from topics you have completed rather than waiting until the entire syllabus finishes.`,
    officialReferenceNote: 'Institutional Strategy Essay — VK IAS ACADEMY Academic Guidance.',
    sourceAttribution: 'VK IAS ACADEMY Preparation Framework',
    authorName: 'Academic Curriculum Team',
    featuredImage: '/images/course-upsc-foundation.jpg',
    readingTimeMinutes: 7,
    publishedDate: '2026-11-28',
    updatedDate: '2026-11-28',
    isFeatured: true,
    status: 'published',
  },
  {
    id: 5,
    slug: 'balancing-full-time-work-with-civil-services',
    kind: 'blog',
    title: 'Designing a Sustainable Study Timetable for Working Professionals',
    category: 'Study Planning',
    summary:
      'Practical weekly scheduling architecture showing how 3.5 focused weekday hours plus structured weekends build consistent civil services readiness.',
    contentMarkdown: `## Quality Over Unrealistic Hour Targets

Working professionals often abandon preparation after attempting unsustainable 8-hour schedules alongside a full workday. Consistency over 12–14 months beats sporadic marathon bursts.

## Sample Weekly Architecture (IST)

- **Morning Anchor (6:00 AM – 7:30 AM IST):** Static core reading with fresh focus.
- **Evening Structured Slot (7:00 PM – 9:30 PM IST):** Live online class or active note consolidation.
- **Saturday & Sunday Blocks:** Mock testing, Mains answer practice, and current affairs synthesis.`,
    officialReferenceNote: 'Institutional Strategy Essay — VK IAS ACADEMY Academic Guidance.',
    sourceAttribution: 'VK IAS ACADEMY Curriculum Design',
    authorName: 'Academic Curriculum Team',
    featuredImage: '/images/academy-welcome.jpg',
    readingTimeMinutes: 5,
    publishedDate: '2026-11-25',
    updatedDate: '2026-11-25',
    isFeatured: false,
    status: 'published',
  },
];

export const INITIAL_RESOURCES: AcademicResource[] = [
  {
    id: 1,
    slug: 'upsc-cse-official-syllabus-roadmap',
    resourceType: 'syllabus',
    examTrack: 'UPSC',
    subject: 'All GS Papers & CSAT',
    year: null,
    title: 'UPSC CSE Prelims & Mains Syllabus Architecture Guide',
    description:
      'Structured reference outline mapping UPSC Prelims Paper I, CSAT Paper II, and Mains GS Papers I–IV alongside recommended NCERT foundations.',
    sourceAttribution: 'Official Examination Framework: Union Public Service Commission (upsc.gov.in)',
    officialDistinctionNote:
      'Official syllabus headings reflect UPSC published examination patterns; study sequencing notes below represent VK IAS ACADEMY academic commentary.',
    contentBody: `VK IAS ACADEMY — UPSC CSE STRUCTURED SYLLABUS REFERENCE GUIDE (PREVIEW)
=======================================================================
Official Source Attribution: Union Public Service Commission (https://upsc.gov.in)
Note: Always consult the latest annual official UPSC CSE Notification for statutory rules.

STAGE 1: PRELIMINARY EXAMINATION (Objective Type)
-------------------------------------------------
Paper I — General Studies (200 Marks · 2 Hours)
- Current events of national and international importance
- History of India and Indian National Movement
- Indian and World Geography: Physical, Social, Economic Geography of India and the World
- Indian Polity and Governance: Constitution, Political System, Panchayati Raj, Public Policy, Rights Issues
- Economic and Social Development: Sustainable Development, Poverty, Inclusion, Demographics, Social Sector Initiatives
- General issues on Environmental ecology, Bio-diversity and Climate Change
- General Science

Paper II — CSAT (200 Marks · 2 Hours · Qualifying 33%)
- Comprehension
- Interpersonal skills including communication skills
- Logical reasoning and analytical ability
- Decision making and problem solving
- General mental ability
- Basic numeracy & Data interpretation (Class X level)

STAGE 2: MAINS EXAMINATION (Descriptive Written)
------------------------------------------------
- Qualifying Indian Language & English Papers (300 Marks each)
- Essay Paper (250 Marks)
- General Studies I (250 Marks): Indian Heritage and Culture, History and Geography of the World and Society
- General Studies II (250 Marks): Governance, Constitution, Polity, Social Justice and International Relations
- General Studies III (250 Marks): Technology, Economic Development, Bio-diversity, Environment, Security and Disaster Management
- General Studies IV (250 Marks): Ethics, Integrity and Aptitude
- Optional Subject Paper I & Paper II (250 Marks each)`,
    downloadUrl: '/api/resources/upsc-cse-official-syllabus-roadmap/download',
    publishedDate: '2026-12-01',
    status: 'published',
  },
  {
    id: 2,
    slug: 'tnpsc-group-1-2-syllabus-framework',
    resourceType: 'syllabus',
    examTrack: 'TNPSC',
    subject: 'Group I, II & IIA Units 1–10',
    year: null,
    title: 'TNPSC Group I & II/IIA Syllabus & Unit 8/9 Reference Framework',
    description:
      'Complete Unit 1 to Unit 10 outline highlighting Samacheer Kalvi alignment, Unit 8 heritage topics, and Unit 9 state governance priorities.',
    sourceAttribution: 'Official Examination Framework: Tamil Nadu Public Service Commission (tnpsc.gov.in)',
    officialDistinctionNote:
      'Official syllabus units reflect TNPSC published schemes; textbook mapping reflects VK IAS ACADEMY academic preparation guidance.',
    contentBody: `VK IAS ACADEMY — TNPSC GROUP I & II/IIA SYLLABUS FRAMEWORK (PREVIEW)
===================================================================
Official Source Attribution: Tamil Nadu Public Service Commission (https://www.tnpsc.gov.in)

CORE PRELIMINARY GENERAL STUDIES UNITS
--------------------------------------
Unit I: General Science (Physics, Chemistry, Botany, Zoology)
Unit II: Current Events (History, Polity, Geography, Economy, Science)
Unit III: Geography of India (Location, Monsoon, Rivers, Minerals, Transport, Disaster)
Unit IV: History and Culture of India (Indus Valley to Modern Movements)
Unit V: Indian Polity (Constitution, Union/State Executive, Parliament, Judiciary, Federalism)
Unit VI: Indian Economy (Planning, RBI, Fiscal Policy, Agriculture & Industrial Growth)
Unit VII: Indian National Movement (Renaissance, Freedom Struggle, Tamil Nadu Role)
Unit VIII: History, Culture, Heritage and Socio-Political Movements in Tamil Nadu
Unit IX: Development Administration in Tamil Nadu (Human Development, Social Justice, E-Governance, Welfare)
Unit X: Aptitude & Mental Ability (Simplification, Percentage, HCF/LCM, Ratio, Reasoning)

ACADEMIC STUDY RECOMMENDATION
-----------------------------
1. Anchor all factual revision on Tamil Nadu State Board Samacheer Kalvi Class 6–12 textbooks first.
2. Pair Unit 8 and Unit 9 study directly with Tamil Nadu Economic Survey & Policy Notes.`,
    downloadUrl: '/api/resources/tnpsc-group-1-2-syllabus-framework/download',
    publishedDate: '2026-12-01',
    status: 'published',
  },
  {
    id: 3,
    slug: 'ncert-foundation-reading-checklist',
    resourceType: 'study-material',
    examTrack: 'UPSC',
    subject: 'NCERT Core (Class 6–12)',
    year: null,
    title: 'Structured NCERT Reading Sequence & Note-Making Checklist',
    description:
      'Subject-by-subject prioritized NCERT reading checklist preventing unfocused reading during the foundation stage.',
    sourceAttribution: 'NCERT Textbooks (ncert.nic.in) & VK IAS ACADEMY Academic Methodology',
    officialDistinctionNote: 'Recommended reading order organized by VK IAS ACADEMY for conceptual sequencing.',
    contentBody: `VK IAS ACADEMY — PRIORITIZED NCERT FOUNDATION CHECKLIST
========================================================
1. POLITY SEQUENCE
   - Class IX: Democratic Politics I
   - Class X: Democratic Politics II
   - Class XI: Indian Constitution at Work (Essential Core)
   - Class XI: Political Theory

2. GEOGRAPHY SEQUENCE
   - Class XI: Fundamentals of Physical Geography (Must-read thoroughly)
   - Class XI: India: Physical Environment
   - Class XII: Fundamentals of Human Geography
   - Class XII: India: People and Economy

3. HISTORY & ART SEQUENCE
   - Class XI: An Introduction to Indian Art (Part I)
   - Class XII: Themes in Indian History (Parts I, II, III)

4. ECONOMY SEQUENCE
   - Class XI: Indian Economic Development
   - Class XII: Introductory Macroeconomics`,
    downloadUrl: '/api/resources/ncert-foundation-reading-checklist/download',
    publishedDate: '2026-11-30',
    status: 'published',
  },
  {
    id: 4,
    slug: 'upsc-prelims-pyq-thematic-index-2020-2024',
    resourceType: 'pyq',
    examTrack: 'UPSC',
    subject: 'Prelims GS & CSAT Trend Analysis',
    year: 2024,
    title: 'UPSC Prelims Previous Year Question Papers — Thematic Index (2020–2024)',
    description:
      'Subject-wise thematic breakdown and official question paper reference index guiding aspirants on how to reverse-engineer UPSC trends.',
    sourceAttribution:
      'Official Question Archive: Union Public Service Commission (upsc.gov.in/examinations/previous-question-papers)',
    officialDistinctionNote:
      'Official question papers belong to UPSC (upsc.gov.in). This downloadable guide provides VK IAS ACADEMY thematic study indexing and self-assessment methodology.',
    contentBody: `VK IAS ACADEMY — UPSC PRELIMS PYQ THEMATIC STUDY INDEX
======================================================
Official Question Papers Archive: https://upsc.gov.in/examinations/previous-question-papers

HOW TO ANALYZE PREVIOUS YEAR PAPERS
-----------------------------------
1. Polity: Notice recurring focus on Parliamentary procedures, constitutional vs statutory bodies, fundamental rights jurisprudence, and Schedule provisions.
2. Economy: Track conceptual clarity around RBI monetary tools, balance of payments, bond yields, and fiscal indicators.
3. Environment & Geography: Map river basins, protected areas, international conventions, and species characteristics directly onto an atlas.
4. Self-Test Protocol: Attempt full past papers strictly in 120-minute OMR slots before consulting answer keys.`,
    downloadUrl: '/api/resources/upsc-prelims-pyq-thematic-index-2020-2024/download',
    publishedDate: '2026-11-29',
    status: 'published',
  },
  {
    id: 5,
    slug: 'tnpsc-group-1-pyq-archive-guide',
    resourceType: 'pyq',
    examTrack: 'TNPSC',
    subject: 'TNPSC Group I & II/IIA Archive',
    year: 2024,
    title: 'TNPSC Group I & II Previous Year Papers — Unit-Wise Trend Guide',
    description: 'Official archive orientation and Unit 8 / Unit 9 weightage checklist for TNPSC aspirants.',
    sourceAttribution: 'Official Question Archive: TNPSC Official Portal (tnpsc.gov.in)',
    officialDistinctionNote:
      'Official examination papers are published by TNPSC at tnpsc.gov.in. Thematic checklists reflect academy study guidance.',
    contentBody: `VK IAS ACADEMY — TNPSC PYQ UNIT-WISE REVISION GUIDE
===================================================
Official Archive: https://www.tnpsc.gov.in

KEY REVISION OBSERVATIONS
-------------------------
- Match-the-following and statement-verification formats require exact chronological & Samacheer textbook precision.
- Unit 8 questions consistently test classical ethical heritage, literary context, and 19th–20th century social reform contributions.
- Unit 9 prioritizes Tamil Nadu human development indices, reservation evolution, and welfare institutions.`,
    downloadUrl: '/api/resources/tnpsc-group-1-pyq-archive-guide/download',
    publishedDate: '2026-11-27',
    status: 'published',
  },
  {
    id: 6,
    slug: 'mains-answer-writing-rubric-workbook',
    resourceType: 'answer-writing',
    examTrack: 'UPSC',
    subject: 'GS Mains Answer Writing',
    year: null,
    title: 'Mains Answer Structuring & Directive Word Workbook',
    description:
      'Practical guide explaining directive keywords, 150-word vs 250-word pacing, and balanced multi-stakeholder framing.',
    sourceAttribution: 'VK IAS ACADEMY Academic Curriculum Desk',
    officialDistinctionNote: 'Academy methodology guide for self-evaluation and mentorship practice.',
    contentBody: `VK IAS ACADEMY — MAINS ANSWER STRUCTURING GUIDE
===============================================
1. DECODE THE DIRECTIVE
   - "Examine / Discuss": Present breadth of dimensions, evidence, and balanced synthesis.
   - "Critically Analyze": Weigh strengths against verifiable structural limitations and conclude constructively.

2. IDEAL TIME & SPACE BUDGET
   - 10-Marker (150 words): ~7 minutes | Crisp 2-line intro + 4–5 analytical sub-points + 2-line forward conclusion.
   - 15-Marker (250 words): ~11 minutes | Multi-dimensional breakdown (Social, Economic, Constitutional, Institutional) + brief schematic/diagram where helpful.`,
    downloadUrl: '/api/resources/mains-answer-writing-rubric-workbook/download',
    publishedDate: '2026-11-26',
    status: 'published',
  },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: 'Explore Proposed UPSC & TNPSC 2027 Curriculum Blueprints',
    linkUrl: '/courses',
    linkLabel: 'Explore Courses',
    priority: 1,
    status: 'published',
    expiresAt: null,
  },
  {
    id: 2,
    title: 'Request Academic Counselling for Upcoming Study Cohorts',
    linkUrl: '/admissions',
    linkLabel: 'Request Counselling',
    priority: 2,
    status: 'published',
    expiresAt: null,
  },
  {
    id: 3,
    title: 'New UPSC & TNPSC Syllabus Roadmaps and Study Checklists Available',
    linkUrl: '/free-resources',
    linkLabel: 'View Resources',
    priority: 3,
    status: 'published',
    expiresAt: null,
  },
];

export const INITIAL_FAQS: FaqEntry[] = [
  {
    id: 1,
    category: 'Getting Started',
    question: 'How do I begin my UPSC or TNPSC preparation?',
    answer:
      'Begin by thoroughly reviewing the official examination syllabus and reading the previous five years of question papers. Establish a strong NCERT (for UPSC) or Samacheer Kalvi (for TNPSC) foundation before moving to advanced reference books. You may also request academic counselling through our admissions desk to map a realistic timeline.',
    sortOrder: 1,
    status: 'published',
  },
  {
    id: 2,
    category: 'Programmes',
    question: 'What programmes are proposed at VK IAS ACADEMY?',
    answer:
      'Our proposed curriculum architecture supports UPSC GS Foundation, Integrated Prelims & Mains, CSAT, Optional & Interview guidance, Online Evening and Weekend tracks, TNPSC Group I, Group II/IIA, Group IV & VAO preparation, as well as Prelims and Mains Test Series. Confirmed batch schedules are published on the Upcoming Batches page once finalized.',
    sortOrder: 2,
    status: 'published',
  },
  {
    id: 3,
    category: 'Learning Modes',
    question: 'Are online classes available for students outside Chennai and working professionals?',
    answer:
      'Yes. Our proposed curriculum structure includes dedicated Live Online weekday evening batches (7:00 PM – 9:30 PM IST) and Weekend cohorts specifically paced for college undergraduates and full-time working professionals across Tamil Nadu and India.',
    sortOrder: 3,
    status: 'published',
  },
  {
    id: 4,
    category: 'Language & Medium',
    question: 'What is the medium of instruction?',
    answer:
      'All proposed UPSC CSE and TNPSC foundation courses, notes, and assessment modules are structured in English medium.',
    sortOrder: 4,
    status: 'published',
  },
  {
    id: 5,
    category: 'Study Materials',
    question: 'Are study materials and practice assessments included?',
    answer:
      'Each full-length foundation programme is designed to include structured conceptual handouts, syllabus checklists, and scheduled topic assessments. Exact physical vs digital inclusion per confirmed cohort is shared upon official batch release.',
    sortOrder: 5,
    status: 'published',
  },
  {
    id: 6,
    category: 'Fees & Admissions',
    question: 'How can I enquire about course fees and official admission schedules?',
    answer:
      'Because fee structures and confirmed commencement dates are verified prior to each batch launch rather than estimated, please submit an Admission Counselling request with your preferred exam track so our academic desk can share official details as soon as they are released.',
    sortOrder: 6,
    status: 'published',
  },
  {
    id: 7,
    category: 'Mentorship & Testing',
    question: 'Are standalone Test Series and Mentorship modules available?',
    answer:
      'Yes, our course architecture supports standalone UPSC Prelims & Mains Test Series as well as TNPSC Group I & II/IIA test cycles paired with rubric-based evaluation.',
    sortOrder: 7,
    status: 'published',
  },
];

export const INITIAL_MEDIA = [
  {
    title: 'VK IAS ACADEMY Official Emblem',
    url: '/logo/android-chrome-512x512.png',
    altText: 'Official VK IAS ACADEMY target, rising arrow, star and open book brand emblem',
    category: 'brand',
    mimeType: 'image/png',
  },
  {
    title: 'Editorial Aspirants Study Hall',
    url: '/images/hero-aspirants.jpg',
    altText: 'Indian civil services aspirants studying textbooks and notes in a sunlit academic hall',
    category: 'hero',
    mimeType: 'image/jpeg',
  },
  {
    title: 'Editorial Academic Library',
    url: '/images/academy-welcome.jpg',
    altText: 'Quiet academic reading room with reference bookshelves and teak study table',
    category: 'about',
    mimeType: 'image/jpeg',
  },
  {
    title: 'UPSC Foundation Reference Desk',
    url: '/images/course-upsc-foundation.jpg',
    altText: 'Cloth-bound reference books and open notebook on stone desk in soft daylight',
    category: 'courses',
    mimeType: 'image/jpeg',
  },
  {
    title: 'TNPSC Architectural Heritage Motif',
    url: '/images/course-tnpsc.svg',
    altText: 'Minimal South Indian colonnade architectural study illustration',
    category: 'courses',
    mimeType: 'image/svg+xml',
  },
  {
    title: 'Online Classroom Interface Preview',
    url: '/images/course-online-learning.svg',
    altText: 'Structured online learning module dashboard architectural preview',
    category: 'courses',
    mimeType: 'image/svg+xml',
  },
  {
    title: 'Answer Sheet Rubric Evaluation Motif',
    url: '/images/course-test-series.svg',
    altText: 'Descriptive answer booklet lines and rubric checklist editorial illustration',
    category: 'courses',
    mimeType: 'image/svg+xml',
  },
  {
    title: 'Governance Colonnade Editorial Study',
    url: '/images/editorial-current-affairs.svg',
    altText: 'Architectural dome and colonnade geometric line art representing public policy',
    category: 'editorial',
    mimeType: 'image/svg+xml',
  },
];
