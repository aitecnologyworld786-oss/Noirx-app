import { NOIRX_ASSETS } from '../data/sampleMedia';
import type {
  ColorGrade,
  ExperienceMode,
  ExportRecord,
  PerformanceMode,
  StudioProject,
  TimelineClip,
  WatermarkLayer,
} from '../types/studio';

const KEYS = {
  skipIntro: 'noirx_skip_intro',
  uiMode: 'noirx_ui_mode',
  perfMode: 'noirx_perf_mode',
  projects: 'noirx_projects_v1',
  exports: 'noirx_exports_v1',
  activeProjectId: 'noirx_active_project_v1',
};

export const DEFAULT_GRADE: ColorGrade = {
  exposure: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  clarity: 0,
  grain: 0,
  vignette: 0,
};

export function createDefaultWatermarks(): WatermarkLayer[] {
  return [
    {
      id: 'wm-noirx',
      type: 'noirx',
      label: 'NOIRX Studio Mark',
      enabled: true,
      locked: false,
      text: 'NOIRX',
      x: 92,
      y: 90,
      width: 110,
      height: 36,
      aspectLock: true,
      rotation: 0,
      opacity: 0.72,
      shadow: true,
      glow: true,
      animation: 'none',
    },
    {
      id: 'wm-user',
      type: 'user',
      label: 'Your Brand Logo',
      enabled: false,
      locked: false,
      text: 'STUDIO BY YOU',
      x: 10,
      y: 12,
      width: 130,
      height: 44,
      aspectLock: true,
      rotation: 0,
      opacity: 0.9,
      shadow: true,
      glow: false,
      animation: 'none',
    },
    {
      id: 'wm-provider',
      type: 'provider',
      label: 'Provider-Required Mark',
      enabled: false,
      locked: true,
      text: 'AI GENERATED',
      x: 10,
      y: 92,
      width: 120,
      height: 28,
      aspectLock: true,
      rotation: 0,
      opacity: 0.82,
      shadow: true,
      glow: false,
      animation: 'none',
    },
  ];
}

export function createClip(partial: Partial<TimelineClip> & Pick<TimelineClip, 'track' | 'name' | 'mediaType'>): TimelineClip {
  return {
    id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    startTime: 0,
    duration: 5,
    trimStart: 0,
    speed: 1,
    reversed: false,
    frozen: false,
    volume: 1,
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    flipH: false,
    flipV: false,
    blendMode: 'source-over',
    mask: 'none',
    chromaKey: false,
    chromaTolerance: 38,
    motionBlur: false,
    cameraMove: 'none',
    filterId: 'flt-1',
    filterIntensity: 100,
    effectId: 'fx-0',
    effectIntensity: 55,
    transitionInId: 'tr-none',
    transitionDuration: 0.6,
    speedCurve: { p1x: 0.42, p1y: 0, p2x: 0.58, p2y: 1 },
    keyframes: [],
    grade: { ...DEFAULT_GRADE },
    ...partial,
  };
}

