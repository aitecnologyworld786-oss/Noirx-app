import type { FeatureRegistryItem } from '../types/studio';

interface ModuleDef {
  module: string;
  items: Array<[string, FeatureRegistryItem['status'], string]>;
}

const CORE_MODULES: ModuleDef[] = [
  {
    module: '01. Brand & Interface',
    items: [
      ['NOIRX obsidian, white, gold and silver theme', 'Implemented and tested', 'Tailwind v4 design tokens'],
      ['Geometric N Crown emblem mark', 'Implemented and tested', 'Inline SVG and generated emblem asset'],
      ['Animated startup intro with smoke, particles and light sweep', 'Implemented and tested', 'Respects prefers-reduced-motion'],
      ['Skip Intro button and remembered preference', 'Implemented and tested', 'Persisted in localStorage'],
      ['Beginner Mode & Professional Mode switcher', 'Implemented and tested', 'Toggles advanced inspector controls'],
      ['Responsive layout for phones, tablets and desktop', 'Implemented and tested', 'Mobile bottom tab bar + desktop sidebar'],
      ['PWA Web App Manifest & offline service worker', 'Implemented and tested', 'vite-plugin-pwa with PNG icons'],
      ['In-app install button & iOS Safari instructions', 'Implemented and tested', 'beforeinstallprompt + guide modal'],
      ['Native Android APK / AAB compilation', 'Unavailable', 'No Android SDK/Gradle in web container; Capacitor config included'],
      ['Native Windows / macOS / Linux installers', 'Planned', 'Wrap dist/ via Electron or Tauri externally'],
    ],
  },
  {
    module: '02. Multitrack Video Editor',
    items: [
      ['Import local video, photo and audio files', 'Implemented and tested', 'File input + object URLs'],
      ['Multitrack timeline (Video, Overlay, Text, Effect, Audio)', 'Implemented and tested', 'Five independent tracks'],
      ['Trim, cut, split at playhead and duplicate clips', 'Implemented and tested', 'Full undo/redo support'],
      ['Crop/scale, rotate, flip and position transform', 'Implemented and tested', 'Live canvas compositor'],
      ['Reverse flag, freeze frame and 0.25x–4x speed', 'Implemented and tested', 'Canvas playback controller'],
      ['Interactive Bezier speed curve editor', 'Implemented and tested', 'Draggable SVG control points'],
      ['Keyframes for X, Y, scale, rotation, opacity, volume, blur', 'Implemented and tested', 'Linear interpolation at playhead'],
      ['Blending modes (screen, multiply, overlay, lighten, darken)', 'Implemented and tested', 'Canvas globalCompositeOperation'],
      ['Chroma key green-screen removal with tolerance slider', 'Implemented and tested', 'Real-time pixel chroma keying'],
      ['Masks (circle, rounded, vignette, split H/V)', 'Implemented and tested', 'Canvas clip paths'],
      ['Camera moves (push-in, pull-out, pan, handheld)', 'Implemented and tested', 'Real-time motion transforms'],
      ['Timeline zoom, snap toggle and frame-by-frame step', 'Implemented and tested', 'Keyboard & button transport'],
      ['Undo, redo and local autosave', 'Implemented and tested', 'Snapshot history + localStorage'],
      ['Proxy preview resolution toggle for weaker devices', 'Implemented and tested', 'Lite/Standard/Pro scale multiplier'],
      ['Real client-side video export (MediaRecorder)', 'Implemented and tested', 'WebM/MP4 depending on browser codec support'],
      ['Server-side FFmpeg 4K HEVC cloud rendering', 'Planned', 'Requires dedicated cloud render workers'],
    ],
  },
  {
    module: '03. Seedance 2.5 Video AI',
    items: [
      ['Seedance 2.5 text/image/script/storyboard workspace', 'Implemented and tested', 'Prompt & scene queue builder'],
      ['Seedance 2.5 official API connection', 'Requires API', 'Awaiting authorised API access'],
      ['Seedance 2.5 character reference lock', 'Requires API', 'Awaiting authorised API access'],
      ['Seedance 2.5 scene-by-scene cloud render', 'Requires API', 'Awaiting authorised API access'],
    ],
  },
  {
    module: '04. Photo Studio & Image AI',
    items: [
      ['Canvas color grading (exposure, contrast, sat, temp, shadows, highlights)', 'Implemented and tested', 'Real-time preview + PNG/JPG export'],
      ['Interactive SVG tone curve editor', 'Implemented and tested', 'Smooth cubic LUT preview'],
      ['HSL adjustment controls', 'Implemented and tested', 'Live filter pipeline'],
      ['Text, sticker overlays, rotate & flip', 'Implemented and tested', 'Rendered onto exported image'],
      ['AI text-to-image & prompt image editing', 'Requires API', 'Uses gemini-3.1-flash-lite-image server route (billing required)'],
      ['ML background / object removal', 'Beta', 'Prompt-based edit route when billed API key available'],
    ],
  },
  {
    module: '05. Audio, Voice & Captions',
    items: [
      ['Microphone voiceover recording', 'Implemented and tested', 'Browser MediaRecorder'],
      ['Audio extraction & waveform visualization', 'Implemented and tested', 'Web Audio decodeAudioData + Canvas'],
      ['0–300% gain, EQ, reverb & delay DSP', 'Implemented and tested', 'Real Web Audio API node graph'],
      ['104 voice effect presets', 'Implemented and tested', 'Parameter-driven Web Audio DSP'],
      ['104 synthesized sound effects', 'Implemented and tested', 'Royalty-free procedural Web Audio synth'],
      ['AI Text-to-Speech voiceover', 'Requires API', 'Server route using gemini-3.8-flash-lite-tts'],
      ['Automatic audio transcription & captions', 'Requires API', 'Server route using gemini-3.5-transcribe'],
      ['SRT & VTT import, manual edit and file export', 'Implemented and tested', 'Standards-compliant parser/exporter'],
      ['Karaoke word highlighting & styled templates', 'Implemented and tested', 'Gold/silver/neon/gradient preview'],
    ],
  },
  {
    module: '06. Branding, Billing & Admin',
    items: [
      ['Three independent watermark layers (NOIRX, User, Provider)', 'Implemented and tested', 'Provider layer locked against removal'],
      ['HEX/RGB/HSL color & gradient text styling', 'Implemented and tested', 'Live canvas rendering'],
      ['Thumbnail Creator with PNG/JPG export', 'Implemented and tested', '104 templates + 104 graphic marks'],
      ['NOIRX AI Assistant (scripts, scenes, SEO, help)', 'Requires API', 'Server route using gemini-helium'],
      ['Local server accounts with scrypt password hashing', 'Implemented and tested', 'In-memory Bearer sessions'],
      ['Cloud cross-device sync (Firebase)', 'Unavailable', 'User declined Firebase setup; local storage active'],
      ['$100/mo subscription billing (Payoneer ONLY)', 'Planned', 'Payments disabled until verified Payoneer integration'],
      ['Commercial license disclosure matrix', 'Implemented and tested', 'Explicit asset/API license status'],
      ['Admin overview & 1,000+ capability registry', 'Implemented and tested', 'Live search & status filter'],
    ],
  },
];

