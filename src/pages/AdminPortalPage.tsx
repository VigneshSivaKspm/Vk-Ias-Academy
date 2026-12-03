import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Calendar,
  Download,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { PageMeta } from '@/components/seo/PageMeta';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useSiteData } from '@/context/SiteContext';
import { apiUrl, isLiveApiAvailable } from '@/lib/apiClient';
import type {
  AcademicResource,
  Announcement,
  Article,
  AuditLogEntry,
  Batch,
  Course,
  CourseCategory,
  EnquiryRecord,
  EnquiryStatus,
  FacultyMember,
  FaqEntry,
  PublicationStatus,
  StudentResult,
  Testimonial,
  WebsiteSettings,
} from '@shared/types';

type AdminTab =
  | 'dashboard'
  | 'enquiries'
  | 'courses'
  | 'batches'
  | 'content'
  | 'settings';

interface AdminUser {
  userId?: number;
  id?: number;
  email: string;
  fullName: string;
  role: string;
}

interface DashboardData {
  metrics: {
    totalEnquiries: number;
    newEnquiries: number;
    pendingFollowups: number;
    confirmedAdmissions: number;
    publishedCourses: number;
    previewCourses: number;
    upcomingBatches: number;
    publishedResources: number;
  };
  recentActivities: AuditLogEntry[];
}

interface ContentHubData {
  faculty: FacultyMember[];
  articles: Article[];
  resources: AcademicResource[];
  announcements: Announcement[];
  faqs: FaqEntry[];
  results: StudentResult[];
  testimonials: Testimonial[];
  media: Array<{ id: number; title: string; url: string; alt_text: string; category: string }>;
  auditLogs: AuditLogEntry[];
}

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Follow-up Scheduled',
  'Interested',
  'Admission Confirmed',
  'Closed',
];

const PUB_STATUSES: PublicationStatus[] = ['draft', 'preview', 'published', 'archived'];

