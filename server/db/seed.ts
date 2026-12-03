import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../utils/auth.js';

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
      process.env.DEFAULT_PUBLICATION_MODE === 'production' ? 'production' : 'preview';

    const defaultFeatureFlags = {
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
      facultyPage: false, // Unpublished until verified faculty profiles are provided
      resultsPage: false, // Unpublished until verified student results are provided
      testimonialsSection: false, // Unpublished until verified testimonials with permission exist
      bilingualTamil: true,
      studentPortalButton: false, // Hidden until student portal LMS auth is activated
    };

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
      'VK IAS ACADEMY',
      'Prepare with Purpose. Lead with Confidence.',
      'Your Ambition. Our Guidance. Your Future.',
      null, // Unconfigured until official academy phone is provided
      null, // Unconfigured until official WhatsApp desk is provided
      null, // Unconfigured until official academy email is provided
      null, // Unconfigured until official physical campus address is verified
      null, // Unconfigured until office hours are verified
      null, // Unconfigured until verified location map embed is supplied
      JSON.stringify({}),
      0, // False unless confirmed free counselling
      defaultMode,
      'Preview Blueprint Mode: Displaying proposed curriculum architecture. Official contact details, verified faculty, fees, and batch dates will appear once published by academy leadership.',
      'VK IAS ACADEMY | Structured UPSC & TNPSC Civil Services Preparation',
      'Modern civil services preparation academy supporting UPSC CSE and TNPSC aspirants across Tamil Nadu and India through structured mentorship, conceptual clarity and disciplined testing.',
      'VK IAS ACADEMY is an independent private educational preparation institution and has no official affiliation, endorsement, or association with the Union Public Service Commission (UPSC), Tamil Nadu Public Service Commission (TNPSC), or any government body.',
      JSON.stringify(defaultFeatureFlags)
    );
  }

  const catCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM course_categories').get() as { cnt: number }
  ).cnt;
  if (catCount > 0) return;

  // 1. Seed Course Categories
  const insertCat = db.prepare(`
    INSERT INTO course_categories (name, name_ta, slug, exam_track, description, description_ta, sort_order, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'preview')
  `);

  const catUpscId = Number(
    insertCat.run(
      'UPSC Civil Services Programmes',
      'யுபிஎஸ்சி குடிமைப் பணி பாடத்திட்டங்கள்',
      'upsc',
      'UPSC',
      'Comprehensive General Studies, CSAT, Optional Subjects, Answer Writing, and Personality Test modules aligned with UPSC CSE stages.',
      'யுபிஎஸ்சி முதல்நிலை, முதன்மைத் தேர்வு மற்றும் ஆளுமைத் தேர்வுக்கான ஒருங்கிணைந்த பாடத்திட்டங்கள்.',
      1
    ).lastInsertRowid
  );

  const catTnpscId = Number(
    insertCat.run(
      'TNPSC State Services Programmes',
      'டிஎன்பிஎஸ்சி மாநிலப் பணி பாடத்திட்டங்கள்',
      'tnpsc',
      'TNPSC',
      'Focused preparation for TNPSC Group I, Group II & IIA, Group IV and VAO examinations with dedicated Tamil & English bilingual support.',
      'தமிழ் மற்றும் ஆங்கில வழியில் குரூப் I, II/IIA, IV மற்றும் விஏஓ தேர்வுகளுக்கான முழுமையான வழிகாட்டுதல்.',
      2
    ).lastInsertRowid
  );

  const catOnlineId = Number(
    insertCat.run(
      'Online & Working Professional Programmes',
      'ஆன்லைன் மற்றும் பணிபுரியும் தேர்வர்களுக்கான வகுப்புகள்',
      'online',
      'UPSC',
      'Live interactive evening, weekend, and structured recorded pathways built for college students and working professionals.',
      'கல்லூரி மாணவர்கள் மற்றும் பணிபுரிவோருக்கான மாலை நேர மற்றும் வார இறுதி ஆன்லைன் வகுப்புகள்.',
      3
    ).lastInsertRowid
  );

  const catTestId = Number(
    insertCat.run(
      'Test Series & Evaluation Programmes',
      'தேர்வுத் தொடர் மற்றும் மதிப்பீட்டுத் திட்டங்கள்',
      'test-series',
      'Test Series',
      'Prelims objective test cycles and Mains answer-sheet evaluation frameworks with analytical mentor feedback.',
      'பயிற்சித் தேர்வுகள், விடைத்தாள் மதிப்பீடு மற்றும் நுணுக்கமான வழிகாட்டுதல்.',
      4
    ).lastInsertRowid
  );

  // 2. Seed Proposed Course Catalogue (Section 09)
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
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'preview', ?, ?)
  `);

  const insertModule = db.prepare(`
    INSERT INTO course_modules (course_id, title, title_ta, subject_area, hours_estimate, topics_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const coursesData = [
    {
      categoryId: catUpscId,
      slug: 'upsc-gs-foundation-programme',
      title: 'UPSC GS Foundation Programme (Prelims cum Mains)',
      titleTa: 'யுபிஎஸ்சி பொதுப் பாடங்கள் அடிப்படைத் திட்டம் (முதல்நிலை மற்றும் முதன்மை)',
      examTrack: 'UPSC',
      shortDescription:
        'A structured multi-stage classroom and live-online foundation covering NCERT fundamentals, GS Papers I–IV, Essay, CSAT orientation, and integrated answer writing.',
      shortDescriptionTa:
        'என்சிஇஆர்டி அடிப்படை முதல் பொதுப் பாடத் தாள்கள் I–IV, கட்டுரை மற்றும் விடை எழுதும் பயிற்சி வரையிலான முழுமையான அடிப்படை வகுப்பு.',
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
      languages: ['English', 'Bilingual'],
      duration: '12 Months Instructional Cycle',
      scheduleSummary: 'Monday to Friday · Structured morning or evening cohorts (IST)',
      thumbnailUrl: '/images/course-upsc-foundation.jpg',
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
      featured: true,
      sortOrder: 1,
      modules: [
        {
          title: 'Stage I: Conceptual Bridge (NCERT Foundations)',
          subjectArea: 'Core Fundamentals',
          hoursEstimate: '60+ Hours',
          topics: ['Indian Constitution at Work', 'Physical & Indian Geography Basics', 'Ancient & Medieval Historical Frameworks', 'Macroeconomic Principles'],
        },
        {
          title: 'Stage II: Indian Polity, Governance & International Relations (GS-II)',
          subjectArea: 'Polity & Governance',
          hoursEstimate: '110+ Hours',
          topics: ['Constitutional Framework & Amendments', 'Parliament, Federalism & Judiciary', 'Welfare Governance & Statutory Bodies', 'India & Neighbourhood Diplomacy'],
        },
        {
          title: 'Stage III: Economy, Environment & Science (GS-III)',
          subjectArea: 'Economy & Ecology',
          hoursEstimate: '115+ Hours',
          topics: ['Monetary Policy, Fiscal Architecture & Budgeting', 'Agriculture & Supply Chains', 'Biodiversity, Climate Conventions & EIA', 'Emerging Technologies & Internal Security'],
        },
        {
          title: 'Stage IV: History, Society, Ethics & Essay (GS-I & GS-IV)',
          subjectArea: 'Culture & Ethics',
          hoursEstimate: '105+ Hours',
          topics: ['Modern Indian National Movement', 'Post-Independence & Indian Society', 'Philosophical & Administrative Ethics', 'Case Study Frameworks & Philosophical Essays'],
        },
      ],
      faqs: [
        {
          question: 'Do I need prior humanities knowledge before joining the Foundation Programme?',
          answer: 'No. The programme opens with structured NCERT bridge modules designed to orient engineering, science, commerce, and humanities graduates equally.',
        },
        {
          question: 'Are course fees finalized publicly on this preview page?',
          answer: 'Course fee schedules will be confirmed and published upon official batch launch. You can request academic counselling to receive updates once confirmed.',
        },
      ],
    },
    {
      categoryId: catUpscId,
      slug: 'upsc-integrated-prelims-mains',
      title: 'UPSC Integrated Prelims & Mains Programme',
      titleTa: 'யுபிஎஸ்சி ஒருங்கிணைந்த முதல்நிலை மற்றும் முதன்மைத் தேர்வு திட்டம்',
      examTrack: 'UPSC',
      shortDescription:
        'Unified preparation framework connecting Prelims factual precision with Mains analytical depth and continuous current affairs integration.',
      shortDescriptionTa:
        'முதல்நிலைத் தேர்வுத் துல்லியத்தையும் முதன்மைத் தேர்வுப் பகுப்பாய்வையும் ஒருங்கிணைக்கும் முழுமையான பயிற்சி.',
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
      thumbnailUrl: '/images/academy-welcome.jpg',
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
      featured: true,
      sortOrder: 2,
      modules: [
        {
          title: 'Integrated Prelims & Mains Static Core',
          subjectArea: 'GS Papers I–III',
          hoursEstimate: '240+ Hours',
          topics: ['Constitutional Law & Polity', 'Modern History & Culture', 'Macroeconomy & External Sector', 'Geomorphology & Climatology'],
        },
        {
          title: 'Ethics, Integrity & Essay Craft',
          subjectArea: 'GS Paper IV & Essay',
          hoursEstimate: '75+ Hours',
          topics: ['Public Service Values', 'Emotional Intelligence in Governance', 'Structured Argumentation for Essays'],
        },
      ],
      faqs: [
        {
          question: 'When does the batch shift exclusively toward Prelims revision?',
          answer: 'Approximately 100 days prior to the UPSC Prelims window, the cohort transitions systematically to full-length objective revision and CSAT drills.',
        },
      ],
    },
    {
      categoryId: catOnlineId,
      slug: 'upsc-online-evening-programme',
      title: 'UPSC Online Evening Programme (Working Professionals & Students)',
      titleTa: 'யுபிஎஸ்சி ஆன்லைன் மாலை நேரப் பயிற்சி (பணிபுரிவோர் மற்றும் மாணவர்கள்)',
      examTrack: 'UPSC',
      shortDescription:
        'Live interactive weekday evening sessions (IST) paired with structured weekend revision and recorded access for working professionals and college students.',
      shortDescriptionTa:
        'பணிபுரியும் தேர்வர்கள் மற்றும் கல்லூரி மாணவர்களுக்காக வடிவமைக்கப்பட்ட நேரலை மாலை நேர ஆன்லைன் வகுப்புகள்.',
      overview:
        'Inspired by the scheduling realities of working engineers, corporate analysts, educators, and university undergraduates, this programme delivers full UPSC GS + CSAT structure in distraction-free evening IST slots with flexible recorded catch-up.',
      whoShouldJoin: [
        'Full-time working professionals balancing 9-to-6 careers alongside UPSC preparation.',
        'Undergraduate students wanting disciplined evening preparation without relocating.',
        'Aspirants across Tamil Nadu districts seeking high-touch live academic instruction online.',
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
      languages: ['English', 'Bilingual'],
      duration: '12 Months Live + Extended Revision Access',
      scheduleSummary: 'Monday to Friday · 7:00 PM – 9:30 PM IST + Saturday Practice Clinic',
      thumbnailUrl: '/images/course-online-learning.svg',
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
      featured: true,
      sortOrder: 3,
      modules: [
        {
          title: 'Evening Core: Polity, Economy & Modern History',
          subjectArea: 'Foundation Pillars',
          hoursEstimate: '180+ Hours',
          topics: ['High-Yield Polity Articles & Judgments', 'Fiscal Policy & Banking Architecture', 'Freedom Struggle Chronology'],
        },
        {
          title: 'Weekend Synthesis: Geography, Environment, CSAT & Answer Writing',
          subjectArea: 'Applied & Analytical',
          hoursEstimate: '140+ Hours',
          topics: ['Indian Physiography & Monsoon Dynamics', 'Biodiversity & Climate Action', 'Weekend 2-Hour Answer Writing Lab'],
        },
      ],
      faqs: [
        {
          question: 'What happens if work commitments cause me to miss a live evening class?',
          answer: 'Structured session recordings and class handouts remain accessible inside the planned online schedule so you can catch up over the weekend.',
        },
      ],
    },
    {
      categoryId: catTnpscId,
      slug: 'tnpsc-group-1-comprehensive',
      title: 'TNPSC Group I Comprehensive Programme (Prelims, Mains & Interview)',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் I முழுமையான பயிற்சித் திட்டம்',
      examTrack: 'TNPSC',
      shortDescription:
        'End-to-end preparation tailored to the Tamil Nadu Public Service Commission Group I syllabus including Unit 8, Unit 9, Tamil eligibility, and descriptive Mains papers.',
      shortDescriptionTa:
        'யூனிட் 8, யூனிட் 9, தமிழ் தகுதித் தாள் மற்றும் முதன்மைத் தேர்வுக்கான முழுமையான டிஎன்பிஎஸ்சி குரூப் I வழிகாட்டுதல்.',
      overview:
        'Crafted specifically for aspirants targeting Deputy Collector, DSP, and Group I state administrative services in Tamil Nadu. Combines deep coverage of Samacheer Kalvi fundamentals, Tamil heritage & socio-political history (Unit 8), Development Administration in Tamil Nadu (Unit 9), and descriptive Mains writing.',
      whoShouldJoin: [
        'Graduates across Tamil Nadu preparing seriously for TNPSC Group I administrative cadres.',
        'Bilingual aspirants looking for equal clarity in both English and Tamil terminology.',
      ],
      learningObjectives: [
        'Build mastery over TNPSC Units 1–10 and Tamil Nadu specific administrative frameworks.',
        'Practice structured descriptive answers tailored to TNPSC Mains Paper I, II, III & IV.',
        'Strengthen aptitude & mental ability for high Prelims cut-off margins.',
      ],
      highlights: [
        'Dedicated deep-dive modules for Unit 8 (Tamil Heritage) & Unit 9 (TN Administration)',
        'Samacheer Kalvi structured revision guides paired with reference volumes',
        'Bilingual English & Tamil technical glossaries',
        'Compulsory Tamil Eligibility Paper workshop',
      ],
      learningModes: ['Classroom', 'Live Online', 'Weekend'],
      languages: ['Bilingual', 'English', 'Tamil'],
      duration: '10 Months Instructional Programme',
      scheduleSummary: 'Morning Classroom & Live Online Cohorts (IST)',
      thumbnailUrl: '/images/course-tnpsc.svg',
      assessmentStructure:
        'Unit-wise objective tests aligned to TNPSC patterns, full-length 200-question OMR simulations, and Mains descriptive evaluation.',
      studyMaterialsSummary:
        'Unit-wise compiled notes incorporating Samacheer textbooks, Tamil Nadu Budget/Policy highlights, and Tamil glossaries.',
      mentorshipSummary:
        'Guided study pacing from Prelims factual consolidation to Mains descriptive presentation.',
      admissionProcessSteps: [
        'Submit an enquiry selecting TNPSC Group I and preferred medium (English/Tamil/Bilingual).',
        'Discuss study baseline with our TNPSC academic team.',
        'Confirm batch enrollment upon official commencement announcement.',
      ],
      featured: true,
      sortOrder: 4,
      modules: [
        {
          title: 'TNPSC Prelims Units I–VII & Aptitude Mastery',
          subjectArea: 'Core GS & Mental Ability',
          hoursEstimate: '150+ Hours',
          topics: ['General Science & Current Events', 'Indian Polity & Geography', 'Indian Economy & National Movement', 'Aptitude & Mental Ability Drills'],
        },
        {
          title: 'Unit 8 & Unit 9: Tamil Heritage & Development Administration',
          subjectArea: 'Tamil Nadu Focus',
          hoursEstimate: '95+ Hours',
          topics: ['Sangam Literature & Thirukkural Administrative Ethics', 'Social Justice & Reform Movements in TN', 'E-Governance, Welfare Schemes & Industrial Growth of Tamil Nadu'],
        },
        {
          title: 'Group I Descriptive Mains & Tamil Eligibility',
          subjectArea: 'Mains Writing',
          hoursEstimate: '110+ Hours',
          topics: ['Compulsory Tamil Eligibility Practice', 'Modern History of India & Tamil Culture', 'Social Issues & Indian Administration'],
        },
      ],
      faqs: [
        {
          question: 'Can I write notes and attend explanations in Tamil or English?',
          answer: 'Yes. Bilingual batches clearly explain conceptual terms in both Tamil and English, and you may opt for English or Tamil medium study packs as preferred.',
        },
      ],
    },
    {
      categoryId: catTnpscId,
      slug: 'tnpsc-group-2-2a-foundation',
      title: 'TNPSC Group II & IIA Integrated Foundation',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் II மற்றும் IIA ஒருங்கிணைந்த பயிற்சி',
      examTrack: 'TNPSC',
      shortDescription:
        'Structured bilingual classroom and online preparation covering Prelims, General Tamil / General English, and Group II Mains written expression.',
      shortDescriptionTa:
        'பொதுத் தமிழ் / பொது ஆங்கிலம் மற்றும் முதன்மைத் தேர்வுக்கான முழுமையான குரூப் II & IIA பயிற்சி.',
      overview:
        'Designed in alignment with updated TNPSC Group II and IIA examination patterns, focusing strongly on high-scoring General Studies, Language paper precision, and structured Mains answer formatting.',
      whoShouldJoin: [
        'Graduates preparing for Sub-Registrar, Municipal Commissioner, Assistant Section Officer, and Group IIA cadres.',
      ],
      learningObjectives: [
        'Achieve accuracy across 100 language questions and 100 General Studies + Aptitude questions.',
        'Build concise written competence for descriptive Group II Mains tasks.',
      ],
      highlights: [
        'Balanced General Tamil & General English orientation',
        'Line-by-line Samacheer textbook conceptual mapping',
        'Timed OMR & Mains answer practice tests',
      ],
      learningModes: ['Classroom', 'Live Online'],
      languages: ['Bilingual', 'Tamil', 'English'],
      duration: '8 Months',
      scheduleSummary: 'Morning & Weekend Schedules (IST)',
      thumbnailUrl: '/images/course-tnpsc.svg',
      assessmentStructure: 'Sectional tests, full mock Prelims papers, and written evaluation checkpoints.',
      studyMaterialsSummary: 'Samacheer-aligned study booklets and topic-wise practice question sheets.',
      mentorshipSummary: 'Scheduled doubt resolution and study roadmap check-ins.',
      admissionProcessSteps: ['Request academic counselling.', 'Select preferred medium and schedule.', 'Complete confirmation once dates open.'],
      featured: false,
      sortOrder: 5,
      modules: [
        {
          title: 'Language Paper & Core General Studies',
          subjectArea: 'Group II Prelims',
          hoursEstimate: '160+ Hours',
          topics: ['General Tamil / General English Grammar & Literature', 'Indian Polity & Economy', 'Unit 8 & Unit 9 Foundations'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catTnpscId,
      slug: 'tnpsc-group-4-vao-intensive',
      title: 'TNPSC Group IV & VAO Intensive Foundation',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் IV & விஏஓ சிறப்புப் பயிற்சி',
      examTrack: 'TNPSC',
      shortDescription:
        'Focused syllabus coverage from 6th–12th Samacheer fundamentals, Tamil Eligibility-cum-Scoring Paper, General Studies, and Mental Ability speed drills.',
      shortDescriptionTa:
        '6 முதல் 12ஆம் வகுப்பு சமச்சீர் பாடத்திட்டம், பொதுத் தமிழ் மற்றும் கணித வேகப் பயிற்சி.',
      overview:
        'A high-discipline preparation track dedicated to accuracy and recall across all 200 objective questions of TNPSC Group IV & VAO.',
      whoShouldJoin: ['SSLC, HSC, and degree holders targeting Group IV / Village Administrative Officer services across Tamil Nadu.'],
      learningObjectives: ['Master Samacheer 6th–12th Tamil & GS thoroughly.', 'Improve calculation speed across 25 Aptitude questions.'],
      highlights: ['Complete 6th–12th textbook revision cycles', 'Daily 50-question micro-drills', 'Accessible Tamil & bilingual explanations'],
      learningModes: ['Classroom', 'Live Online', 'Weekend'],
      languages: ['Tamil', 'Bilingual'],
      duration: '6 Months',
      scheduleSummary: 'Weekday & Weekend Sessions (IST)',
      thumbnailUrl: '/images/course-tnpsc.svg',
      assessmentStructure: 'Daily recall quizzes + weekly 200-question OMR evaluations.',
      studyMaterialsSummary: 'Structured Tamil & GS revision workbooks.',
      mentorshipSummary: 'Regular score tracking and revision guidance.',
      admissionProcessSteps: ['Submit enquiry form.', 'Attend orientation briefing.', 'Confirm batch seat.'],
      featured: false,
      sortOrder: 6,
      modules: [
        {
          title: 'Pothu Tamil & Samacheer GS Mastery',
          subjectArea: 'Group IV Core',
          hoursEstimate: '140+ Hours',
          topics: ['Part A: Ilakkanam', 'Part B: Ilakkiyam', 'Part C: Tamil Scholars & Culture', 'GS & Aptitude Speed Lab'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catUpscId,
      slug: 'upsc-csat-mastery-programme',
      title: 'UPSC CSAT Comprehension & Quantitative Readiness',
      titleTa: 'யுபிஎஸ்சி CSAT பாடத்திட்ட சிறப்புப் பயிற்சி',
      examTrack: 'UPSC',
      shortDescription:
        'Targeted analytical programme tackling evolving UPSC Prelims Paper-II difficulty across Reading Comprehension, Number System, Permutation, and Logical Reasoning.',
      shortDescriptionTa:
        'யுபிஎஸ்சி முதல்நிலைத் தாள்-2 வாசிப்புப் புரிதல் மற்றும் கணிதத் திறன் பயிற்சி.',
      overview:
        'Specifically designed to remove the CSAT bottleneck by building structured logical reasoning and elimination comfort without rushing through formulas.',
      whoShouldJoin: ['Aspirants from non-mathematics backgrounds or repeaters seeking reliable comfort above the CSAT qualifying threshold.'],
      learningObjectives: ['Solve inference & assumption comprehension passages reliably.', 'Build accuracy in high-weightage quantitative topics.'],
      highlights: ['Inference-first RC decoding method', 'Topic-graded problem sets from basic to UPSC level', 'Timed 2-hour sectional simulation tests'],
      learningModes: ['Live Online', 'Classroom', 'Weekend'],
      languages: ['English'],
      duration: '12 Weeks',
      scheduleSummary: 'Weekend & Evening Slots (IST)',
      thumbnailUrl: '/images/course-test-series.svg',
      assessmentStructure: '8 sectional tests + 5 full-length CSAT simulations.',
      studyMaterialsSummary: 'Graded practice sheets & annotated PYQ solution manuals.',
      mentorshipSummary: 'Individual attempt-strategy diagnosis.',
      admissionProcessSteps: ['Enquire online.', 'Take diagnostic baseline check.', 'Join upcoming CSAT cohort.'],
      featured: false,
      sortOrder: 7,
      modules: [
        {
          title: 'Reading Comprehension & Analytical Logic',
          subjectArea: 'CSAT Paper II',
          hoursEstimate: '36 Hours',
          topics: ['Assumption vs Corollary', 'Main Idea Synthesis', 'Syllogisms & Data Sufficiency'],
        },
        {
          title: 'Quantitative & Permutation Foundations',
          subjectArea: 'CSAT Numeracy',
          hoursEstimate: '44 Hours',
          topics: ['Number System & Divisibility', 'Percentages, Ratios & Averages', 'Permutations, Combinations & Probability'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catTestId,
      slug: 'upsc-prelims-test-series',
      title: 'UPSC Prelims Structured Test Series',
      titleTa: 'யுபிஎஸ்சி முதல்நிலைத் தேர்வுத் தொடர்',
      examTrack: 'Test Series',
      shortDescription:
        'Multi-tier objective test cycle featuring NCERT tests, subject-wise analytical papers, Current Affairs rounds, CSAT mocks, and detailed explanatory solutions.',
      shortDescriptionTa:
        'என்சிஇஆர்டி, பாடவாரியான தேர்வுகள், நடப்பு நிகழ்வுகள் மற்றும் முழு மாதிரித் தேர்வுத் தொடர்.',
      overview:
        'Built to simulate the analytical rigor and conceptual traps of modern UPSC Prelims papers, paired with structured performance diagnostics and post-test revision notes.',
      whoShouldJoin: ['Self-study aspirants and classroom students preparing systematically for upcoming UPSC Prelims.'],
      learningObjectives: ['Calibrate risk-taking vs elimination ratios.', 'Identify blind spots across static & current themes early.'],
      highlights: ['Tiered progression: Fundamental -> Sectional -> Full Length', 'Detailed explanations referencing official sources', 'Flexible online + offline OMR evaluation'],
      learningModes: ['Classroom', 'Live Online'],
      languages: ['English'],
      duration: '5 Months Test Cycle',
      scheduleSummary: 'Scheduled Sundays · 9:30 AM IST (with flexible attempt window)',
      thumbnailUrl: '/images/course-test-series.svg',
      assessmentStructure: 'Structured sectional + full-length GS & CSAT evaluation cycle.',
      studyMaterialsSummary: 'Comprehensive test explanation dossiers after every test.',
      mentorshipSummary: 'Post-test error-log analysis templates.',
      admissionProcessSteps: ['Submit test-series enquiry.', 'Review test calendar.', 'Confirm enrollment.'],
      featured: true,
      sortOrder: 8,
      modules: [
        {
          title: 'Tier 1 & 2: Fundamental & Subject-Wise Tests',
          subjectArea: 'Prelims Assessment',
          hoursEstimate: '20 Sectional Tests',
          topics: ['Polity & Governance', 'Economy & Budget', 'History & Art Culture', 'Geography & Ecology'],
        },
        {
          title: 'Tier 3: Comprehensive Full-Length GS & CSAT Mocks',
          subjectArea: 'Simulation',
          hoursEstimate: '10 Full Mocks',
          topics: ['GS Paper I Simulations', 'CSAT Paper II Simulations', 'Current Affairs Consolidation'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catTestId,
      slug: 'upsc-mains-answer-writing-test-series',
      title: 'UPSC Mains Answer Writing & Evaluation Series',
      titleTa: 'யுபிஎஸ்சி முதன்மைத் தேர்வு விடை எழுதும் பயிற்சித் தொடர்',
      examTrack: 'Test Series',
      shortDescription:
        'Structured descriptive test series covering GS Papers I–IV and Essay with rubric-based line-by-line evaluation and model approach frameworks.',
      shortDescriptionTa:
        'பொதுப் பாடத் தாள்கள் I–IV மற்றும் கட்டுரைக்கான நுணுக்கமான விடைத்தாள் மதிப்பீட்டுத் தொடர்.',
      overview:
        'Focused on transforming raw subject knowledge into structured, high-clarity 150-word and 250-word UPSC Mains answers under strict exam time constraints.',
      whoShouldJoin: ['Aspirants who have covered basic GS reading and need structured answer-sheet evaluation and directive word mastery.'],
      learningObjectives: ['Master directive keywords (Discuss, Critically Analyze, Examine).', 'Incorporate diagrams, constitutional articles, and committees seamlessly.'],
      highlights: ['Time-bound evaluation with qualitative rubric commentary', 'Model answer approach frameworks', 'One-on-one copy review options'],
      learningModes: ['Classroom', 'Live Online'],
      languages: ['English'],
      duration: '4–6 Months Flexible Window',
      scheduleSummary: 'Weekly / Bi-Weekly Evaluation Cycle (IST)',
      thumbnailUrl: '/images/course-test-series.svg',
      assessmentStructure: 'Sectional GS I–IV tests, Ethics Case Studies, Essay tests, and full-length simulation pairs.',
      studyMaterialsSummary: 'Value-addition model answer synopsis sheets.',
      mentorshipSummary: 'Detailed rubric review on structure, content relevance, and presentation.',
      admissionProcessSteps: ['Enquire for Mains Test Series.', 'Receive proposed test schedule.', 'Confirm registration.'],
      featured: false,
      sortOrder: 9,
      modules: [
        {
          title: 'GS I–IV Sectional & Full-Length Evaluation',
          subjectArea: 'Mains Evaluation',
          hoursEstimate: '16–24 Tests',
          topics: ['Introduction-Body-Conclusion Precision', 'Data & Constitutional Case Citations', 'Ethics Stakeholder Frameworks'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catOnlineId,
      slug: 'upsc-weekend-programme',
      title: 'UPSC Weekend Classroom & Hybrid Programme',
      titleTa: 'யுபிஎஸ்சி வார இறுதிப் பயிற்சித் திட்டம்',
      examTrack: 'UPSC',
      shortDescription:
        'Intensive Saturday and Sunday academic sessions (IST) tailored for college undergraduates and professionals who prefer focused weekend blocks.',
      shortDescriptionTa:
        'சனி மற்றும் ஞாயிற்றுக்கிழமைகளில் நடைபெறும் சிறப்பான யுபிஎஸ்சி பயிற்சி வகுப்புகள்.',
      overview:
        'Provides structured weekend lectures paired with curated weekday self-study guides so students build momentum consistently throughout the week.',
      whoShouldJoin: ['College students in Chennai/Tamil Nadu and weekday working professionals seeking interactive weekend sessions.'],
      learningObjectives: ['Cover full GS framework systematically over weekend blocks.', 'Maintain guided Monday–Friday self-study execution.'],
      highlights: ['Full Saturday & Sunday classroom/hybrid sessions', 'Structured Monday–Friday reading tracker', 'Integrated weekly recap assessments'],
      learningModes: ['Weekend', 'Classroom', 'Live Online'],
      languages: ['English', 'Bilingual'],
      duration: '15 Months',
      scheduleSummary: 'Saturday & Sunday · 9:30 AM – 4:30 PM IST',
      thumbnailUrl: '/images/hero-aspirants.jpg',
      assessmentStructure: 'Sunday evening objective/subjective synthesis checkpoints.',
      studyMaterialsSummary: 'Weekend digest handouts + full modular workbooks.',
      mentorshipSummary: 'Weekly target planning every Sunday.',
      admissionProcessSteps: ['Request counselling.', 'Verify schedule fit.', 'Confirm admission upon launch.'],
      featured: false,
      sortOrder: 10,
      modules: [
        {
          title: 'Weekend Core Syllabus & Weekly Self-Study Sync',
          subjectArea: 'Hybrid Foundation',
          hoursEstimate: '360+ Classroom Hours',
          topics: ['Polity & Economy Blocks', 'History, Geography & Ecology Blocks', 'Current Affairs & Answer Writing Workshops'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catUpscId,
      slug: 'upsc-optional-interview-guidance',
      title: 'UPSC Optional Subject & Personality Test Readiness',
      titleTa: 'யுபிஎஸ்சி விருப்பப் பாடம் மற்றும் நேர்முகத் தேர்வு வழிகாட்டுதல்',
      examTrack: 'UPSC',
      shortDescription:
        'Dedicated academic modules for selected UPSC Optional papers alongside balanced, ethical DAF analysis and interview readiness preparation.',
      shortDescriptionTa:
        'விருப்பப் பாடப் பயிற்சி மற்றும் ஆளுமைத் தேர்வு (DAF) வழிகாட்டுதல் திட்டம்.',
      overview:
        'Supports Mains-stage and interview-stage aspirants in developing deep conceptual command over Optional Paper I & II and clear, balanced administrative articulation.',
      whoShouldJoin: ['Aspirants finalizing Optional subjects or preparing for Mains/Personality Test stages.'],
      learningObjectives: ['Align Optional thinkers and case studies with contemporary relevance.', 'Build composed, honest, and well-reasoned DAF responses.'],
      highlights: ['Structured Optional Paper I & II syllabus mapping', 'Periodic Optional answer writing drills', 'Balanced DAF-review mock panel orientation'],
      learningModes: ['Classroom', 'Live Online'],
      languages: ['English'],
      duration: '4–5 Months (Optional) / Stage-Based (Interview)',
      scheduleSummary: 'Scheduled Afternoon / Weekend Slots (IST)',
      thumbnailUrl: '/images/academy-welcome.jpg',
      assessmentStructure: 'Topic-wise Optional tests and structured mock interview feedback.',
      studyMaterialsSummary: 'Optional syllabus roadmaps & model conceptual notes.',
      mentorshipSummary: 'Personalized Optional writing review.',
      admissionProcessSteps: ['Enquire specifying your chosen Optional subject.', 'Confirm subject availability.', 'Register when cohort opens.'],
      featured: false,
      sortOrder: 11,
      modules: [
        {
          title: 'Optional Paper I & II Conceptual Architecture',
          subjectArea: 'Optional Modules',
          hoursEstimate: '180+ Hours',
          topics: ['Core Thinkers & Theories', 'Indian Context Application', 'Previous Year Trend Mapping'],
        },
      ],
      faqs: [],
    },
    {
      categoryId: catTestId,
      slug: 'tnpsc-integrated-test-series',
      title: 'TNPSC Group I & II/IIA Bilingual Test Series',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் I & II/IIA இருமொழித் தேர்வுத் தொடர்',
      examTrack: 'Test Series',
      shortDescription:
        'Standardized Samacheer-linked Prelims OMR mock series and descriptive Mains evaluation available in both English and Tamil.',
      shortDescriptionTa:
        'தமிழ் மற்றும் ஆங்கிலத்தில் சமச்சீர் பாடநூல் அடிப்படையிலான முதல்நிலை மற்றும் முதன்மைத் தேர்வுத் தொடர்.',
      overview:
        'Crafted meticulously around TNPSC recent trend shifts—emphasizing assertion-reason clarity, Unit 8/9 depth, and Tamil Eligibility precision.',
      whoShouldJoin: ['TNPSC Group I, II & IIA aspirants evaluating their readiness across Tamil & English mediums.'],
      learningObjectives: ['Eliminate careless OMR errors.', 'Benchmark Unit 8, Unit 9, and Aptitude speed.'],
      highlights: ['Bilingual English & Tamil test papers', 'Full Unit 8 & 9 coverage', 'Detailed explanation keys'],
      learningModes: ['Classroom', 'Live Online'],
      languages: ['Bilingual', 'Tamil', 'English'],
      duration: '4 Months Cycle',
      scheduleSummary: 'Scheduled Sundays · 10:00 AM IST',
      thumbnailUrl: '/images/course-tnpsc.svg',
      assessmentStructure: 'Subject tests, revision mocks, and full 200-question simulations.',
      studyMaterialsSummary: 'Bilingual explanation booklets.',
      mentorshipSummary: 'Section-wise accuracy diagnostics.',
      admissionProcessSteps: ['Enquire selecting target TNPSC exam.', 'Choose medium.', 'Confirm batch registration.'],
      featured: false,
      sortOrder: 12,
      modules: [
        {
          title: 'Samacheer Prelims & Unit 8/9 Assessment Cycle',
          subjectArea: 'TNPSC Testing',
          hoursEstimate: '25+ Tests',
          topics: ['Class 6–12 Science & Social', 'Unit 8 & 9 Comprehensive', 'Full-Length Mock Cycles'],
        },
      ],
      faqs: [],
    },
  ];

  const courseIdsBySlug: Record<string, number> = {};
  for (const c of coursesData) {
    const res = insertCourse.run(
      c.categoryId,
      c.slug,
      c.title,
      c.titleTa,
      c.examTrack,
      c.shortDescription,
      c.shortDescriptionTa,
      c.overview,
      JSON.stringify(c.whoShouldJoin),
      JSON.stringify(c.learningObjectives),
      JSON.stringify(c.highlights),
      JSON.stringify(c.learningModes),
      JSON.stringify(c.languages),
      c.duration,
      c.scheduleSummary,
      null,
      0,
      c.assessmentStructure,
      c.studyMaterialsSummary,
      c.mentorshipSummary,
      JSON.stringify(c.admissionProcessSteps),
      c.thumbnailUrl,
      null,
      `${c.title} | VK IAS ACADEMY`,
      c.shortDescription,
      JSON.stringify(c.faqs),
      c.featured ? 1 : 0,
      c.sortOrder
    );
    const courseId = Number(res.lastInsertRowid);
    courseIdsBySlug[c.slug] = courseId;

    c.modules.forEach((mod, idx) => {
      insertModule.run(
        courseId,
        mod.title,
        '',
        mod.subjectArea,
        mod.hoursEstimate,
        JSON.stringify(mod.topics),
        idx + 1
      );
    });
  }

  // 3. Seed Proposed Upcoming Batches (with future IST dates + one past date to verify past-batch exclusion!)
  const insertBatch = db.prepare(`
    INSERT INTO batches (
      course_id, batch_code, exam_track, commencement_date, timing_ist,
      duration, learning_mode, language, admission_status, brochure_url, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'preview')
  `);

  insertBatch.run(
    courseIdsBySlug['upsc-gs-foundation-programme'],
    'VK-UPSC-GS-2027-A',
    'UPSC',
    '2027-01-11',
    '09:30 AM – 12:30 PM IST (Mon–Fri)',
    '12 Months',
    'Classroom',
    'English',
    'Enquiry Open'
  );
  insertBatch.run(
    courseIdsBySlug['upsc-online-evening-programme'],
    'VK-UPSC-EVE-2027-A',
    'UPSC',
    '2027-01-18',
    '07:00 PM – 09:30 PM IST (Mon–Fri)',
    '12 Months',
    'Live Online',
    'English',
    'Enquiry Open'
  );
  insertBatch.run(
    courseIdsBySlug['tnpsc-group-1-comprehensive'],
    'VK-TNPSC-G1-2027-A',
    'TNPSC',
    '2027-01-25',
    '10:00 AM – 01:00 PM IST (Mon–Fri)',
    '10 Months',
    'Classroom',
    'Bilingual',
    'Upcoming'
  );
  insertBatch.run(
    courseIdsBySlug['tnpsc-group-2-2a-foundation'],
    'VK-TNPSC-G2-2027-A',
    'TNPSC',
    '2027-02-01',
    '06:30 PM – 08:30 PM IST (Mon–Fri)',
    '8 Months',
    'Live Online',
    'Tamil',
    'Upcoming'
  );
  insertBatch.run(
    courseIdsBySlug['upsc-weekend-programme'],
    'VK-UPSC-WKD-2027-A',
    'UPSC',
    '2027-02-06',
    '09:30 AM – 04:30 PM IST (Sat–Sun)',
    '15 Months',
    'Weekend',
    'English',
    'Upcoming'
  );
  insertBatch.run(
    courseIdsBySlug['upsc-prelims-test-series'],
    'VK-TS-PRE-2027-A',
    'Test Series',
    '2027-01-10',
    '09:30 AM IST (Sundays)',
    '5 Months',
    'Live Online',
    'English',
    'Enquiry Open'
  );
  // Intentional past batch (2026-10-05) to verify automatic exclusion from upcoming views
  insertBatch.run(
    courseIdsBySlug['upsc-gs-foundation-programme'],
    'VK-UPSC-ARCHIVE-2026',
    'UPSC',
    '2026-10-05',
    '09:30 AM – 12:30 PM IST',
    '12 Months',
    'Classroom',
    'English',
    'Closed'
  );

  // 4. Seed Test Series Overview Entries
  const insertTs = db.prepare(`
    INSERT INTO test_series (slug, title, exam_track, tests_count_label, mode, evaluation_summary, schedule_summary, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'preview')
  `);
  insertTs.run(
    'upsc-prelims-cycle',
    'UPSC CSE Prelims Analytical Test Cycle',
    'UPSC',
    'Structured Tiered Prelims & CSAT Framework',
    'Classroom & Live Online',
    'Automated OMR / online analytics mapping subject accuracy, negative marking ratio, and NCERT vs current affairs gap.',
    'Proposed Sunday 9:30 AM IST cycle with flexible online window.',
  );
  insertTs.run(
    'upsc-mains-evaluation',
    'UPSC CSE Mains Answer-Writing & Rubric Evaluation',
    'UPSC',
    'GS Papers I–IV, Ethics Case Studies & Essay',
    'Classroom & Live Online',
    'Qualitative rubric feedback assessing question-demand adherence, structural hierarchy, diagrams, and committee citations.',
    'Weekly / bi-weekly submission window in IST.',
  );
  insertTs.run(
    'tnpsc-bilingual-tests',
    'TNPSC Group I, II & IV Bilingual Assessment Series',
    'TNPSC',
    'Unit-Wise Samacheer + Unit 8/9 + Full Mock Cycle',
    'Classroom & Live Online',
    'Bilingual Tamil & English explanatory keys with dedicated descriptive review for Group I & II Mains.',
    'Scheduled Sunday 10:00 AM IST cohorts.',
  );

  // 5. Seed Editorial Current Affairs & Blog Articles (Distinguishing Official Facts vs Academy Commentary)
  const insertArticle = db.prepare(`
    INSERT INTO articles (
      slug, kind, title, title_ta, category, summary, content_markdown,
      official_reference_note, source_attribution, author_name, featured_image,
      reading_time_minutes, published_date, updated_date, is_featured, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'preview')
  `);

  insertArticle.run(
    'cooperative-federalism-finance-commission-framework',
    'current-affairs',
    'Cooperative Federalism & Fiscal Devolution: Analytical Framework for GS-II & GS-III',
    'கூட்டுறவு கூட்டாட்சி மற்றும் நிதிப் பகிர்வு: முதன்மைத் தேர்வுப் பார்வை',
    'Indian Polity',
    'An academic examination of vertical and horizontal fiscal devolution principles under Article 280 and how aspirants should structure constitutional arguments.',
    `## Relevance to UPSC & TNPSC Syllabi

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
    'Academic Study Brief — Based on constitutional provisions under Article 280 of the Constitution of India. Distinguished from official government press releases.',
    'Constitution of India (Article 280); Finance Commission Public Archives (fincomindia.nic.in)',
    'VK IAS Academic Editorial Desk (Preview Sample)',
    '/images/editorial-current-affairs.svg',
    6,
    '2026-12-03',
    '2026-12-03',
    1
  );

  insertArticle.run(
    'tamil-nadu-industrial-green-corridor-governance',
    'current-affairs',
    'Industrial Policy, Water Resilience & Green Transition in Tamil Nadu (Unit 9 Study Guide)',
    'தமிழ்நாட்டின் தொழில் கொள்கை மற்றும் பசுமை வளர்ச்சி (யூனிட் 9)',
    'Tamil Nadu Affairs',
    'Connecting state-level industrial diversification, MSME clusters, and renewable energy transition to TNPSC Unit 9 and UPSC GS-III frameworks.',
    `## Syllabus Mapping

Relevant for **TNPSC Group I & II (Unit 9: Development Administration in Tamil Nadu)** and **UPSC Mains GS Paper III (Infrastructure, Energy & Inclusive Growth)**.

## Core Analytical Themes

### 1. Balanced Regional Industrialization
Examining how distributed industrial parks and sector-specific corridors diversify employment beyond metropolitan centres while requiring synchronized skill development.

### 2. Urban Water & Climate Resilience
Integrating watershed restoration, stormwater management, and industrial water recycling into state urban governance policy.

### 3. Academic Study Tip for Bilingual Aspirants
When writing TNPSC Mains answers, link constitutional welfare objectives (Directive Principles) with concrete administrative delivery mechanisms.`,
    'Academic Analysis — Prepared as a sample study framework. Refer to official Tamil Nadu Policy Notes (tn.gov.in) for primary statutory statistics.',
    'Tamil Nadu State Planning & Policy Notes Framework (tn.gov.in)',
    'VK IAS Academic Editorial Desk (Preview Sample)',
    '/images/course-tnpsc.svg',
    5,
    '2026-12-02',
    '2026-12-02',
    0
  );

  insertArticle.run(
    'wetland-conservation-ramsar-framework-upsc',
    'current-affairs',
    'Wetland Conservation, Mangrove Ecology & Coastal Resilience under Ramsar Guidelines',
    'சதுப்புநிலப் பாதுகாப்பு மற்றும் கடற்கரைச் சூழலியல்',
    'Environment',
    'Understanding wetland ecosystem services, coastal shelterbelts, and Prelims-relevant ecological classification criteria.',
    `## Why Wetlands Matter in Prelims & Mains

Environment and Ecology consistently commands high weightage in UPSC CSE Prelims as well as GS Paper III conservation discussions.

## Key Ecological Functions

- **Hydrological Regulation:** Flood attenuation, groundwater recharge, and sediment filtration.
- **Blue Carbon Storage:** Mangrove and coastal marsh sequestration capacity.
- **Biodiversity Corridors:** Supporting migratory avian flyways and estuarine breeding grounds.

## Preliminary Exam Checklist

Focus on distinguishing statutory protections under the **Wetlands (Conservation and Management) Rules** alongside international Ramsar designations and Montreux Record criteria.`,
    'Academic Summary — Cross-referenced against Ministry of Environment, Forest & Climate Change public guidelines.',
    'MoEFCC Public Notifications & Ramsar Convention Information Portal',
    'VK IAS Academic Editorial Desk (Preview Sample)',
    '/images/editorial-current-affairs.svg',
    5,
    '2026-12-01',
    '2026-12-01',
    0
  );

  insertArticle.run(
    'how-to-begin-upsc-preparation-step-by-step',
    'blog',
    'How to Begin UPSC Civil Services Preparation Without Overwhelm',
    'குடிமைப் பணித் தேர்வைத் தெளிவான திட்டத்துடன் தொடங்குவது எப்படி?',
    'Preparation Strategy',
    'A disciplined 4-pillar roadmap covering syllabus decoding, NCERT sequencing, limited booklists, and realistic daily study blocks.',
    `## Why Most Beginners Lose Momentum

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
    'Institutional Strategy Essay — VK IAS ACADEMY Academic Guidance.',
    'VK IAS ACADEMY Preparation Framework',
    'Academic Curriculum Team',
    '/images/course-upsc-foundation.jpg',
    7,
    '2026-11-28',
    '2026-11-28',
    1
  );

  insertArticle.run(
    'balancing-full-time-work-with-civil-services',
    'blog',
    'Designing a Sustainable Study Timetable for Working Professionals',
    'பணிபுரியும் தேர்வர்களுக்கான சீரான நேர மேலாண்மைத் திட்டம்',
    'Study Planning',
    'Practical weekly scheduling architecture showing how 3.5 focused weekday hours plus structured weekends build consistent civil services readiness.',
    `## Quality Over Unrealistic Hour Targets

Working professionals often abandon preparation after attempting unsustainable 8-hour schedules alongside a full workday. Consistency over 12–14 months beats sporadic marathon bursts.

## Sample Weekly Architecture (IST)

- **Morning Anchor (6:00 AM – 7:30 AM IST):** Static core reading with fresh focus.
- **Evening Structured Slot (7:00 PM – 9:30 PM IST):** Live online class or active note consolidation.
- **Saturday & Sunday Blocks:** Mock testing, Mains answer practice, and current affairs synthesis.`,
    'Institutional Strategy Essay — VK IAS ACADEMY Academic Guidance.',
    'VK IAS ACADEMY Curriculum Design',
    'Academic Curriculum Team',
    '/images/academy-welcome.jpg',
    5,
    '2026-11-25',
    '2026-11-25',
    0
  );

  // 6. Seed Study Materials, Official Syllabi & PYQ Resources
  const insertResource = db.prepare(`
    INSERT INTO resources (
      slug, resource_type, exam_track, subject, year, title, title_ta,
      description, source_attribution, official_distinction_note,
      content_body, download_url, published_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'preview')
  `);

  insertResource.run(
    'upsc-cse-official-syllabus-roadmap',
    'syllabus',
    'UPSC',
    'All GS Papers & CSAT',
    null,
    'UPSC CSE Prelims & Mains Syllabus Architecture Guide',
    'யுபிஎஸ்சி முதல்நிலை மற்றும் முதன்மைத் தேர்வு பாடத்திட்ட வழிகாட்டி',
    'Structured reference outline mapping UPSC Prelims Paper I, CSAT Paper II, and Mains GS Papers I–IV alongside recommended NCERT foundations.',
    'Official Examination Framework: Union Public Service Commission (upsc.gov.in)',
    'Official syllabus headings reflect UPSC published examination patterns; study sequencing notes below represent VK IAS ACADEMY academic commentary.',
    `VK IAS ACADEMY — UPSC CSE STRUCTURED SYLLABUS REFERENCE GUIDE (PREVIEW)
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
    '/api/resources/upsc-cse-official-syllabus-roadmap/download',
    '2026-12-01'
  );

  insertResource.run(
    'tnpsc-group-1-2-syllabus-framework',
    'syllabus',
    'TNPSC',
    'Group I, II & IIA Units 1–10',
    null,
    'TNPSC Group I & II/IIA Syllabus & Unit 8/9 Reference Framework',
    'டிஎன்பிஎஸ்சி குரூப் I & II/IIA பாடத்திட்டக் கட்டமைப்பு',
    'Complete Unit 1 to Unit 10 outline highlighting Samacheer Kalvi alignment, Unit 8 Tamil heritage topics, and Unit 9 state governance priorities.',
    'Official Examination Framework: Tamil Nadu Public Service Commission (tnpsc.gov.in)',
    'Official syllabus units reflect TNPSC published schemes; textbook mapping reflects VK IAS ACADEMY academic preparation guidance.',
    `VK IAS ACADEMY — TNPSC GROUP I & II/IIA SYLLABUS FRAMEWORK (PREVIEW)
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
    '/api/resources/tnpsc-group-1-2-syllabus-framework/download',
    '2026-12-01'
  );

  insertResource.run(
    'ncert-foundation-reading-checklist',
    'study-material',
    'UPSC',
    'NCERT Core (Class 6–12)',
    null,
    'Structured NCERT Reading Sequence & Note-Making Checklist',
    'என்சிஇஆர்டி பாடப்புத்தக வாசிப்பு வரிசைப் பட்டியல்',
    'Subject-by-subject prioritized NCERT reading checklist preventing unfocused reading during the foundation stage.',
    'NCERT Textbooks (ncert.nic.in) & VK IAS ACADEMY Academic Methodology',
    'Recommended reading order organized by VK IAS ACADEMY for conceptual sequencing.',
    `VK IAS ACADEMY — PRIORITIZED NCERT FOUNDATION CHECKLIST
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
    '/api/resources/ncert-foundation-reading-checklist/download',
    '2026-11-30'
  );

  insertResource.run(
    'upsc-prelims-pyq-thematic-index-2020-2024',
    'pyq',
    'UPSC',
    'Prelims GS & CSAT Trend Analysis',
    2024,
    'UPSC Prelims Previous Year Question Papers — Thematic Index (2020–2024)',
    'யுபிஎஸ்சி முதல்நிலைத் தேர்வு முந்தைய வினாத்தாள் பகுப்பாய்வு (2020–2024)',
    'Subject-wise thematic breakdown and official question paper reference index guiding aspirants on how to reverse-engineer UPSC trends.',
    'Official Question Archive: Union Public Service Commission (upsc.gov.in/examinations/previous-question-papers)',
    'Official question papers belong to UPSC (upsc.gov.in). This downloadable guide provides VK IAS ACADEMY thematic study indexing and self-assessment methodology.',
    `VK IAS ACADEMY — UPSC PRELIMS PYQ THEMATIC STUDY INDEX
======================================================
Official Question Papers Archive: https://upsc.gov.in/examinations/previous-question-papers

HOW TO ANALYZE PREVIOUS YEAR PAPERS
-----------------------------------
1. Polity: Notice recurring focus on Parliamentary procedures, constitutional vs statutory bodies, fundamental rights jurisprudence, and Schedule provisions.
2. Economy: Track conceptual clarity around RBI monetary tools, balance of payments, bond yields, and fiscal indicators.
3. Environment & Geography: Map river basins, protected areas, international conventions, and species characteristics directly onto an atlas.
4. Self-Test Protocol: Attempt full past papers strictly in 120-minute OMR slots before consulting answer keys.`,
    '/api/resources/upsc-prelims-pyq-thematic-index-2020-2024/download',
    '2026-11-29'
  );

  insertResource.run(
    'tnpsc-group-1-pyq-archive-guide',
    'pyq',
    'TNPSC',
    'TNPSC Group I & II/IIA Archive',
    2024,
    'TNPSC Group I & II Previous Year Papers — Unit-Wise Trend Guide',
    'டிஎன்பிஎஸ்சி முந்தைய ஆண்டு வினாத்தாள் அலகு வாரியான வழிகாட்டி',
    'Official archive orientation and Unit 8 / Unit 9 weightage checklist for TNPSC aspirants.',
    'Official Question Archive: TNPSC Official Portal (tnpsc.gov.in)',
    'Official examination papers are published by TNPSC at tnpsc.gov.in. Thematic checklists reflect academy study guidance.',
    `VK IAS ACADEMY — TNPSC PYQ UNIT-WISE REVISION GUIDE
===================================================
Official Archive: https://www.tnpsc.gov.in

KEY REVISION OBSERVATIONS
-------------------------
- Match-the-following and statement-verification formats require exact chronological & Samacheer textbook precision.
- Unit 8 questions consistently test Thirukkural chapters, Sangam literary context, and 19th–20th century social reform contributions in Tamil Nadu.
- Unit 9 prioritizes Tamil Nadu human development indices, reservation evolution, and welfare institutions.`,
    '/api/resources/tnpsc-group-1-pyq-archive-guide/download',
    '2026-11-27'
  );

  insertResource.run(
    'mains-answer-writing-rubric-workbook',
    'answer-writing',
    'UPSC',
    'GS Mains Answer Writing',
    null,
    'Mains Answer Structuring & Directive Word Workbook',
    'முதன்மைத் தேர்வு விடை எழுதும் கட்டமைப்புப் பயிற்சி ஏடு',
    'Practical guide explaining directive keywords, 150-word vs 250-word pacing, and balanced multi-stakeholder framing.',
    'VK IAS ACADEMY Academic Curriculum Desk',
    'Academy methodology guide for self-evaluation and mentorship practice.',
    `VK IAS ACADEMY — MAINS ANSWER STRUCTURING GUIDE
===============================================
1. DECODE THE DIRECTIVE
   - "Examine / Discuss": Present breadth of dimensions, evidence, and balanced synthesis.
   - "Critically Analyze": Weigh strengths against verifiable structural limitations and conclude constructively.

2. IDEAL TIME & SPACE BUDGET
   - 10-Marker (150 words): ~7 minutes | Crisp 2-line intro + 4–5 analytical sub-points + 2-line forward conclusion.
   - 15-Marker (250 words): ~11 minutes | Multi-dimensional breakdown (Social, Economic, Constitutional, Institutional) + brief schematic/diagram where helpful.`,
    '/api/resources/mains-answer-writing-rubric-workbook/download',
    '2026-11-26'
  );

  // 7. Seed Announcements (Clean, honest, zero fake urgency)
  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (title, title_ta, link_url, link_label, priority, status)
    VALUES (?, ?, ?, ?, ?, 'preview')
  `);
  insertAnnouncement.run(
    'Explore Proposed UPSC & TNPSC 2027 Curriculum Blueprints',
    '2027 யுபிஎஸ்சி மற்றும் டிஎன்பிஎஸ்சி பாடத்திட்டக் கட்டமைப்பைப் பார்வையிடுங்கள்',
    '/courses',
    'Explore Courses',
    1
  );
  insertAnnouncement.run(
    'Request Academic Counselling for Upcoming Study Cohorts',
    'வரவிருக்கும் வகுப்புகளுக்கான கல்வி வழிகாட்டுதலுக்குப் பதிவு செய்யுங்கள்',
    '/admissions',
    'Request Counselling',
    2
  );
  insertAnnouncement.run(
    'New UPSC & TNPSC Syllabus Roadmaps and Study Checklists Available',
    'புதிய பாடத்திட்ட வழிகாட்டிகள் மற்றும் ஆய்வுப் பட்டியல்கள் வெளியிடப்பட்டுள்ளன',
    '/free-resources',
    'View Resources',
    3
  );

  // 8. Seed FAQs (Section 08.15)
  const insertFaq = db.prepare(`
    INSERT INTO faqs (category, question, question_ta, answer, answer_ta, sort_order, status)
    VALUES (?, ?, ?, ?, ?, ?, 'preview')
  `);

  const faqsData = [
    [
      'Getting Started',
      'How do I begin my UPSC or TNPSC preparation?',
      'யுபிஎஸ்சி அல்லது டிஎன்பிஎஸ்சி தயாரிப்பை நான் எவ்வாறு தொடங்குவது?',
      'Begin by thoroughly reviewing the official examination syllabus and reading the previous five years of question papers. Establish a strong NCERT (for UPSC) or Samacheer Kalvi (for TNPSC) foundation before moving to advanced reference books. You may also request academic counselling through our admissions desk to map a realistic timeline.',
      'முதலில் அதிகாரப்பூர்வ பாடத்திட்டத்தையும் கடந்த 5 ஆண்டு வினாத்தாள்களையும் கவனமாகப் படிக்கவும். பின்னர் என்சிஇஆர்டி அல்லது சமச்சீர் கல்வி அடிப்படை நூல்களில் இருந்து தொடங்கவும்.',
      1,
    ],
    [
      'Programmes',
      'What programmes are proposed at VK IAS ACADEMY?',
      'விகே ஐஏஎஸ் அகாடமியில் என்னென்ன பாடத்திட்டங்கள் முன்மொழியப்பட்டுள்ளன?',
      'Our proposed curriculum architecture supports UPSC GS Foundation, Integrated Prelims & Mains, CSAT, Optional & Interview guidance, Online Evening and Weekend tracks, TNPSC Group I, Group II/IIA, Group IV & VAO preparation, as well as Prelims and Mains Test Series. Confirmed batch schedules are published on the Upcoming Batches page once finalized.',
      'யுபிஎஸ்சி அடிப்படை வகுப்பு, மாலை நேர மற்றும் வார இறுதி ஆன்லைன் வகுப்புகள், டிஎன்பிஎஸ்சி குரூப் I, II/IIA, IV மற்றும் தேர்வுத் தொடர்கள் திட்டமிடப்பட்டுள்ளன.',
      2,
    ],
    [
      'Learning Modes',
      'Are online classes available for students outside Chennai and working professionals?',
      'பணிபுரிவோர் மற்றும் வெளியூர் மாணவர்களுக்கான ஆன்லைன் வகுப்புகள் உள்ளனவா?',
      'Yes. Our proposed curriculum structure includes dedicated Live Online weekday evening batches (7:00 PM – 9:30 PM IST) and Weekend cohorts specifically paced for college undergraduates and full-time working professionals across Tamil Nadu and India.',
      'ஆம். பணிபுரிவோர் மற்றும் கல்லூரி மாணவர்களுக்காக மாலை நேர (7:00 PM – 9:30 PM IST) மற்றும் வார இறுதி நேரலை ஆன்லைன் வகுப்புகள் வடிவமைக்கப்பட்டுள்ளன.',
      3,
    ],
    [
      'Language & Medium',
      'What is the medium of instruction?',
      'பயிற்று மொழி என்ன?',
      'UPSC programmes are primarily structured in English with accessible conceptual clarity, while TNPSC Group I, Group II/IIA, and Group IV programmes support English, Tamil, and Bilingual instruction depending on the confirmed cohort.',
      'யுபிஎஸ்சி வகுப்புகள் ஆங்கில வழியிலும், டிஎன்பிஎஸ்சி வகுப்புகள் தமிழ், ஆங்கிலம் மற்றும் இருமொழி வழிகளிலும் திட்டமிடப்பட்டுள்ளன.',
      4,
    ],
    [
      'Study Materials',
      'Are study materials and practice assessments included?',
      'பாடக் குறிப்புகளும் பயிற்சித் தேர்வுகளும் பாடத்திட்டத்தில் அடங்குமா?',
      'Each full-length foundation programme is designed to include structured conceptual handouts, syllabus checklists, and scheduled topic assessments. Exact physical vs digital inclusion per confirmed cohort is shared upon official batch release.',
      'பாடத்திட்டக் கட்டமைப்பில் தொகுக்கப்பட்ட குறிப்புகளும் வாராந்திரப் பயிற்சித் தேர்வுகளும் இணைக்கப்பட்டுள்ளன.',
      5,
    ],
    [
      'Fees & Admissions',
      'How can I enquire about course fees and official admission schedules?',
      'கட்டண விவரங்கள் மற்றும் சேர்க்கை அட்டவணையை எவ்வாறு அறிந்து கொள்வது?',
      'Because fee structures and confirmed commencement dates are verified prior to each batch launch rather than estimated, please submit an Admission Counselling request with your preferred exam track so our academic desk can share official details as soon as they are released.',
      'உறுதி செய்யப்பட்ட கட்டண விவரங்கள் மற்றும் வகுப்புத் தேதிகளைப் பெற எங்கள் கல்வி வழிகாட்டுதல் படிவத்தில் பதிவு செய்யலாம்.',
      6,
    ],
    [
      'Mentorship & Testing',
      'Are standalone Test Series and Mentorship modules available?',
      'தனிப்பட்ட தேர்வுத் தொடர்கள் மற்றும் வழிகாட்டுதல் திட்டங்கள் உள்ளனவா?',
      'Yes, our course architecture supports standalone UPSC Prelims & Mains Test Series as well as TNPSC Group I & II/IIA test cycles paired with rubric-based evaluation.',
      'ஆம், யுபிஎஸ்சி மற்றும் டிஎன்பிஎஸ்சி தேர்வுகளுக்கான தனிப்பட்ட தேர்வுத் தொடர்கள் பாடத்திட்டக் கட்டமைப்பில் உள்ளன.',
      7,
    ],
  ];

  for (const f of faqsData) {
    insertFaq.run(f[0], f[1], f[2], f[3], f[4], f[5]);
  }

  // 9. Register Media Assets in Media Library
  const insertMedia = db.prepare(
    `INSERT INTO media (title, url, alt_text, category, mime_type) VALUES (?, ?, ?, ?, ?)`
  );
  insertMedia.run(
    'VK IAS ACADEMY Official Emblem',
    '/logo/android-chrome-512x512.png',
    'Official VK IAS ACADEMY target, rising arrow, star and open book brand emblem',
    'brand',
    'image/png'
  );
  insertMedia.run(
    'Editorial Aspirants Study Hall',
    '/images/hero-aspirants.jpg',
    'Indian civil services aspirants studying textbooks and notes in a sunlit academic hall',
    'hero',
    'image/jpeg'
  );
  insertMedia.run(
    'Editorial Academic Library',
    '/images/academy-welcome.jpg',
    'Quiet academic reading room with reference bookshelves and teak study table',
    'about',
    'image/jpeg'
  );
  insertMedia.run(
    'UPSC Foundation Reference Desk',
    '/images/course-upsc-foundation.jpg',
    'Cloth-bound reference books and open notebook on stone desk in soft daylight',
    'courses',
    'image/jpeg'
  );
  insertMedia.run(
    'TNPSC Architectural Heritage Motif',
    '/images/course-tnpsc.svg',
    'Minimal South Indian colonnade architectural study illustration',
    'courses',
    'image/svg+xml'
  );
  insertMedia.run(
    'Online Classroom Interface Preview',
    '/images/course-online-learning.svg',
    'Structured online learning module dashboard architectural preview',
    'courses',
    'image/svg+xml'
  );
  insertMedia.run(
    'Answer Sheet Rubric Evaluation Motif',
    '/images/course-test-series.svg',
    'Descriptive answer booklet lines and rubric checklist editorial illustration',
    'courses',
    'image/svg+xml'
  );
  insertMedia.run(
    'Governance Colonnade Editorial Study',
    '/images/editorial-current-affairs.svg',
    'Architectural dome and colonnade geometric line art representing public policy',
    'editorial',
    'image/svg+xml'
  );
}
