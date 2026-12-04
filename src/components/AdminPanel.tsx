import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface AppointmentRecord {
  id: string;
  reference_id: string;
  patient_name: string;
  phone: string;
  preferred_time: string;
  treatment: string;
  notes: string;
  status: AppointmentStatus;
  source: string;
  created_at: string;
}

interface AppointmentCounts {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

interface AuthStatusResponse {
  mode: 'env' | 'claimed' | 'unclaimed';
  needsSetup: boolean;
}

interface AdminPanelProps {
  onBackToSite: () => void;
}

const STATUS_OPTIONS: { value: AppointmentStatus; label: string; textClass: string }[] = [
  { value: 'pending', label: 'Pending', textClass: 'text-amber-700' },
  { value: 'confirmed', label: 'Confirmed', textClass: 'text-[#007A6E]' },
  { value: 'completed', label: 'Completed', textClass: 'text-emerald-700' },
  { value: 'cancelled', label: 'Cancelled', textClass: 'text-rose-700' },
];

const FILTER_TABS: { id: 'all' | AppointmentStatus; label: string }[] = [
  { id: 'all', label: 'All Bookings' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: iso, time: '' };
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

function sanitizePhoneForLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function AdminPanel({ onBackToSite }: AdminPanelProps) {
  // Keep Bearer session strictly in React memory (never localStorage / sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [checkingStatus, setCheckingStatus] = useState<boolean>(true);

  // Auth form state
  const [usernameInput, setUsernameInput] = useState<string>(CLINIC_INFO.email);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [setupHint, setSetupHint] = useState<string>('');

  // Dashboard state
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [counts, setCounts] = useState<AppointmentCounts>({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });
  const [dbConfigured, setDbConfigured] = useState<boolean>(true);
  const [dbReason, setDbReason] = useState<string>('');
  const [loadingRows, setLoadingRows] = useState<boolean>(false);
  const [dashboardError, setDashboardError] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<AppointmentRecord | null>(null);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);

  const loadAuthStatus = useCallback(async () => {
    setCheckingStatus(true);
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as AuthStatusResponse;
      setAuthStatus(data);
    } catch {
      setAuthError('Unable to reach the authentication server. Please refresh.');
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const fetchAppointments = useCallback(async (authToken: string) => {
    setLoadingRows(true);
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/appointments', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAdminUser('');
        setAuthError('Your session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as {
        configured?: boolean;
        reason?: string;
        appointments?: AppointmentRecord[];
        counts?: AppointmentCounts;
        error?: string;
      };
      if (!res.ok) {
        setDashboardError(data.error || 'Could not load booking records.');
        return;
      }
      setDbConfigured(Boolean(data.configured));
      setDbReason(data.reason || '');
      setAppointments(data.appointments || []);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch {
      setDashboardError('Network error while loading appointments.');
    } finally {
      setLoadingRows(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchAppointments(token);
    }
  }, [token, fetchAppointments]);

  const handleFirstRunSetup = async (e: FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    const id = usernameInput.trim().toLowerCase();
    if (id.length < 3 || /\s/.test(id)) {
      setAuthError('Admin ID must be at least 3 characters with no spaces.');
      return;
    }
    if (passwordInput.length < 8) {
      setAuthError('Please choose a password of at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: id, password: passwordInput }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        username?: string;
        persistedToDb?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not complete admin setup.');
        if (res.status === 409) {
          await loadAuthStatus();
        }
        return;
      }
      setToken(data.token);
      setAdminUser(data.username || id);
      setPasswordInput('');
      setConfirmPasswordInput('');
      if (!data.persistedToDb) {
        setSetupHint(
          'Your admin account is active for this session. Add ADMIN_USERNAME and ADMIN_PASSWORD in Settings → Secrets before deploying so your login stays permanent.'
        );
      }
    } catch {
      setAuthError('Network error during setup. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    if (!usernameInput.trim() || !passwordInput) {
      setAuthError('Please enter both Admin ID and password.');
      return;
    }
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim().toLowerCase(),
          password: passwordInput,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        username?: string;
        code?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        if (data.code === 'NEEDS_SETUP') {
          await loadAuthStatus();
        }
        setAuthError(data.error || 'Invalid admin ID or password.');
        return;
      }
      setToken(data.token);
      setAdminUser(data.username || usernameInput.trim().toLowerCase());
      setPasswordInput('');
      setSetupHint('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    const activeToken = token;
    setToken(null);
    setAdminUser('');
    setAppointments([]);
    setSelectedRow(null);
    setSetupHint('');
    if (activeToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      } catch {
        // Session cleared locally regardless
      }
    }
    loadAuthStatus();
  };

  const handleStatusChange = async (id: string, nextStatus: AppointmentStatus) => {
    if (!token) return;
    setUpdatingId(id);
    setDashboardError('');
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        handleSignOut();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        appointment?: AppointmentRecord;
        error?: string;
      };
      if (!res.ok || !data.appointment) {
        setDashboardError(data.error || 'Could not update status.');
        return;
      }
      setAppointments((prev) => {
        const next = prev.map((row) => (row.id === id ? data.appointment! : row));
        const nextCounts = { total: next.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
        for (const r of next) nextCounts[r.status] += 1;
        setCounts(nextCounts);
        return next;
      });
      if (selectedRow?.id === id) {
        setSelectedRow(data.appointment);
      }
    } catch {
      setDashboardError('Network error updating appointment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    setDeletingId(id);
    setDashboardError('');
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleSignOut();
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setDashboardError(data.error || 'Could not delete booking.');
        return;
      }
      setAppointments((prev) => {
        const next = prev.filter((row) => row.id !== id);
        const nextCounts = { total: next.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
        for (const r of next) nextCounts[r.status] += 1;
        setCounts(nextCounts);
        return next;
      });
      if (selectedRow?.id === id) setSelectedRow(null);
      setConfirmDeleteId(null);
    } catch {
      setDashboardError('Network error deleting appointment.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = async () => {
    if (!token || exportingCsv) return;
    setExportingCsv(true);
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/appointments/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleSignOut();
        return;
      }
      if (!res.ok) {
        setDashboardError('Could not export CSV right now.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bharti-dental-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDashboardError('Network error while exporting CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  const visibleAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.patient_name.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q) ||
        row.reference_id.toLowerCase().includes(q) ||
        row.treatment.toLowerCase().includes(q) ||
        row.preferred_time.toLowerCase().includes(q) ||
        row.notes.toLowerCase().includes(q)
      );
    });
  }, [appointments, statusFilter, searchQuery]);

  // =========================================================================
  // UNAUTHENTICATED VIEW: First-Run Setup OR Sign In
  // =========================================================================
  if (!token) {
    const needsSetup = Boolean(authStatus?.needsSetup);

    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0A2540] flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
            <span className="font-display text-base font-bold tracking-tight text-[#0A2540] whitespace-nowrap">
              {CLINIC_INFO.brandShort}
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0A2540] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Website</span>
            </button>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 sm:p-9">
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#008B7C]">
              <Lock className="h-4 w-4" />
              <span>Clinic Desk Portal</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-500">Orofit</span>
            </div>

            {checkingStatus ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-500 text-sm">
                <Loader2 className="h-6 w-6 animate-spin text-[#00A896]" />
                <p className="mt-3">Checking admin portal status…</p>
              </div>
            ) : needsSetup ? (
              <form onSubmit={handleFirstRunSetup} noValidate className="mt-4 space-y-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A2540]">
                    Create Admin Account
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    First-time setup: choose your Admin ID and a strong password to protect patient appointment records. This setup locks automatically once saved.
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                  >
                    {authError}
                  </div>
                )}

