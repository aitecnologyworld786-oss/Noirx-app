export type StudioRoute =
  | 'dashboard'
  | 'editor'
  | 'seedance'
  | 'photo'
  | 'animation'
  | 'body'
  | 'car'
  | 'audio'
  | 'captions'
  | 'watermark'
  | 'thumbnails'
  | 'assistant'
  | 'account'
  | 'licensing'
  | 'admin'
  | 'delivery';

export type ExperienceMode = 'beginner' | 'pro';
export type PerformanceMode = 'lite' | 'standard' | 'pro';

export type TrackType = 'video' | 'overlay' | 'text' | 'effect' | 'audio';

export type BlendMode =
  | 'source-over'
  | 'screen'
  | 'multiply'
  | 'overlay'
  | 'lighten'
  | 'darken'
  | 'difference';

export type MaskShape = 'none' | 'circle' | 'rounded' | 'vignette' | 'split-h' | 'split-v';

export interface KeyframePoint {
  time: number; // relative seconds within clip
  x: number; // -100 to 100 (% offset)
  y: number;
  scale: number; // 0.2 to 3
  rotation: number; // -180 to 180 deg
  opacity: number; // 0 to 1
  blur: number; // 0 to 20 px
  volume: number; // 0 to 3 (0-300%)
}

export interface BezierCurve {
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
}

export interface ColorGrade {
  exposure: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  temperature: number; // -100 to 100
  tint: number; // -100 to 100
  highlights: number; // -100 to 100
  shadows: number; // -100 to 100
  clarity: number; // 0 to 100
  grain: number; // 0 to 100
  vignette: number; // 0 to 100
}

export interface TimelineClip {
  id: string;
  track: TrackType;
  name: string;
  mediaType: 'image' | 'video' | 'audio' | 'text' | 'effect';
  src?: string; // URL string or data/blob URL
  text?: string;
  textColor?: string;
  fontFamily?: string;
  fontSize?: number;
  startTime: number; // seconds on timeline
  duration: number; // seconds on timeline
  trimStart: number; // seconds offset into source
  speed: number; // 0.25 to 4
  reversed: boolean;
  frozen: boolean;
  volume: number; // 0 to 3 (0%-300%)
  opacity: number; // 0 to 1
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  blendMode: BlendMode;
  mask: MaskShape;
  chromaKey: boolean;
  chromaTolerance: number; // 0 to 100
  motionBlur: boolean;
  cameraMove: 'none' | 'push-in' | 'pull-out' | 'pan-left' | 'pan-right' | 'handheld';
  filterId: string;
  filterIntensity: number; // 0 to 100
  effectId: string;
  effectIntensity: number; // 0 to 100
  transitionInId: string;
  transitionDuration: number;
  speedCurve: BezierCurve;
  keyframes: KeyframePoint[];
  grade: ColorGrade;
}

export interface WatermarkLayer {
  id: string;
  type: 'noirx' | 'user' | 'provider';
  label: string;
  enabled: boolean;
  locked: boolean; // true for provider-required watermark
  text?: string;
  imageUrl?: string;
  x: number; // 0-100 %
  y: number; // 0-100 %
  width: number; // px relative to 1280 width
  height: number;
  aspectLock: boolean;
  rotation: number;
  opacity: number; // 0-1
  shadow: boolean;
  glow: boolean;
  animation: 'none' | 'pulse' | 'float' | 'shimmer';
}

export interface SubtitleCue {
  id: string;
  start: number; // seconds
  end: number; // seconds
  text: string;
  speaker?: string;
  language?: string;
}

export interface AspectPreset {
  id: string;
  label: string;
  ratio: string;
  width: number;
  height: number;
  platform: string;
}

export interface ExportRecord {
  id: string;
  projectName: string;
  format: string;
  resolution: string;
  fps: number;
  bitrateMbps: number;
  sizeBytes: number;
  durationSec: number;
  createdAt: string;
}

export interface StudioProject {
  id: string;
  name: string;
  folder: string;
  updatedAt: string;
  aspectId: string;
  customWidth: number;
  customHeight: number;
  clips: TimelineClip[];
  subtitles: SubtitleCue[];
  watermarks: WatermarkLayer[];
  notes?: string;
}

export interface FilterPreset {
  id: string;
  name: string;
  category: string;
  tier: 'free' | 'pro';
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  hueRotate: number;
  grayscale: number;
  blur: number;
  invert: number;
  tintColor: string;
  tintAlpha: number;
  vignette: number;
}

export interface EffectPreset {
  id: string;
  name: string;
  category: string;
  tier: 'free' | 'pro';
  kind:
    | 'glow'
    | 'neon'
    | 'rgb'
    | 'glitch'
    | 'vhs'
    | 'grain'
    | 'sparks'
    | 'smoke'
    | 'fire'
    | 'lightning'
    | 'particles'
    | 'flare'
    | 'leak'
    | 'scanlines'
    | 'rain'
    | 'snow'
    | 'bokeh'
    | 'rays'
    | 'shake'
    | 'shockwave'
    | 'halftone'
    | 'vignette'
    | 'reflection'
    | 'shadow'
    | 'blur';
  accent: string;
  secondary: string;
  defaultIntensity: number;
}

export interface TransitionPreset {
  id: string;
  name: string;
  category: string;
  tier: 'free' | 'pro';
  kind:
    | 'fade'
    | 'dissolve'
    | 'zoom-in'
    | 'zoom-out'
    | 'spin'
    | 'whip-pan'
    | 'swipe'
    | 'slide'
    | 'blur'
    | 'glitch'
    | 'flash'
    | 'light-leak'
    | 'push'
    | 'flip-3d'
    | 'iris'
    | 'wipe';
  direction: 'left' | 'right' | 'up' | 'down' | 'center';
  easing: 'linear' | 'ease-in-out' | 'cubic-out' | 'back-out';
  defaultDuration: number;
}

export interface GenericPreset {
  id: string;
  name: string;
  category: string;
  tier: 'free' | 'pro';
  params: Record<string, string | number | boolean>;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  plan: 'free' | 'pro_pending';
  createdAt: string;
}

export interface FeatureRegistryItem {
  id: string;
  module: string;
  name: string;
  status: 'Implemented and tested' | 'Beta' | 'Planned' | 'Requires API' | 'Unavailable';
  notes: string;
}

export interface ServerStatus {
  ok: boolean;
  geminiConfigured: boolean;
  seedanceConfigured: boolean;
  seedanceStatus: string;
  paymentsEnabled: boolean;
  payoutProvider: string;
  cloudSync: string;
  serverTime: string;
}