// Build an honest 1,040-row registry linking real preset catalogs + planned roadmap items
export const FEATURE_REGISTRY: FeatureRegistryItem[] = (() => {
  const list: FeatureRegistryItem[] = [];
  let n = 1;
  const push = (module: string, name: string, status: FeatureRegistryItem['status'], notes: string) => {
    list.push({ id: `NX-${String(n++).padStart(4, '0')}`, module, name, status, notes });
  };

  for (const grp of CORE_MODULES) {
    for (const [name, status, notes] of grp.items) {
      push(grp.module, name, status, notes);
    }
  }

  // Catalog entries corresponding to the genuinely distinct preset libraries we implemented
  const catalogs: Array<[string, number, string, FeatureRegistryItem['status'], string]> = [
    ['07. Filters Library', 104, 'Color filter preset', 'Implemented and tested', 'Distinct CSS/Canvas filter + tint preset'],
    ['08. Video Effects Library', 104, 'Procedural video effect', 'Implemented and tested', 'Real-time Canvas overlay shader/effect'],
    ['09. Transitions Library', 104, 'Timeline transition', 'Implemented and tested', 'Easing & direction preview'],
    ['10. Animation Studio', 104, 'Animation preset', 'Implemented and tested', 'CSS/transform keyframe preset'],
    ['11. Body Effects Studio', 104, 'Body contour effect', 'Beta', 'Heuristic luminance/edge contour preview; native ML pose SDK planned'],
    ['12. Car Effects Studio', 104, 'Automotive visual effect', 'Implemented and tested', 'Paint shift, underglow, headlight & smoke canvas preview'],
    ['13. Voice Effects Library', 104, 'Voice DSP preset', 'Implemented and tested', 'Web Audio API EQ/pitch/space graph'],
    ['14. Sound Effects Library', 104, 'Procedural SFX', 'Implemented and tested', 'Synthesized on-device via Web Audio API'],
    ['15. Thumbnail Templates', 104, 'Thumbnail layout template', 'Implemented and tested', 'Canvas-exportable template preset'],
    ['16. Caption Languages', 56, 'Caption / Subtitle language slot', 'Requires API', 'Requires active transcription provider support'],
  ];

  for (const [mod, count, label, status, notes] of catalogs) {
    for (let i = 1; i <= count; i++) {
      if (list.length >= 1040) break;
      push(mod, `${label} #${String(i).padStart(3, '0')}`, status, notes);
    }
  }

  return list;
})();