                <div>
                  <label htmlFor="setup-id" className="block text-xs font-semibold text-[#0A2540]">
                    Admin ID / Clinic Email
                  </label>
                  <input
                    id="setup-id"
                    type="text"
                    required
                    autoComplete="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="drbalaji.gimekar98@gmail.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                  />
                </div>

                <div>
                  <label htmlFor="setup-pass" className="block text-xs font-semibold text-[#0A2540]">
                    Create Password (min. 8 characters)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="setup-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Choose a strong password"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-pass-confirm"
                    className="block text-xs font-semibold text-[#0A2540]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="setup-pass-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00A896] disabled:opacity-65 transition-colors cursor-pointer"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving Credentials…</span>
                    </>
                  ) : (
                    <span>Save &amp; Open Admin Panel</span>
                  )}
                </button>

                <p className="text-[11px] leading-relaxed text-slate-500">
                  Tip: For permanent production login across deploys, set{' '}
                  <span className="font-mono text-slate-700">ADMIN_USERNAME</span> and{' '}
                  <span className="font-mono text-slate-700">ADMIN_PASSWORD</span> inside Settings → Secrets.
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignIn} noValidate className="mt-4 space-y-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A2540]">
                    Doctor Admin Sign In
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Sign in to review patient appointment bookings, update visit statuses, and export records.
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                  >
                    {authError}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-id" className="block text-xs font-semibold text-[#0A2540]">
                    Admin ID
                  </label>
                  <input
                    id="admin-id"
                    type="text"
                    required
                    autoComplete="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="drbalaji.gimekar98@gmail.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#0A2540]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00A896] disabled:opacity-65 transition-colors cursor-pointer"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing In…</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED DOCTOR ADMIN WORKSPACE
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0A2540] flex flex-col lg:flex-row">
      {/* Left Sidebar (248px desktop) */}
      <aside className="lg:w-64 shrink-0 bg-[#0A2540] text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between lg:block">
            <p className="font-display text-base font-bold tracking-tight text-white">
              {CLINIC_INFO.brandShort}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-400 truncate" title={adminUser}>
            {adminUser}
          </p>

          <nav aria-label="Booking filters" className="mt-6 flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              const badgeCount =
                tab.id === 'all' ? counts.total : counts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#00A896] text-white'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-90">
                    {badgeCount}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 border-t border-white/10 p-5">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-500 hidden sm:inline">Clinic Desk</span>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
              /
            </span>
            <h1 className="font-display font-bold text-[#0A2540] truncate">
              Patient Appointments
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="lg:hidden inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </button>
            <button
              type="button"
              onClick={() => token && fetchAppointments(token)}
              disabled={loadingRows}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0A2540] hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingRows ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!dbConfigured || appointments.length === 0 || exportingCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2540] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00A896] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exportingCsv ? 'Exporting…' : 'Export CSV'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 space-y-6">
          {setupHint && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 flex items-start justify-between gap-4">
              <p>{setupHint}</p>
              <button
                type="button"
                onClick={() => setSetupHint('')}
                aria-label="Dismiss notice"
                className="text-amber-700 hover:text-amber-900 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {dashboardError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              {dashboardError}
            </div>
          )}

          {/* 4-Column Quiet Tabular Summary Strip (no nested cards / shadows) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-5">
              <p className="text-xs text-slate-500">Total Requests</p>
              <p className="mt-1.5 font-mono tabular-nums text-2xl font-bold text-[#0A2540]">
                {counts.total}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Pending Review</p>
              <p className="mt-1.5 font-mono tabular-nums text-2xl font-bold text-amber-700">
                {counts.pending}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Confirmed Visits</p>
              <p className="mt-1.5 font-mono tabular-nums text-2xl font-bold text-[#008B7C]">
                {counts.confirmed}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-1.5 font-mono tabular-nums text-2xl font-bold text-emerald-700">
                {counts.completed}
              </p>
            </div>
          </div>

          {/* Search Bar & Record Count */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, reference, or treatment…"
                aria-label="Search patient appointments"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none"
              />
            </div>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Showing {visibleAppointments.length} of {counts.total} records
            </p>
          </div>

          {/* Appointments Table Container */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {loadingRows ? (
              <div className="divide-y divide-slate-100 p-4 space-y-3">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="h-11 rounded bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : !dbConfigured ? (
              <div className="p-10 text-center max-w-lg mx-auto">
                <Calendar className="mx-auto h-9 w-9 text-[#00A896]" strokeWidth={1.6} />
                <h2 className="mt-3 font-display text-lg font-bold text-[#0A2540]">
                  {dbReason === 'TABLE_MISSING'
                    ? 'Create the appointments table in Supabase'
                    : 'Connect Supabase server key to view bookings'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {dbReason === 'TABLE_MISSING' ? (
                    <>
                      Run <span className="font-mono text-xs text-[#0A2540]">supabase/schema.sql</span> inside your Supabase SQL Editor, then click <strong>Refresh</strong>.
                    </>
                  ) : (
                    <>
                      Because patient data is locked behind Row Level Security (public visitors can only submit), open <strong>Settings → Secrets</strong> in AI Studio and add{' '}
                      <span className="font-mono text-xs text-[#0A2540]">SUPABASE_URL</span> and{' '}
                      <span className="font-mono text-xs text-[#0A2540]">SUPABASE_SERVICE_ROLE_KEY</span>{' '}
                      (from Supabase Dashboard → Project Settings → API Keys → Secret / service_role key).
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => token && fetchAppointments(token)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00A896] transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Check Again</span>
                </button>
              </div>
            ) : visibleAppointments.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-display text-base font-semibold text-[#0A2540]">
                  {appointments.length === 0
                    ? 'No patient appointments yet'
                    : 'No appointments match your filter'}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  {appointments.length === 0
                    ? 'Submissions from the website booking form will appear here immediately.'
                    : 'Try clearing the search query or switching to All Bookings.'}
                </p>
                {(searchQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="mt-4 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#0A2540] hover:bg-slate-50 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 font-medium">
                      <th className="py-3 pl-5 pr-3">Reference</th>
                      <th className="py-3 px-3">Patient</th>
                      <th className="py-3 px-3">Phone</th>
                      <th className="py-3 px-3">Treatment &amp; Preferred Slot</th>
                      <th className="py-3 px-3">Submitted</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleAppointments.map((row) => {
                      const dt = formatDateTime(row.created_at);
                      const statusMeta =
                        STATUS_OPTIONS.find((s) => s.value === row.status) ?? STATUS_OPTIONS[0];
                      const waPhone = sanitizePhoneForLink(row.phone);
                      const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                        `Hello ${row.patient_name}, this is Bharti Dental Clinic (Orofit) regarding your appointment request ${row.reference_id} for ${row.treatment}.`
                      )}`;

                      return (
                        <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-3 pl-5 pr-3 font-mono tabular-nums font-medium text-[#0A2540] whitespace-nowrap">
                            {row.reference_id}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => setSelectedRow(row)}
                              className="font-semibold text-[#0A2540] hover:text-[#008B7C] text-left cursor-pointer"
                            >
                              {row.patient_name}
                            </button>
                            {row.notes && (
                              <p className="mt-0.5 max-w-[200px] truncate text-[11px] text-slate-500">
                                {row.notes}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            <a
                              href={`tel:${row.phone.replace(/[^\d+]/g, '')}`}
                              className="hover:text-[#008B7C] hover:underline"
                            >
                              {row.phone}
                            </a>
                          </td>
                          <td className="py-3 px-3 max-w-[260px]">
                            <p className="font-medium text-[#0A2540] truncate" title={row.treatment}>
                              {row.treatment}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                              {row.preferred_time}
                            </p>
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-[11px] text-slate-600 whitespace-nowrap">
                            <div>{dt.date}</div>
                            <div className="text-slate-400">{dt.time}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <select
                              value={row.status}
                              disabled={updatingId === row.id}
                              aria-label={`Status for ${row.patient_name}`}
                              onChange={(e) =>
                                handleStatusChange(row.id, e.target.value as AppointmentStatus)
                              }
                              className={`rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#00A896] focus:outline-none cursor-pointer ${statusMeta.textClass}`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value} className="text-[#0A2540]">
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            {confirmDeleteId === row.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={deletingId === row.id}
                                  onClick={() => handleDelete(row.id)}
                                  className="rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                                >
                                  {deletingId === row.id ? 'Removing…' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <a
                                  href={`tel:${row.phone.replace(/[^\d+]/g, '')}`}
                                  title="Call patient"
                                  aria-label={`Call ${row.patient_name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0A2540]"
                                >
                                  <Phone className="h-3.5 w-3.5" />
                                </a>
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Message on WhatsApp"
                                  aria-label={`WhatsApp ${row.patient_name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#008B7C]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(row.id)}
                                  title="Delete record"
                                  aria-label={`Delete appointment ${row.reference_id}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Patient Detail Drawer / Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#0A2540]/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-heading"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6 sm:p-8 border-l border-slate-200 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="font-mono tabular-nums text-xs font-semibold text-[#008B7C]">
                    {selectedRow.reference_id}
                  </p>
                  <h2 id="detail-heading" className="mt-1 font-display text-xl font-bold text-[#0A2540]">
                    {selectedRow.patient_name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRow(null)}
                  aria-label="Close detail panel"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Phone Number</dt>
                  <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#0A2540]">
                    {selectedRow.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Treatment Requested</dt>
                  <dd className="mt-0.5 font-medium text-[#0A2540]">{selectedRow.treatment}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Preferred Time Slot</dt>
                  <dd className="mt-0.5 text-slate-700">{selectedRow.preferred_time}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Submitted At</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-xs text-slate-700">
                    {formatDateTime(selectedRow.created_at).date} ·{' '}
                    {formatDateTime(selectedRow.created_at).time}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Appointment Status</dt>
                  <dd className="mt-1.5">
                    <select
                      value={selectedRow.status}
                      disabled={updatingId === selectedRow.id}
                      onChange={(e) =>
                        handleStatusChange(selectedRow.id, e.target.value as AppointmentStatus)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-[#0A2540] focus:border-[#00A896] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </dd>
                </div>
                <div className="border-t border-slate-200 pt-4">
                  <dt className="text-xs text-slate-500">Patient Notes</dt>
                  <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {selectedRow.notes || 'No additional notes provided.'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-5 flex flex-col gap-2.5">
              <a
                href={`https://wa.me/${sanitizePhoneForLink(selectedRow.phone)}?text=${encodeURIComponent(
                  `Hello ${selectedRow.patient_name}, this is Bharti Dental Clinic (Orofit). We received your booking request (${selectedRow.reference_id}) for ${selectedRow.treatment} (${selectedRow.preferred_time}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A896] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#008B7C] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Reply on WhatsApp</span>
              </a>
              <a
                href={`tel:${selectedRow.phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50 transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call {selectedRow.phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