export function AdminPortalPage() {
  const { refresh: refreshPublicSite } = useSiteData();
  const liveApi = isLiveApiAvailable();
  const [authChecking, setAuthChecking] = useState(liveApi);
  const [user, setUser] = useState<AdminUser | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [toast, setToast] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('All');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [editingEnquiry, setEditingEnquiry] = useState<EnquiryRecord | null>(null);
  const [crmStatus, setCrmStatus] = useState<EnquiryStatus>('New');
  const [crmNotes, setCrmNotes] = useState('');
  const [crmFollowUp, setCrmFollowUp] = useState('');

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({
    categoryId: 1,
    slug: '',
    title: '',
    examTrack: 'UPSC' as Course['examTrack'],
    shortDescription: '',
    overview: '',
    duration: '12 Months',
    scheduleSummary: 'Mon–Fri · IST Schedule',
    thumbnailUrl: '/images/course-upsc-foundation.jpg',
    status: 'draft' as PublicationStatus,
  });

  const [batches, setBatches] = useState<Batch[]>([]);
  const [showNewBatch, setShowNewBatch] = useState(false);
  const [newBatch, setNewBatch] = useState({
    courseId: 1,
    batchCode: '',
    examTrack: 'UPSC' as Batch['examTrack'],
    commencementDate: '2027-03-01',
    timingIst: '09:30 AM – 12:30 PM IST',
    duration: '12 Months',
    learningMode: 'Classroom' as Batch['learningMode'],
    language: 'English' as Batch['language'],
    admissionStatus: 'Upcoming' as Batch['admissionStatus'],
    status: 'draft' as PublicationStatus,
  });

  const [contentHub, setContentHub] = useState<ContentHubData | null>(null);
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    if (!liveApi) return;
    let active = true;
    fetch(apiUrl('/api/admin/auth/me'))
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { user: AdminUser } | null) => {
        if (active) setUser(json?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, [liveApi]);

  const loadAdminData = useCallback(async () => {
    try {
      const [dashRes, enqRes, crsRes, batRes, hubRes, setRes] = await Promise.all([
        fetch(apiUrl('/api/admin/dashboard')),
        fetch(apiUrl('/api/admin/enquiries')),
        fetch(apiUrl('/api/admin/courses')),
        fetch(apiUrl('/api/admin/batches')),
        fetch(apiUrl('/api/admin/content-hub')),
        fetch(apiUrl('/api/admin/settings')),
      ]);
      if (dashRes.ok) setDashboard((await dashRes.json()) as DashboardData);
      if (enqRes.ok) {
        const j = (await enqRes.json()) as { items: EnquiryRecord[] };
        setEnquiries(j.items);
      }
      if (crsRes.ok) {
        const j = (await crsRes.json()) as { categories: CourseCategory[]; courses: Course[] };
        setCategories(j.categories);
        setCourses(j.courses);
      }
      if (batRes.ok) {
        const j = (await batRes.json()) as { items: Batch[] };
        setBatches(j.items);
      }
      if (hubRes.ok) setContentHub((await hubRes.json()) as ContentHubData);
      if (setRes.ok) {
        const j = (await setRes.json()) as { settings: WebsiteSettings };
        setSettingsForm(j.settings);
      }
    } catch {
      notify('Unable to refresh administrative records.');
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      fetch(apiUrl('/api/admin/dashboard')).then((r) => (r.ok ? r.json() : null)),
      fetch(apiUrl('/api/admin/enquiries')).then((r) => (r.ok ? r.json() : null)),
      fetch(apiUrl('/api/admin/courses')).then((r) => (r.ok ? r.json() : null)),
      fetch(apiUrl('/api/admin/batches')).then((r) => (r.ok ? r.json() : null)),
      fetch(apiUrl('/api/admin/content-hub')).then((r) => (r.ok ? r.json() : null)),
      fetch(apiUrl('/api/admin/settings')).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([dash, enq, crs, bat, hub, setJson]) => {
        if (!active) return;
        if (dash) setDashboard(dash as DashboardData);
        if (enq) setEnquiries((enq as { items: EnquiryRecord[] }).items);
        if (crs) {
          const typed = crs as { categories: CourseCategory[]; courses: Course[] };
          setCategories(typed.categories);
          setCourses(typed.courses);
        }
        if (bat) setBatches((bat as { items: Batch[] }).items);
        if (hub) setContentHub(hub as ContentHubData);
        if (setJson) setSettingsForm((setJson as { settings: WebsiteSettings }).settings);
      })
      .catch(() => {
        if (active) notify('Unable to load administrative records.');
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!liveApi) {
      setLoginError(
        'Admin CMS authentication requires the backend API server (run via npm run dev, npm run preview, or npm start).'
      );
      return;
    }
    setLoginLoading(true);
    try {
      const res = await fetch(apiUrl('/api/admin/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !json.user) {
        setLoginError(json.error || 'Authentication failed.');
        return;
      }
      setUser(json.user);
      setLoginPassword('');
    } catch {
      setLoginError('Unable to reach authentication server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch(apiUrl('/api/admin/auth/logout'), { method: 'POST' });
    setUser(null);
  };

  const cmsHeaders = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'VKIAS-CMS',
  };

  const handleSaveEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEnquiry) return;
    const res = await fetch(apiUrl(`/api/admin/enquiries/${editingEnquiry.id}`), {
      method: 'PATCH',
      headers: cmsHeaders,
      body: JSON.stringify({
        status: crmStatus,
        internalNotes: crmNotes,
        followUpDate: crmFollowUp || null,
      }),
    });
    if (res.ok) {
      setEditingEnquiry(null);
      notify('Enquiry CRM record updated.');
      await loadAdminData();
    } else {
      notify('Failed to update enquiry.');
    }
  };

  const handleStatusToggle = async (
    endpoint: string,
    status: PublicationStatus
  ) => {
    const res = await fetch(apiUrl(endpoint), {
      method: 'PATCH',
      headers: cmsHeaders,
      body: JSON.stringify({ status }),
    });
    const body = (await res.json()) as { error?: string };
    if (res.ok) {
      notify(`Publication status updated to "${status}".`);
      await loadAdminData();
      await refreshPublicSite();
    } else {
      notify(body.error || 'Unable to change status.');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(apiUrl('/api/admin/courses'), {
      method: 'POST',
      headers: cmsHeaders,
      body: JSON.stringify({
        ...newCourse,
        learningModes: ['Classroom', 'Live Online'],
        languages: ['English'],
      }),
    });
    const body = (await res.json()) as { error?: string };
    if (res.ok) {
      setShowNewCourse(false);
      notify('New course added cleanly.');
      await loadAdminData();
      await refreshPublicSite();
    } else {
      notify(body.error || 'Course creation validation failed.');
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(apiUrl('/api/admin/batches'), {
      method: 'POST',
      headers: cmsHeaders,
      body: JSON.stringify(newBatch),
    });
    const body = (await res.json()) as { error?: string };
    if (res.ok) {
      setShowNewBatch(false);
      notify('Upcoming batch created.');
      await loadAdminData();
      await refreshPublicSite();
    } else {
      notify(body.error || 'Batch creation validation failed.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch(apiUrl('/api/admin/settings'), {
      method: 'PUT',
      headers: cmsHeaders,
      body: JSON.stringify(settingsForm),
    });
    const body = (await res.json()) as { error?: string };
    if (res.ok) {
      notify('Website settings and feature flags saved to database.');
      await loadAdminData();
      await refreshPublicSite();
    } else {
      notify(body.error || 'Validation error saving website settings.');
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-[#475569]">
        Verifying administrative session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] flex flex-col items-center justify-center p-4">
        <PageMeta
          title="Admin CMS Login | VK IAS ACADEMY"
          description="Protected academy content and enquiry management login."
          noIndex
        />
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-lg space-y-6">
          <div className="space-y-3 text-center flex flex-col items-center">
            <img
              src="/logo/android-chrome-512x512.png"
              alt="VK IAS ACADEMY official logo"
              className="h-24 w-24 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 object-contain shadow-xs"
            />
            <span className="font-[var(--font-heading)] text-lg font-bold tracking-[0.06em] text-[#0B1930]">
              VK IAS ACADEMY
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#0B1930]">
              <Lock className="h-3.5 w-3.5 text-[#9D7938]" />
              Academy CMS &amp; Enquiry CRM
            </div>
          </div>

          {!liveApi && (
            <div className="rounded-lg border border-[#C6A15B]/50 bg-[#F7F5EF] p-3 text-xs text-[#0B1930]">
              Static build detected: start the application with <code>npm run dev</code>,{' '}
              <code>npm run preview</code>, or <code>npm start</code> to sign in to the SQLite CMS.
            </div>
          )}

          {loginError && (
            <div role="alert" className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0B1930]">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm"
                placeholder="Configured admin email"
              />
            </div>
            <div>
              <label htmlFor="admin-pw" className="block text-xs font-semibold text-[#0B1930]">
                Password
              </label>
              <input
                id="admin-pw"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full min-h-11 rounded-lg bg-[#0B1930] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142C4C] cursor-pointer"
            >
              {loginLoading ? 'Signing In...' : 'Sign In to CMS'}
            </button>
          </form>

          <div className="border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B] space-y-2">
            <p>Access is restricted to authorized VK IAS ACADEMY administrators.</p>
            <Link to="/" className="inline-block font-semibold text-[#0B1930] hover:underline">
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredEnquiries = enquiries.filter((e) => {
    if (enquiryStatusFilter !== 'All' && e.status !== enquiryStatusFilter) return false;
    if (enquirySearch.trim()) {
      const q = enquirySearch.toLowerCase();
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.referenceCode.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        e.district.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Enquiry CRM', icon: Inbox },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'batches', label: 'Batches (IST)', icon: Calendar },
    { id: 'content', label: 'Resources, Media & Audit', icon: FileText },
    { id: 'settings', label: 'Settings & Flags', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <PageMeta title="Admin CMS | VK IAS ACADEMY" description="Protected CMS" noIndex />

      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#0B1930] text-white flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-white/10">
            <BrandLogo variant="light" />
            <div className="mt-3 text-[11px] text-[#C6A15B] font-semibold uppercase tracking-wider">
              Protected CMS · {user.role}
            </div>
          </div>

          <nav className="p-3 space-y-1" aria-label="Admin portal sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#142C4C] text-[#C6A15B] font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="text-slate-300 truncate font-medium">{user.email}</div>
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="inline-flex items-center gap-1 text-[#C6A15B] hover:underline">
              <Globe className="h-3.5 w-3.5" /> Public Site
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 p-5 sm:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0B1930] capitalize">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-[#64748B]">
              Database-backed administration · Mode:{' '}
              <strong className="uppercase text-[#0B1930]">
                {settingsForm?.publicationMode || 'preview'}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
          </button>
        </div>

        {toast && (
          <div
            role="status"
            className="rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#15803D]"
          >
            {toast}
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && dashboard && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Enquiries', value: dashboard.metrics.totalEnquiries },
                { label: 'New Enquiries', value: dashboard.metrics.newEnquiries },
                { label: 'Pending Follow-ups', value: dashboard.metrics.pendingFollowups },
                { label: 'Confirmed Admissions', value: dashboard.metrics.confirmedAdmissions },
                { label: 'Published Courses', value: dashboard.metrics.publishedCourses },
                { label: 'Preview Blueprints', value: dashboard.metrics.previewCourses },
                { label: 'Upcoming Batches (IST)', value: dashboard.metrics.upcomingBatches },
                { label: 'Active Resources', value: dashboard.metrics.publishedResources },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    {m.label}
                  </div>
                  <div className="mt-2 text-3xl font-bold text-[#0B1930]">{m.value}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 font-bold text-[#0B1930]">
                <Activity className="h-4 w-4 text-[#9D7938]" />
                <h2>Recent Audit Log Activity</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                    <tr>
                      <th className="py-2 pr-4">Timestamp</th>
                      <th className="py-2 pr-4">Actor</th>
                      <th className="py-2 pr-4">Action</th>
                      <th className="py-2 pr-4">Entity</th>
                      <th className="py-2">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {dashboard.recentActivities.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 pr-4 whitespace-nowrap text-[#64748B]">{log.createdAt}</td>
                        <td className="py-2.5 pr-4 font-medium">{log.actorEmail}</td>
                        <td className="py-2.5 pr-4 font-mono text-[11px] text-[#0B1930]">{log.action}</td>
                        <td className="py-2.5 pr-4">{log.entityType} #{log.entityId}</td>
                        <td className="py-2.5 text-[#475569]">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRY CRM */}
        {activeTab === 'enquiries' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search name, ref code, mobile, district..."
                  className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm w-64"
                />
                <select
                  value={enquiryStatusFilter}
                  onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                  className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                >
                  <option value="All">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <a
                href={apiUrl('/api/admin/enquiries/export.csv')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5 text-[#C6A15B]" /> Export CSV
              </a>
            </div>

            {editingEnquiry && (
              <form
                onSubmit={handleSaveEnquiry}
                className="rounded-xl border border-[#C6A15B] bg-[#F7F5EF] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[#0B1930]">
                    Manage Enquiry {editingEnquiry.referenceCode} — {editingEnquiry.fullName}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingEnquiry(null)}
                    className="text-xs font-semibold text-[#475569] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold">CRM Status</label>
                    <select
                      value={crmStatus}
                      onChange={(e) => setCrmStatus(e.target.value as EnquiryStatus)}
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                    >
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Follow-up Date</label>
                    <input
                      type="date"
                      value={crmFollowUp}
                      onChange={(e) => setCrmFollowUp(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Internal Notes</label>
                    <input
                      type="text"
                      value={crmNotes}
                      onChange={(e) => setCrmNotes(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save CRM Update
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1930] text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Contact &amp; District</th>
                    <th className="px-4 py-3">Exam &amp; Programme</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredEnquiries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#64748B]">
                        No admission enquiries recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries.map((e) => (
                      <tr key={e.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3 font-mono font-semibold text-[#0B1930]">
                          {e.referenceCode}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#0F172A]">{e.fullName}</div>
                          <div className="text-[#64748B]">{e.preferredLanguage} · {e.learningMode}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div>{e.mobile} · {e.email}</div>
                          <div className="text-[#64748B]">{e.district}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#0B1930]">{e.preferredExam}</div>
                          <div className="text-[#475569] max-w-xs truncate">{e.interestedCourse}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-[#F7F5EF] border border-[#C6A15B]/45 px-2 py-0.5 font-semibold text-[#0B1930]">
                            {e.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEnquiry(e);
                              setCrmStatus(e.status);
                              setCrmNotes(e.internalNotes);
                              setCrmFollowUp(e.followUpDate || '');
                            }}
                            className="rounded border border-[#CBD5E1] px-2.5 py-1 font-semibold text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: COURSES */}
        {activeTab === 'courses' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewCourse((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#C6A15B]" /> Add Course Programme
              </button>
            </div>

            {showNewCourse && (
              <form
                onSubmit={handleCreateCourse}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4"
              >
                <h2 className="font-bold text-[#0B1930]">Create New Course</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold">Category</label>
                    <select
                      value={newCourse.categoryId}
                      onChange={(e) => setNewCourse({ ...newCourse, categoryId: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold">Course Title</label>
                    <input
                      required
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">URL Slug (lowercase-hyphens)</label>
                    <input
                      required
                      value={newCourse.slug}
                      onChange={(e) => setNewCourse({ ...newCourse, slug: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                      placeholder="upsc-mains-ethics-workshop"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Exam Track</label>
                    <select
                      value={newCourse.examTrack}
                      onChange={(e) =>
                        setNewCourse({ ...newCourse, examTrack: e.target.value as Course['examTrack'] })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      <option value="UPSC">UPSC</option>
                      <option value="TNPSC">TNPSC</option>
                      <option value="Test Series">Test Series</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold">Duration</label>
                    <input
                      required
                      value={newCourse.duration}
                      onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Status</label>
                    <select
                      value={newCourse.status}
                      onChange={(e) =>
                        setNewCourse({ ...newCourse, status: e.target.value as PublicationStatus })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      {PUB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold">Short Description</label>
                    <textarea
                      required
                      rows={2}
                      value={newCourse.shortDescription}
                      onChange={(e) => setNewCourse({ ...newCourse, shortDescription: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Course Overview</label>
                    <textarea
                      required
                      rows={2}
                      value={newCourse.overview}
                      onChange={(e) => setNewCourse({ ...newCourse, overview: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save Course
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1930] text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Track</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Publication Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0B1930]">{c.title}</div>
                        <div className="text-[#64748B]">/{c.categorySlug}/{c.slug}</div>
                      </td>
                      <td className="px-4 py-3">{c.examTrack}</td>
                      <td className="px-4 py-3">{c.duration}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change status for ${c.title}`}
                          value={c.status}
                          onChange={(e) =>
                            void handleStatusToggle(
                              `/api/admin/courses/${c.id}/status`,
                              e.target.value as PublicationStatus
                            )
                          }
                          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 font-semibold text-[#0B1930]"
                        >
                          {PUB_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BATCHES */}
        {activeTab === 'batches' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewBatch((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#C6A15B]" /> Schedule Batch (IST)
              </button>
            </div>

            {showNewBatch && (
              <form
                onSubmit={handleCreateBatch}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold">Course</label>
                    <select
                      value={newBatch.courseId}
                      onChange={(e) => setNewBatch({ ...newBatch, courseId: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold">Batch Code</label>
                    <input
                      required
                      value={newBatch.batchCode}
                      onChange={(e) => setNewBatch({ ...newBatch, batchCode: e.target.value })}
                      placeholder="VK-UPSC-2027-B"
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Commencement Date (IST)</label>
                    <input
                      type="date"
                      required
                      value={newBatch.commencementDate}
                      onChange={(e) =>
                        setNewBatch({ ...newBatch, commencementDate: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Timing (IST)</label>
                    <input
                      required
                      value={newBatch.timingIst}
                      onChange={(e) => setNewBatch({ ...newBatch, timingIst: e.target.value })}
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">Mode</label>
                    <select
                      value={newBatch.learningMode}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          learningMode: e.target.value as Batch['learningMode'],
                        })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      <option value="Classroom">Classroom</option>
                      <option value="Live Online">Live Online</option>
                      <option value="Weekend">Weekend</option>
                      <option value="Evening">Evening</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold">Status</label>
                    <select
                      value={newBatch.status}
                      onChange={(e) =>
                        setNewBatch({ ...newBatch, status: e.target.value as PublicationStatus })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2"
                    >
                      {PUB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1930] px-4 py-2 font-semibold text-white cursor-pointer"
                >
                  Save Batch
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1930] text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">Batch Code</th>
                    <th className="px-4 py-3">Programme</th>
                    <th className="px-4 py-3">Start Date (IST)</th>
                    <th className="px-4 py-3">Timing</th>
                    <th className="px-4 py-3">Admission</th>
                    <th className="px-4 py-3">Publication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {batches.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-mono font-semibold">{b.batchCode}</td>
                      <td className="px-4 py-3 font-medium text-[#0B1930]">{b.courseTitle}</td>
                      <td className="px-4 py-3">{b.commencementDate}</td>
                      <td className="px-4 py-3">{b.timingIst}</td>
                      <td className="px-4 py-3">{b.admissionStatus}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change status for ${b.batchCode}`}
                          value={b.status}
                          onChange={(e) =>
                            void handleStatusToggle(
                              `/api/admin/batches/${b.id}/status`,
                              e.target.value as PublicationStatus
                            )
                          }
                          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 font-semibold"
                        >
                          {PUB_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CONTENT, RESOURCES & MEDIA */}
        {activeTab === 'content' && contentHub && (
          <div className="space-y-8">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1930]">
                Current Affairs &amp; Strategy Articles ({contentHub.articles.length})
              </h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {contentHub.articles.map((a) => (
                  <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#0B1930]">{a.title}</div>
                      <div className="text-[#64748B]">
                        {a.kind} · {a.category} · {a.publishedDate}
                      </div>
                    </div>
                    <select
                      value={a.status}
                      onChange={(e) =>
                        void handleStatusToggle(
                          `/api/admin/entity/articles/${a.id}/status`,
                          e.target.value as PublicationStatus
                        )
                      }
                      className="rounded border border-[#CBD5E1] px-2.5 py-1 font-semibold"
                    >
                      {PUB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1930]">
                Study Materials, Syllabi &amp; PYQ Resources ({contentHub.resources.length})
              </h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {contentHub.resources.map((r) => (
                  <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#0B1930]">{r.title}</div>
                      <div className="text-[#64748B]">
                        {r.resourceType} · {r.examTrack} · {r.publishedDate}
                      </div>
                    </div>
                    <select
                      value={r.status}
                      onChange={(e) =>
                        void handleStatusToggle(
                          `/api/admin/entity/resources/${r.id}/status`,
                          e.target.value as PublicationStatus
                        )
                      }
                      className="rounded border border-[#CBD5E1] px-2.5 py-1 font-semibold"
                    >
                      {PUB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1930]">
                Media Library ({contentHub.media.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {contentHub.media.map((m) => (
                  <div key={m.id} className="rounded-lg border border-[#E2E8F0] overflow-hidden">
                    <div className="aspect-[16/10] bg-[#F7F5EF]">
                      <img src={m.url} alt={m.alt_text} className="h-full w-full object-cover" />
                    </div>
                    <div className="p-2.5 text-[11px]">
                      <div className="font-semibold text-[#0B1930] truncate">{m.title}</div>
                      <div className="text-[#64748B] truncate">{m.url}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: WEBSITE SETTINGS & FEATURE FLAGS */}
        {activeTab === 'settings' && settingsForm && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="rounded-xl border border-[#C6A15B]/50 bg-[#F7F5EF] p-5 flex items-start gap-3 text-xs text-[#0B1930]">
              <ShieldCheck className="h-5 w-5 text-[#9D7938] shrink-0" />
              <div className="space-y-1">
                <strong>Centralized Business Data &amp; Publication Control</strong>
                <p className="text-[#475569]">
                  Leave contact fields blank until confirmed. Switching Publication Mode to{' '}
                  <strong>production</strong> immediately hides all <code>preview</code> blueprint
                  records and keeps only <code>published</code> records visible on public pages.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#0B1930]">Institution Identity &amp; Contact Desk</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold">Academy Name</label>
                  <input
                    value={settingsForm.academyName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, academyName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold">Publication Mode</label>
                  <select
                    value={settingsForm.publicationMode}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        publicationMode: e.target.value as 'preview' | 'production',
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-semibold"
                  >
                    <option value="preview">Preview Mode (Shows Proposed Blueprints)</option>
                    <option value="production">Production Mode (Verified Published Only)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold">Official Phone (leave empty if unconfigured)</label>
                  <input
                    value={settingsForm.phone || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phone: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold">Verified WhatsApp Number (enables floating widget)</label>
                  <input
                    value={settingsForm.whatsappNumber || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value || null })
                    }
                    placeholder="e.g., 9198XXXXXXXX"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold">Official Email</label>
                  <input
                    type="email"
                    value={settingsForm.email || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, email: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold">Office Hours (IST)</label>
                  <input
                    value={settingsForm.officeHours || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officeHours: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold">Physical Campus Address</label>
                  <input
                    value={settingsForm.address || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, address: e.target.value || null })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1930] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.counsellingIsFree}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, counsellingIsFree: e.target.checked })
                  }
                />
                <span>Confirmed Free Counselling (enables &ldquo;Book Free Counselling&rdquo; CTA)</span>
              </label>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1930]">Module Feature Flags</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {(Object.keys(settingsForm.featureFlags) as Array<keyof WebsiteSettings['featureFlags']>).map(
                  (flagKey) => (
                    <label
                      key={flagKey}
                      className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 cursor-pointer"
                    >
                      <span className="font-medium text-[#0B1930]">{flagKey}</span>
                      <input
                        type="checkbox"
                        checked={settingsForm.featureFlags[flagKey]}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            featureFlags: {
                              ...settingsForm.featureFlags,
                              [flagKey]: e.target.checked,
                            },
                          })
                        }
                      />
                    </label>
                  )
                )}
              </div>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-[#0B1930] px-6 py-3 text-sm font-semibold text-white hover:bg-[#142C4C] cursor-pointer"
            >
              Save All Settings &amp; Feature Flags
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
