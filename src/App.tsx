import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Car,
  Clapperboard,
  Film,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  Menu,
  MessageSquareText,
  Mic,
  Scale,
  Shield,
  Smartphone,
  Sparkles,
  Stamp,
  Subtitles,
  User,
  UserSquare2,
  X,
} from 'lucide-react';
import {
  AccountPanel,
  AdminDashboard,
  DeliveryGuidePanel,
  LicensingBillingPanel,
} from './components/AccountAdminHub';
import { AssistantStudio } from './components/AssistantStudio';
import { AudioStudio, CaptionsStudio } from './components/AudioCaptionsStudio';
import { ThumbnailStudio, WatermarkStudio } from './components/BrandThumbnailStudio';
import { CinematicIntro } from './components/CinematicIntro';
import {
  AnimationStudio,
  BodyEffectsStudio,
  CarEffectsStudio,
  PhotoStudio,
  SeedanceStudio,
} from './components/CreativeStudios';
import { DashboardHome } from './components/DashboardHome';
import { NoirxLogo } from './components/NoirxLogo';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import { VideoEditor } from './components/VideoEditor';
import { NOIRX_ASSETS } from './data/sampleMedia';
import {
  createClip,
  createDefaultWatermarks,
  createStarterProject,
  loadExportHistory,
  loadPerfMode,
  loadProjects,
  loadSkipIntro,
  loadUIMode,
  saveExportHistory,
  savePerfMode,
  saveProjects,
  saveSkipIntro,
  saveUIMode,
} from './lib/storage';
import type {
  AuthUser,
  ExperienceMode,
  ExportRecord,
  PerformanceMode,
  ServerStatus,
  StudioProject,
  StudioRoute,
} from './types/studio';

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: StudioRoute; label: string; icon: React.FC<{ className?: string }> }>;
}> = [
  {
    title: 'Core Studio',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'editor', label: 'Video Editor', icon: Clapperboard },
      { id: 'photo', label: 'Photo Studio', icon: ImageIcon },
      { id: 'seedance', label: 'Seedance 2.5', icon: Film },
    ],
  },
  {
    title: 'Effects & Motion',
    items: [
      { id: 'animation', label: 'Animations', icon: Sparkles },
      { id: 'body', label: 'Body Effects', icon: UserSquare2 },
      { id: 'car', label: 'Car Effects', icon: Car },
    ],
  },
  {
    title: 'Audio, Text & AI',
    items: [
      { id: 'audio', label: 'Audio & Voice', icon: Mic },
      { id: 'captions', label: 'Captions', icon: Subtitles },
      { id: 'watermark', label: 'Watermarks', icon: Stamp },
      { id: 'thumbnails', label: 'Thumbnails', icon: LayoutTemplate },
      { id: 'assistant', label: 'AI Assistant', icon: MessageSquareText },
    ],
  },
  {
    title: 'System & Delivery',
    items: [
      { id: 'account', label: 'Account', icon: User },
      { id: 'licensing', label: 'License & Billing', icon: Scale },
      { id: 'admin', label: 'Admin Registry', icon: Shield },
      { id: 'delivery', label: 'Install & APK Guide', icon: Smartphone },
    ],
  },
];

