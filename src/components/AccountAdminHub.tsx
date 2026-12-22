import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Lock,
  LogOut,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { FEATURE_REGISTRY } from '../data/featureRegistry';
import { estimateStorageBytes } from '../lib/storage';
import type { AuthUser, ExportRecord, ServerStatus } from '../types/studio';

// =========================================================================
// 1. ACCOUNT, PROFILE, EXPORT HISTORY & STORAGE
// =========================================================================
export const AccountPanel: React.FC<{
  user: AuthUser | null;
  authToken: string | null;
  exports: ExportRecord[];
  onAuthChange: (user: AuthUser | null, token: string | null) => void;
  onClearLocalCache: () => void;
}> = ({ user, authToken, exports, onAuthChange, onClearLocalCache }) => {
  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const storageKb = (estimateStorageBytes() / 1024).toFixed(1);

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const endpoint = tab === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = tab === 'register' ? { email, password, displayName } : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { token?: string; user?: AuthUser; error?: string };
      if (!res.ok || !data.token || !data.user) {
        setMsg(data.error || 'Authentication failed.');
      } else {
        onAuthChange(data.user, data.token);
        setMsg(`Signed in as ${data.user.displayName}.`);
      }
    } catch {
      setMsg('Cannot reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => undefined);
    }
    onAuthChange(null, null);
    setMsg('Signed out.');
  };

  const handleDeleteAccount = async () => {
    if (!authToken) return;
    const res = await fetch('/api/auth/account', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      onAuthChange(null, null);
      setMsg('Your account has been permanently deleted.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Accounts & Export History
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          Local server accounts use salted scrypt password hashing and in-memory session tokens. Projects are saved locally on this device (cloud sync declined).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
          {user ? (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#F0D278]">{user.displayName}</h2>
                  <p className="text-xs text-[#A4A8B2]">{user.email} · {user.role.toUpperCase()}</p>
                  <p className="mt-1 text-[11px] text-[#868D98]">Plan: Free tier · Created {new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
                <button type="button" onClick={() => void handleLogout()} className="flex items-center gap-1 rounded-lg border border-[#26262F] px-3 py-1.5 text-xs text-[#C8CED6] hover:text-white">
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/30 px-3.5 text-xs text-red-200 hover:bg-red-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Account
              </button>
            </>
          ) : (
            <form onSubmit={(e) => void submitAuth(e)} className="space-y-3">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#16161C] p-1">
                {(['register', 'login'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`min-h-[34px] rounded-md text-xs font-medium capitalize ${tab === t ? 'bg-[#D4AF37] text-[#070709]' : 'text-[#A4A8B2]'}`}
                  >
                    {t === 'register' ? 'Create Account' : 'Sign In'}
                  </button>
                ))}
              </div>
              {tab === 'register' && (
                <label className="block text-xs text-[#A4A8B2]">
                  Full name
                  <input type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-3 py-2 text-xs text-white" />
                </label>
              )}
              <label className="block text-xs text-[#A4A8B2]">
                Email
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-3 py-2 text-xs text-white" />
              </label>
              <label className="block text-xs text-[#A4A8B2]">
                Password (min 8 chars)
                <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-3 py-2 text-xs text-white" />
              </label>
              <button type="submit" disabled={loading} className="w-full min-h-[40px] rounded-lg bg-[#D4AF37] text-xs font-semibold text-[#070709] disabled:opacity-50">
                {loading ? 'Please wait...' : tab === 'register' ? 'Create Account' : 'Sign In'}
              </button>
              <p className="text-[11px] text-[#707580]">Note: The first registered account is granted local Administrator role.</p>
            </form>
          )}
          {msg && <p className="text-xs text-[#F0D278]">{msg}</p>}
        </div>

        {/* Device Storage & Cache */}
        <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F3EF]">
            <Database className="h-4 w-4 text-[#D4AF37]" /> Local Device Storage
          </div>
          <p className="font-mono text-2xl font-semibold text-[#F4F3EF] tabular-nums">{storageKb} KB</p>
          <p className="text-xs text-[#A4A8B2]">
            Autosaved projects, watermarks, preferences, and export logs are stored locally so editing works offline.
          </p>
          <button
            type="button"
            onClick={onClearLocalCache}
            className="min-h-[38px] rounded-lg border border-[#26262F] bg-[#16161C] px-4 text-xs text-[#C8CED6] hover:border-red-400/50 hover:text-red-200"
          >
            Reset Local Cache & Restore Starter Project
          </button>
        </div>
      </div>

      {/* Export History */}
      <section className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[#F4F3EF]">Export History ({exports.length})</h2>
        {exports.length === 0 ? (
          <p className="text-xs text-[#868D98]">No exports yet. Open the Video Editor and export a timeline to log real renders here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#26262F] text-[#868D98]">
                <tr>
                  <th className="py-2 pr-3">Project</th>
                  <th className="py-2 pr-3">Format</th>
                  <th className="py-2 pr-3">Res / FPS</th>
                  <th className="py-2 pr-3">Size</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D1D25] text-[#C8CED6]">
                {exports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-3 font-medium text-white">{r.projectName}</td>
                    <td className="py-2 pr-3">{r.format}</td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{r.resolution} · {r.fps}fps</td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{(r.sizeBytes / (1024 * 1024)).toFixed(2)} MB</td>
                    <td className="py-2 tabular-nums">{new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

// =========================================================================
// 2. COMMERCIAL LICENSING & PAYONEER BILLING ($100/MO)
// =========================================================================
export const LicensingBillingPanel: React.FC = () => (
  <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
    <div className="border-b border-[#26262F] pb-4">
      <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
        Commercial Licensing & Subscription
      </h1>
      <p className="mt-1 text-xs text-[#A4A8B2]">
        Review exact commercial usage rights before monetizing exports, and view the $100/month Pro tier payout status.
      </p>
    </div>

    {/* Payoneer ONLY notice */}
    <div className="rounded-xl border border-amber-500/40 bg-[#1B1406] p-5 space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
        <Lock className="h-4 w-4 shrink-0" />
        Payments Disabled — Payoneer Only Policy
      </div>
      <p className="text-xs leading-relaxed text-amber-100/90">
        Target plan price: <strong>$100 USD / month</strong>. In accordance with business payout rules, <strong>Payoneer ONLY</strong> is permitted — Stripe, PayPal, and alternative processors are intentionally NOT integrated. Live billing stays disabled until a verified, compliant Payoneer collection & payout integration is approved for your business entity and country. No charges are processed.
      </p>
    </div>

    <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 overflow-x-auto">
      <h2 className="mb-3 text-sm font-semibold text-[#F0D278]">Asset & Model Commercial License Matrix</h2>
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#26262F] text-[#868D98]">
          <tr>
            <th className="py-2 pr-3">Component / Asset</th>
            <th className="py-2 pr-3">Commercial Use</th>
            <th className="py-2">Terms & Restrictions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1D1D25] text-[#C8CED6]">
          <tr><td className="py-2.5 pr-3 text-white">Procedural SFX (Web Audio Synth)</td><td className="py-2.5 pr-3 text-emerald-300">Allowed</td><td className="py-2.5">Synthesized mathematically on-device; zero third-party copyright claims.</td></tr>
          <tr><td className="py-2.5 pr-3 text-white">CSS/Canvas Filters & Effects</td><td className="py-2.5 pr-3 text-emerald-300">Allowed</td><td className="py-2.5">Original mathematical transforms and overlays safe for monetized content.</td></tr>
          <tr><td className="py-2.5 pr-3 text-white">Google Fonts (Cinzel, Plus Jakarta Sans, JetBrains Mono)</td><td className="py-2.5 pr-3 text-emerald-300">Allowed</td><td className="py-2.5">SIL Open Font License 1.1; permitted in commercial video & thumbnails.</td></tr>
          <tr><td className="py-2.5 pr-3 text-white">Gemini API Outputs</td><td className="py-2.5 pr-3 text-amber-200">Check Terms</td><td className="py-2.5">Subject to Google AI API Terms of Service and billed tier obligations.</td></tr>
          <tr><td className="py-2.5 pr-3 text-white">Seedance 2.5 Video AI</td><td className="py-2.5 pr-3 text-amber-200">Not Connected</td><td className="py-2.5">Awaiting authorised API licence and written commercial rights grant.</td></tr>
          <tr><td className="py-2.5 pr-3 text-white">User Imported Media</td><td className="py-2.5 pr-3 text-[#C8CED6]">User Responsibility</td><td className="py-2.5">Verify ownership/licensing for footage, logos, and audio you upload.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
);

// =========================================================================
// 3. ADMIN DASHBOARD & 1,040 FEATURE REGISTRY
// =========================================================================
export const AdminDashboard: React.FC<{ authToken: string | null; user: AuthUser | null }> = ({ authToken, user }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [adminData, setAdminData] = useState<{ users: AuthUser[]; errors: Array<{ id: string; scope: string; message: string; at: string }> } | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const loadServerAdmin = async () => {
    if (!authToken) {
      setLoadErr('Sign in as the administrator account to load live server users and error logs.');
      return;
    }
    setLoadErr(null);
    const res = await fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${authToken}` } });
    const data = await res.json();
    if (!res.ok) setLoadErr(data.error || 'Admin load failed.');
    else setAdminData(data);
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const f of FEATURE_REGISTRY) map[f.status] = (map[f.status] || 0) + 1;
    return map;
  }, []);

  const visible = useMemo(
    () =>
      FEATURE_REGISTRY.filter(
        (f) =>
          (statusFilter === 'All' || f.status === statusFilter) &&
          (f.name.toLowerCase().includes(search.toLowerCase()) ||
            f.module.toLowerCase().includes(search.toLowerCase()) ||
            f.id.toLowerCase().includes(search.toLowerCase()))
      ),
    [search, statusFilter]
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26262F] pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Admin Dashboard & Feature Registry
          </h1>
          <p className="mt-1 text-xs text-[#A4A8B2]">Honest capability audit across {FEATURE_REGISTRY.length} tracked IDs.</p>
        </div>
        <button type="button" onClick={() => void loadServerAdmin()} className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#16161C] px-3.5 text-xs text-[#F0D278]">
          <ShieldCheck className="h-3.5 w-3.5" /> Load Server Logs ({user?.role || 'guest'})
        </button>
      </div>

      {loadErr && <p className="text-xs text-amber-300">{loadErr}</p>}

      {adminData && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
            <h2 className="text-sm font-semibold text-[#F4F3EF]">Registered Accounts ({adminData.users.length})</h2>
            <ul className="mt-2 space-y-1 text-xs text-[#C8CED6]">
              {adminData.users.map((u) => (
                <li key={u.id}>{u.displayName} · {u.email} ({u.role})</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
            <h2 className="text-sm font-semibold text-[#F4F3EF]">Recent Server Errors ({adminData.errors.length})</h2>
            {adminData.errors.length === 0 ? (
              <p className="mt-2 text-xs text-[#868D98]">No errors recorded.</p>
            ) : (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-amber-200">
                {adminData.errors.map((e) => (
                  <li key={e.id}>[{e.scope}] {e.message}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Registry Counts */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {(['Implemented and tested', 'Beta', 'Requires API', 'Planned', 'Unavailable'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(statusFilter === st ? 'All' : st)}
            className={`rounded-xl border p-4 text-left transition-colors ${statusFilter === st ? 'border-[#D4AF37] bg-[#14141A]' : 'border-[#26262F] bg-[#0F0F13]'}`}
          >
            <p className="font-mono text-xl font-semibold text-[#F4F3EF] tabular-nums">{counts[st] || 0}</p>
            <p className="mt-1 text-[11px] text-[#A4A8B2]">{st}</p>
          </button>
        ))}
      </div>

      {/* Searchable 1,040-Row Table */}
      <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, module, or feature..." className="min-h-[38px] flex-1 rounded-lg border border-[#26262F] bg-[#070709] px-3 text-xs text-white" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="min-h-[38px] rounded-lg border border-[#26262F] bg-[#070709] px-3 text-xs text-white">
            <option value="All">All statuses ({FEATURE_REGISTRY.length})</option>
            <option value="Implemented and tested">Implemented and tested</option>
            <option value="Beta">Beta</option>
            <option value="Requires API">Requires API</option>
            <option value="Planned">Planned</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

        <div className="max-h-[460px] overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#0F0F13] border-b border-[#26262F] text-[#868D98]">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Module</th>
                <th className="py-2 pr-3">Capability</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D1D25] text-[#C8CED6]">
              {visible.slice(0, 220).map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-3 font-mono text-[11px] text-[#D4AF37] tabular-nums">{item.id}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">{item.module}</td>
                  <td className="py-2 pr-3 text-white">{item.name}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">{item.status}</td>
                  <td className="py-2 text-[#868D98]">{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length > 220 && (
            <p className="mt-2 text-center text-[11px] text-[#868D98]">Showing first 220 of {visible.length} matching records. Use search to narrow further.</p>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. INSTALL, ANDROID APK/AAB PACKAGING & DELIVERY REPORT
// =========================================================================
export const DeliveryGuidePanel: React.FC<{ serverStatus: ServerStatus | null }> = ({ serverStatus }) => (
  <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
    <div className="border-b border-[#26262F] pb-4">
      <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
        Install, Android APK/AAB Packaging & Delivery Report
      </h1>
      <p className="mt-1 text-xs text-[#A4A8B2]">
        Transparent platform readiness, Capacitor Android Studio build steps, API requirements, and verification notes.
      </p>
    </div>

    <div className="rounded-xl border border-amber-500/40 bg-[#1B1406] p-5 space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
        <AlertTriangle className="h-4 w-4 shrink-0" /> Native APK / AAB Limitation Explained Honestly
      </div>
      <p className="text-xs leading-relaxed text-amber-100/90">
        This build runtime does not include Android SDK, Gradle, or Xcode, so binary <code>.apk</code> / <code>.aab</code> files cannot be compiled directly here. NOIRX ships as a <strong>real installable Progressive Web App (PWA)</strong> right now, plus a ready-to-use <code>capacitor.config.ts</code> and a free cloud build workflow (<code>.github/workflows/build-android-apk.yml</code>).
      </p>
    </div>

    <div className="rounded-xl border border-[#D4AF37]/35 bg-[#0F0F13] p-5 space-y-3 text-xs text-[#C8CED6]">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F0D278]">
        <Smartphone className="h-4 w-4" /> No Computer? Get NOIRX on Android Using Only Your Phone
      </h2>
      <ol className="space-y-2 leading-relaxed">
        <li>
          <strong className="text-white">Option 1 — Instant Install (Fastest, 10 seconds):</strong> Open the published NOIRX link in Chrome on Android, tap <strong>Install App</strong> (or Chrome menu ⋮ → <strong>Add to Home screen</strong>). It runs fullscreen with the NOIRX icon and offline editing.
        </li>
        <li>
          <strong className="text-white">Option 2 — Free `.apk` via PWABuilder (Browser only, no PC):</strong> Publish NOIRX, open <strong>pwabuilder.com</strong> in your phone browser, paste your live HTTPS URL, choose <strong>Package for stores → Android</strong>, and download your generated <code>.apk</code> / <code>.aab</code>.
        </li>
        <li>
          <strong className="text-white">Option 3 — Free Cloud `.apk` via GitHub Actions:</strong> Connect/sync this project to GitHub. GitHub&apos;s free cloud servers automatically run <code>.github/workflows/build-android-apk.yml</code> and let you download <code>NOIRX-android-debug-apk</code> directly from the <strong>Actions</strong> tab on your phone.
        </li>
      </ol>
    </div>

    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-2 text-xs text-[#C8CED6]">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F0D278]">
          <Smartphone className="h-4 w-4" /> Optional PC Path (Capacitor + Android Studio)
        </h2>
        <pre className="overflow-x-auto rounded-lg border border-[#26262F] bg-[#070709] p-3 font-mono text-[11px] text-[#E5E7EB]">
{`npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
# In Android Studio:
# Build -> Build Bundle(s) / APK(s)`}
        </pre>
      </div>

      <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-2 text-xs text-[#C8CED6]">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F0D278]">
          <CheckCircle2 className="h-4 w-4" /> Live Status Checklist
        </h2>
        <ul className="space-y-1.5">
          <li>Installable PWA (Android, iOS Safari guide, Desktop): <strong>Ready</strong></li>
          <li>Multitrack Canvas Editor & real WebM/MP4 Export: <strong>Ready</strong></li>
          <li>Offline Local Autosave & Web Audio Synth SFX: <strong>Ready</strong></li>
          <li>Gemini AI Assistant / TTS / Transcription: <strong>{serverStatus?.geminiConfigured ? 'Key detected' : 'Needs GEMINI_API_KEY'}</strong></li>
          <li>Seedance 2.5 Video AI: <strong>Awaiting authorised API access</strong></li>
          <li>Cloud Sync (Firebase): <strong>Declined by user (local mode)</strong></li>
          <li>Payoneer $100/mo Billing: <strong>Disabled pending verification</strong></li>
        </ul>
      </div>
    </div>
  </div>
);