export function createStarterProject(): StudioProject {
  return {
    id: 'proj-noirx-demo',
    name: 'Midnight Launch Film',
    folder: 'Commercial Cuts',
    updatedAt: new Date().toISOString(),
    aspectId: '16:9',
    customWidth: 1280,
    customHeight: 720,
    clips: [
      createClip({
        id: 'clip-starter-1',
        track: 'video',
        name: 'Cinema Stage Opening',
        mediaType: 'image',
        src: NOIRX_ASSETS.cinema,
        startTime: 0,
        duration: 4.5,
        filterId: 'flt-17',
        filterIntensity: 85,
        cameraMove: 'push-in',
        transitionInId: 'tr-1',
        transitionDuration: 0.8,
        effectId: 'fx-61',
        effectIntensity: 38,
      }),
      createClip({
        id: 'clip-starter-2',
        track: 'video',
        name: 'Obsidian Coupe Reveal',
        mediaType: 'image',
        src: NOIRX_ASSETS.car,
        startTime: 4.5,
        duration: 4.5,
        filterId: 'flt-75',
        filterIntensity: 90,
        cameraMove: 'pan-right',
        transitionInId: 'tr-6',
        transitionDuration: 0.6,
        effectId: 'fx-67',
        effectIntensity: 45,
      }),
      createClip({
        id: 'clip-starter-3',
        track: 'video',
        name: 'Skyline Finale',
        mediaType: 'image',
        src: NOIRX_ASSETS.city,
        startTime: 9,
        duration: 4,
        filterId: 'flt-53',
        filterIntensity: 80,
        cameraMove: 'pull-out',
        transitionInId: 'tr-1',
        transitionDuration: 0.7,
        effectId: 'fx-73',
        effectIntensity: 40,
      }),
      createClip({
        id: 'clip-starter-text',
        track: 'text',
        name: 'Opening Title',
        mediaType: 'text',
        text: 'CRAFTED IN OBSIDIAN & GOLD',
        textColor: '#F0D278',
        fontFamily: 'Cinzel',
        fontSize: 44,
        startTime: 0.6,
        duration: 3.4,
      }),
    ],
    subtitles: [
      { id: 'sub-1', start: 0.4, end: 4.2, text: 'Precision cuts meet cinema-grade color control.', speaker: 'Narrator', language: 'en-US' },
      { id: 'sub-2', start: 4.6, end: 8.8, text: 'Shape every frame with live keyframes, curves, and effects.', speaker: 'Narrator', language: 'en-US' },
      { id: 'sub-3', start: 9.1, end: 12.8, text: 'Export directly from your device — offline and ready.', speaker: 'Narrator', language: 'en-US' },
    ],
    watermarks: createDefaultWatermarks(),
    notes: 'Starter timeline loaded with built-in NOIRX photography so you can edit immediately.',
  };
}

export function loadSkipIntro(): boolean {
  try {
    return localStorage.getItem(KEYS.skipIntro) === 'true';
  } catch {
    return false;
  }
}

export function saveSkipIntro(val: boolean) {
  try {
    localStorage.setItem(KEYS.skipIntro, val ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadUIMode(): ExperienceMode {
  try {
    return localStorage.getItem(KEYS.uiMode) === 'beginner' ? 'beginner' : 'pro';
  } catch {
    return 'pro';
  }
}

export function saveUIMode(mode: ExperienceMode) {
  try {
    localStorage.setItem(KEYS.uiMode, mode);
  } catch {
    // ignore
  }
}

export function loadPerfMode(): PerformanceMode {
  try {
    const v = localStorage.getItem(KEYS.perfMode);
    if (v === 'lite' || v === 'standard' || v === 'pro') return v;
    return 'standard';
  } catch {
    return 'standard';
  }
}

export function savePerfMode(mode: PerformanceMode) {
  try {
    localStorage.setItem(KEYS.perfMode, mode);
  } catch {
    // ignore
  }
}

export function loadProjects(): StudioProject[] {
  try {
    const raw = localStorage.getItem(KEYS.projects);
    if (!raw) return [createStarterProject()];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [createStarterProject()];
    return parsed;
  } catch {
    return [createStarterProject()];
  }
}

export function saveProjects(projects: StudioProject[]) {
  try {
    // Keep blob URLs out of persisted storage gently (they remain active in memory during session)
    localStorage.setItem(KEYS.projects, JSON.stringify(projects));
  } catch {
    // quota warning handled in UI
  }
}

export function loadExportHistory(): ExportRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.exports);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExportHistory(records: ExportRecord[]) {
  try {
    localStorage.setItem(KEYS.exports, JSON.stringify(records.slice(0, 40)));
  } catch {
    // ignore
  }
}

export function estimateStorageBytes(): number {
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) total += k.length + (localStorage.getItem(k)?.length || 0);
    }
  } catch {
    return 0;
  }
  return total * 2;
}