const MOBILE_TABS: Array<{ id: StudioRoute; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'editor', label: 'Editor', icon: Clapperboard },
  { id: 'photo', label: 'Photo', icon: ImageIcon },
  { id: 'assistant', label: 'AI', icon: MessageSquareText },
];

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => !loadSkipIntro());
  const [route, setRoute] = useState<StudioRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [uiMode, setUIMode] = useState<ExperienceMode>(() => loadUIMode());
  const [perfMode, setPerfMode] = useState<PerformanceMode>(() => loadPerfMode());

  const [projects, setProjects] = useState<StudioProject[]>(() => loadProjects());
  const [activeProjectId, setActiveProjectId] = useState<string>(() => loadProjects()[0]?.id || 'proj-noirx-demo');
  const [exports, setExports] = useState<ExportRecord[]>(() => loadExportHistory());

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((d: ServerStatus) => setServerStatus(d))
      .catch(() => setServerStatus(null));
  }, []);

  // Autosave projects & preferences
  useEffect(() => {
    const t = window.setTimeout(() => saveProjects(projects), 400);
    return () => window.clearTimeout(t);
  }, [projects]);

  useEffect(() => {
    saveExportHistory(exports);
  }, [exports]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const handleFinishIntro = useCallback((rememberSkip: boolean) => {
    if (rememberSkip) saveSkipIntro(true);
    setShowIntro(false);
  }, []);

  const handleUpdateProject = useCallback((updated: StudioProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }, []);

  const handleCreateProject = useCallback((name: string, folder: string, aspectId: string) => {
    const created: StudioProject = {
      id: `proj-${Date.now()}`,
      name,
      folder,
      updatedAt: new Date().toISOString(),
      aspectId,
      customWidth: 1280,
      customHeight: 720,
      clips: [
        createClip({
          track: 'video',
          name: 'Opening Shot',
          mediaType: 'image',
          src: NOIRX_ASSETS.cinema,
          startTime: 0,
          duration: 4.5,
          cameraMove: 'push-in',
        }),
      ],
      subtitles: [],
      watermarks: createDefaultWatermarks(),
    };
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
  }, []);

  const handleDeleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== id);
        if (next.length === 0) return [createStarterProject()];
        if (id === activeProjectId) setActiveProjectId(next[0].id);
        return next;
      });
    },
    [activeProjectId]
  );

  const handleSendToEditor = useCallback(
    (name: string, src: string) => {
      const end = activeProject.clips
        .filter((c) => c.track === 'video')
        .reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
      const clip = createClip({
        track: 'video',
        name,
        mediaType: 'image',
        src,
        startTime: Number(end.toFixed(2)),
        duration: 4,
      });
      handleUpdateProject({
        ...activeProject,
        updatedAt: new Date().toISOString(),
        clips: [...activeProject.clips, clip],
      });
      setRoute('editor');
    },
    [activeProject, handleUpdateProject]
  );

  const handleClearCache = useCallback(() => {
    const starter = createStarterProject();
    localStorage.clear();
    setProjects([starter]);
    setActiveProjectId(starter.id);
    setExports([]);
  }, []);

  const navigate = (next: StudioRoute) => {
    setRoute(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F4F3EF]">
      {showIntro && <CinematicIntro onFinish={handleFinishIntro} />}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#26262F] lg:bg-[#0B0B0F]">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex h-16 items-center gap-3 border-b border-[#26262F] px-5 text-left"
          >
            <NoirxLogo size={30} />
            <span
              className="noirx-gold-text text-lg font-semibold tracking-[0.22em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              NOIRX
            </span>
          </button>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {NAV_GROUPS.map((grp) => (
              <div key={grp.title}>
                <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#707580]">{grp.title}</p>
                <div className="space-y-0.5">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = route === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#D4AF37]/15 text-[#F0D278]'
                            : 'text-[#A4A8B2] hover:bg-[#16161C] hover:text-[#F4F3EF]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-[#26262F] p-3">
            <PWAInstallButton />
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Compact Top Header */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#26262F] bg-[#070709]/92 px-4 backdrop-blur-md lg:hidden">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <NoirxLogo size={26} />
              <span
                className="noirx-gold-text text-base font-semibold tracking-[0.2em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                NOIRX
              </span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#26262F] text-[#F4F3EF]"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* Content View */}
          <main className="flex-1 pb-20 lg:pb-0">
            {route === 'dashboard' && (
              <DashboardHome
                projects={projects}
                activeProjectId={activeProject.id}
                uiMode={uiMode}
                perfMode={perfMode}
                serverStatus={serverStatus}
                onNavigate={navigate}
                onSelectProject={setActiveProjectId}
                onCreateProject={handleCreateProject}
                onDeleteProject={handleDeleteProject}
                onChangeUIMode={(m) => {
                  setUIMode(m);
                  saveUIMode(m);
                }}
                onChangePerfMode={(p) => {
                  setPerfMode(p);
                  savePerfMode(p);
                }}
              />
            )}
            {route === 'editor' && (
              <VideoEditor
                project={activeProject}
                uiMode={uiMode}
                perfMode={perfMode}
                onUpdateProject={handleUpdateProject}
                onAddExportRecord={(rec) => setExports((prev) => [rec, ...prev])}
              />
            )}
            {route === 'seedance' && (
              <SeedanceStudio serverStatus={serverStatus} onSendToEditor={handleSendToEditor} />
            )}
            {route === 'photo' && <PhotoStudio onSendToEditor={handleSendToEditor} />}
            {route === 'animation' && <AnimationStudio />}
            {route === 'body' && <BodyEffectsStudio />}
            {route === 'car' && <CarEffectsStudio />}
            {route === 'audio' && <AudioStudio />}
            {route === 'captions' && (
              <CaptionsStudio
                subtitles={activeProject.subtitles}
                onChangeSubtitles={(subtitles) => handleUpdateProject({ ...activeProject, subtitles })}
              />
            )}
            {route === 'watermark' && (
              <WatermarkStudio
                watermarks={activeProject.watermarks}
                onChangeWatermarks={(watermarks) => handleUpdateProject({ ...activeProject, watermarks })}
              />
            )}
            {route === 'thumbnails' && <ThumbnailStudio />}
            {route === 'assistant' && <AssistantStudio />}
            {route === 'account' && (
              <AccountPanel
                user={authUser}
                authToken={authToken}
                exports={exports}
                onAuthChange={(u, t) => {
                  setAuthUser(u);
                  setAuthToken(t);
                }}
                onClearLocalCache={handleClearCache}
              />
            )}
            {route === 'licensing' && <LicensingBillingPanel />}
            {route === 'admin' && <AdminDashboard authToken={authToken} user={authUser} />}
            {route === 'delivery' && <DeliveryGuidePanel serverStatus={serverStatus} />}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 items-center border-t border-[#26262F] bg-[#0B0B0F]/95 backdrop-blur-md pb-safe lg:hidden">
        {MOBILE_TABS.map((t) => {
          const Icon = t.icon;
          const active = route === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => navigate(t.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active ? 'text-[#D4AF37]' : 'text-[#868D98]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0B0B0F] border-r border-[#26262F]">
            <div className="flex h-14 items-center justify-between border-b border-[#26262F] px-4">
              <div className="flex items-center gap-2">
                <NoirxLogo size={24} />
                <span className="noirx-gold-text text-sm font-semibold tracking-[0.2em]" style={{ fontFamily: 'var(--font-display)' }}>NOIRX</span>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A4A8B2]" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {NAV_GROUPS.map((grp) => (
                <div key={grp.title}>
                  <p className="mb-1 px-2 text-[11px] font-medium text-[#707580]">{grp.title}</p>
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-xs font-medium ${
                          route === item.id ? 'bg-[#D4AF37]/15 text-[#F0D278]' : 'text-[#C8CED6]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
