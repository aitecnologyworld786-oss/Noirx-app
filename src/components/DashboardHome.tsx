import React, { useState } from 'react';
import {
  ArrowRight,
  Car,
  Clapperboard,
  Film,
  FolderOpen,
  Image as ImageIcon,
  LayoutTemplate,
  MessageSquareText,
  Mic,
  Plus,
  Sparkles,
  Stamp,
  Subtitles,
  Trash2,
  UserSquare2,
  Wand2,
} from 'lucide-react';
import { NOIRX_ASSETS } from '../data/sampleMedia';
import type {
  ExperienceMode,
  PerformanceMode,
  ServerStatus,
  StudioProject,
  StudioRoute,
} from '../types/studio';

interface DashboardHomeProps {
  projects: StudioProject[];
  activeProjectId: string;
  uiMode: ExperienceMode;
  perfMode: PerformanceMode;
  serverStatus: ServerStatus | null;
  onNavigate: (route: StudioRoute) => void;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string, folder: string, aspectId: string) => void;
  onDeleteProject: (id: string) => void;
  onChangeUIMode: (mode: ExperienceMode) => void;
  onChangePerfMode: (mode: PerformanceMode) => void;
}

const STUDIO_SHORTCUTS: Array<{
  route: StudioRoute;
  title: string;
  detail: string;
  meta: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { route: 'editor', title: 'Multitrack Video Editor', detail: 'Timeline, keyframes, speed curves, chroma key and live export.', meta: '5 tracks · Offline ready', icon: Clapperboard },
  { route: 'photo', title: 'Photo Studio & Image AI', detail: 'Tone curves, HSL color grading, overlays and Gemini image prompts.', meta: '104 filters · PNG/JPG', icon: ImageIcon },
  { route: 'seedance', title: 'Seedance 2.5 Video AI', detail: 'Storyboard, script and scene builder for authorised video generation.', meta: 'Awaiting API access', icon: Film },
  { route: 'animation', title: 'Animation Studio', detail: 'Text, logo, photo and motion-path animation previewer.', meta: '104 presets', icon: Sparkles },
  { route: 'body', title: 'Body Effects Studio', detail: 'Edge-contour silhouette glow, trails and background separation.', meta: '104 presets · Beta', icon: UserSquare2 },
  { route: 'car', title: 'Car Effects Studio', detail: 'Paint shifts, chrome sheen, neon underglow, flares and tire smoke.', meta: '104 presets', icon: Car },
  { route: 'audio', title: 'Audio & Voice Studio', detail: 'Recording, waveform view, 300% gain, DSP voice FX and synth SFX.', meta: '104 voice · 104 SFX', icon: Mic },
  { route: 'captions', title: 'Captions & Subtitles', detail: 'Transcription, karaoke styling, translation and SRT/VTT export.', meta: '108 language slots', icon: Subtitles },
  { route: 'watermark', title: 'Text, Logo & Watermark', detail: 'Three separate watermark layers with provider lock protection.', meta: 'PNG / SVG / Text', icon: Stamp },
  { route: 'thumbnails', title: 'Thumbnail Creator', detail: 'High-contrast cover layouts with custom typography and marks.', meta: '104 templates', icon: LayoutTemplate },
  { route: 'assistant', title: 'NOIRX AI Assistant', detail: 'Scripts, scene prompts, captions, titles, tags and tool coaching.', meta: 'Server-side Gemini', icon: MessageSquareText },
  { route: 'delivery', title: 'Install & Android Build', detail: 'PWA status, Capacitor APK/AAB commands and honest feature report.', meta: 'Cross-platform guide', icon: Wand2 },
];

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  projects,
  activeProjectId,
  uiMode,
  perfMode,
  serverStatus,
  onNavigate,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onChangeUIMode,
  onChangePerfMode,
}) => {
  const [newName, setNewName] = useState('');
  const [newFolder, setNewFolder] = useState('Commercial Cuts');
  const [newAspect, setNewAspect] = useState('16:9');
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim() || `Untitled Cut ${projects.length + 1}`;
    onCreateProject(clean, newFolder.trim() || 'General', newAspect);
    setNewName('');
    setShowCreate(false);
    onNavigate('editor');
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      {/* Hero Banner — Single focal anchor */}
      <section className="relative overflow-hidden rounded-2xl border border-[#26262F] bg-[#0F0F13]">
        <div className="absolute inset-0">
          <img
            src={NOIRX_ASSETS.cinema}
            alt="NOIRX Cinema Studio"
            className="h-full w-full object-cover opacity-50"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/85 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37]">
              NOIRX Studio · Offline-first creative suite
            </p>
            <h1
              className="mt-2 text-3xl font-semibold tracking-tight text-[#F4F3EF] sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Craft cinema-grade video, stills, and sound from one workspace.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C8CED6]">
              Import local footage, stack multitrack edits, grade with 104 distinct filters, add procedural effects and captions, and export directly from your device.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#F0D278] whitespace-nowrap shrink-0"
              >
                Open Video Editor
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C8CED6]/25 bg-[#0F0F13]/80 px-5 py-2.5 text-sm font-medium text-[#F4F3EF] transition-colors hover:border-[#D4AF37]/50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                New Project
              </button>
            </div>
          </div>

          {/* Compact Workspace Mode Controls */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#26262F] bg-[#070709]/85 p-4 backdrop-blur-sm sm:min-w-[260px]">
            <div>
              <p className="mb-2 text-xs text-[#A4A8B2]">Interface mode</p>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#16161C] p-1">
                {(['beginner', 'pro'] as ExperienceMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeUIMode(m)}
                    className={`min-h-[34px] rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      uiMode === m ? 'bg-[#D4AF37] text-[#070709]' : 'text-[#C8CED6] hover:text-white'
                    }`}
                  >
                    {m === 'beginner' ? 'Beginner' : 'Professional'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs text-[#A4A8B2]">Preview performance</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#16161C] p-1">
                {(['lite', 'standard', 'pro'] as PerformanceMode[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChangePerfMode(p)}
                    className={`min-h-[34px] rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                      perfMode === p ? 'bg-[#26262F] text-[#F0D278]' : 'text-[#A4A8B2] hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#868D98]">
              AI proxy: {serverStatus?.geminiConfigured ? 'Connected' : 'Key not set'} · Seedance 2.5: {serverStatus?.seedanceConfigured ? 'Ready' : 'Awaiting API'}
            </p>
          </div>
        </div>
      </section>

      {/* Inline New Project Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-[#D4AF37]/30 bg-[#0F0F13] p-5 sm:grid-cols-4 sm:items-end"
        >
          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-xs text-[#A4A8B2]">Project name</span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Luxury Car Launch Reel"
              className="w-full min-h-[42px] rounded-lg border border-[#26262F] bg-[#070709] px-3 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-[#A4A8B2]">Folder</span>
            <input
              type="text"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#26262F] bg-[#070709] px-3 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </label>
          <div className="flex gap-2">
            <select
              value={newAspect}
              onChange={(e) => setNewAspect(e.target.value)}
              className="min-h-[42px] flex-1 rounded-lg border border-[#26262F] bg-[#070709] px-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            >
              <option value="16:9">16:9</option>
              <option value="9:16">9:16</option>
              <option value="1:1">1:1</option>
              <option value="4:5">4:5</option>
              <option value="21:9">21:9</option>
            </select>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-[#D4AF37] px-4 text-sm font-semibold text-[#070709] hover:bg-[#F0D278] whitespace-nowrap shrink-0"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {/* Quiet Spec Row */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#26262F] py-5 sm:grid-cols-4">
        <div>
          <p className="font-mono text-2xl font-semibold text-[#F4F3EF] tabular-nums">104</p>
          <p className="mt-0.5 text-xs text-[#A4A8B2]">Color filters (52 free / 52 pro)</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-[#F4F3EF] tabular-nums">104</p>
          <p className="mt-0.5 text-xs text-[#A4A8B2]">Video effects & transitions</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-[#F4F3EF] tabular-nums">108</p>
          <p className="mt-0.5 text-xs text-[#A4A8B2]">Caption & subtitle languages</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-[#D4AF37] tabular-nums">1,040</p>
          <p className="mt-0.5 text-xs text-[#A4A8B2]">Tracked features in registry</p>
        </div>
      </div>

      {/* Saved Local Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F4F3EF]">Saved Projects</h2>
          <span className="text-xs text-[#868D98]">Stored locally on this device · Autosave on</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const isActive = p.id === activeProjectId;
            return (
              <div
                key={p.id}
                className={`group flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isActive
                    ? 'border-[#D4AF37]/50 bg-[#121216]'
                    : 'border-[#26262F] bg-[#0F0F13] hover:border-[#3A3A48]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(p.id);
                        onNavigate('editor');
                      }}
                      className="text-left"
                    >
                      <h3 className="text-sm font-semibold text-[#F4F3EF] group-hover:text-[#F0D278]">
                        {p.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#868D98]">
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span>{p.folder}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.aspectId}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{p.clips.length} clips</span>
                      </p>
                    </button>
                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(p.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#707580] hover:bg-[#1B1B22] hover:text-red-400"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-[#868D98]">
                  <span className="tabular-nums">Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(p.id);
                      onNavigate('editor');
                    }}
                    className="font-medium text-[#D4AF37] hover:text-[#F0D278]"
                  >
                    Open
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Studio Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F4F3EF]">Creative Studios</h2>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-xs font-medium text-[#D4AF37] hover:text-[#F0D278]"
          >
            View full 1,040 feature registry
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STUDIO_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="flex flex-col items-start rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 text-left transition-colors hover:border-[#D4AF37]/45 hover:bg-[#14141A]"
              >
                <Icon className="h-5 w-5 text-[#D4AF37]" />
                <h3 className="mt-3 text-sm font-semibold text-[#F4F3EF]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A4A8B2]">{item.detail}</p>
                <p className="mt-3 text-xs text-[#868D98]">{item.meta}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
