import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  Lock,
  Plus,
  RotateCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ANIMATION_PRESETS,
  BODY_EFFECT_PRESETS,
  CAR_EFFECT_PRESETS,
  FILTER_PRESETS,
} from '../data/presets';
import { NOIRX_ASSETS } from '../data/sampleMedia';
import type { ServerStatus } from '../types/studio';

// =========================================================================
// 1. SEEDANCE 2.5 AI VIDEO GENERATOR (STRICTLY HONEST)
// =========================================================================
interface SceneItem {
  id: string;
  prompt: string;
  camera: string;
  style: string;
  durationSec: number;
}

export const SeedanceStudio: React.FC<{
  serverStatus: ServerStatus | null;
  onSendToEditor: (name: string, src: string) => void;
}> = ({ serverStatus }) => {
  const [mode, setMode] = useState<'text' | 'image' | 'script' | 'storyboard'>('text');
  const [prompt, setPrompt] = useState('');
  const [negative, setNegative] = useState('blurry, watermark, distorted hands, flicker');
  const [camera, setCamera] = useState('Slow Dolly In');
  const [style, setStyle] = useState('Anamorphic Noir');
  const [characterRef, setCharacterRef] = useState('');
  const [scenes, setScenes] = useState<SceneItem[]>([
    { id: 'sc-1', prompt: 'Wide establishing shot of obsidian skyline at dusk with gold traffic trails', camera: 'Aerial Drift', style: 'Cinema 35mm', durationSec: 5 },
    { id: 'sc-2', prompt: 'Low-angle matte black coupe rolling across wet asphalt under amber lamps', camera: 'Tracking Shot', style: 'Moody Automotive', durationSec: 5 },
  ]);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const connected = Boolean(serverStatus?.seedanceConfigured);

  const addScene = () => {
    if (!prompt.trim()) return;
    setScenes((prev) => [
      ...prev,
      { id: `sc-${Date.now()}`, prompt: prompt.trim(), camera, style, durationSec: 5 },
    ]);
    setPrompt('');
  };

  const moveScene = (idx: number, dir: -1 | 1) => {
    const next = [...scenes];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setScenes(next);
  };

  const requestGenerate = async () => {
    setApiNotice(null);
    try {
      const res = await fetch('/api/seedance/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, scenes, negative, characterRef }),
      });
      const data = (await res.json()) as { error?: string; detail?: string };
      setApiNotice(data.detail || data.error || 'Awaiting authorised API access');
    } catch {
      setApiNotice('Awaiting authorised API access — cannot reach backend.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#26262F] pb-5">
        <div>
          <p className="text-xs font-medium text-[#D4AF37]">Dedicated AI Video Studio</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Seedance 2.5 Video Generator
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#A4A8B2]">
            Plan text-to-video, image-to-video, script-to-video, and multi-scene storyboards. Generation uses the official authorised Seedance 2.5 API only — no other model is substituted.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#1B1406] px-3.5 py-2 text-xs font-medium text-amber-200">
          <Lock className="h-4 w-4 shrink-0" />
          <span>{connected ? 'Connected' : 'Awaiting authorised API access'}</span>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#0F0F13] p-1.5 border border-[#26262F] w-fit">
        {([
          ['text', 'Text to Video'],
          ['image', 'Image to Video'],
          ['script', 'Script to Video'],
          ['storyboard', 'Storyboard'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`min-h-[36px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === id ? 'bg-[#D4AF37] text-[#070709]' : 'text-[#C8CED6] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Scene Queue & Storyboard */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
            <label className="block text-xs text-[#A4A8B2]">
              Scene prompt ({mode})
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe lighting, subject, lens, motion, and atmosphere..."
                className="mt-1.5 w-full rounded-lg border border-[#26262F] bg-[#070709] p-3 text-sm text-white outline-none focus:border-[#D4AF37]"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-[#A4A8B2]">
                Camera movement
                <select value={camera} onChange={(e) => setCamera(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
                  <option>Slow Dolly In</option>
                  <option>Slow Pull Out</option>
                  <option>Aerial Drift</option>
                  <option>Tracking Shot</option>
                  <option>Orbital Arc</option>
                  <option>Static Locked Frame</option>
                </select>
              </label>
              <label className="text-xs text-[#A4A8B2]">
                Visual style
                <select value={style} onChange={(e) => setStyle(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
                  <option>Anamorphic Noir</option>
                  <option>Cinema 35mm</option>
                  <option>Moody Automotive</option>
                  <option>Luxury Commercial</option>
                  <option>Documentary Natural</option>
                </select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-[#A4A8B2]">
                Negative prompt
                <input type="text" value={negative} onChange={(e) => setNegative(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
              </label>
              <label className="text-xs text-[#A4A8B2]">
                Character consistency ref (optional)
                <input type="text" value={characterRef} onChange={(e) => setCharacterRef(e.target.value)} placeholder="Character ID or description" className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addScene}
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#16161C] px-4 text-xs font-medium text-[#F0D278] hover:bg-[#D4AF37]/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add Scene to Queue
              </button>
              <button
                type="button"
                onClick={() => void requestGenerate()}
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#26262F] px-4 text-xs font-medium text-[#C8CED6] hover:bg-[#32323E]"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                Check API & Request Render
              </button>
            </div>
            {apiNotice && (
              <div className="rounded-lg border border-amber-500/35 bg-[#1B1406] p-3 text-xs leading-relaxed text-amber-200">
                {apiNotice}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F4F3EF]">Storyboard Queue ({scenes.length} scenes)</h2>
              <span className="font-mono text-xs text-[#868D98] tabular-nums">
                {scenes.reduce((s, c) => s + c.durationSec, 0)}s total draft
              </span>
            </div>
            {scenes.map((sc, idx) => (
              <div key={sc.id} className="flex items-start justify-between gap-3 rounded-lg border border-[#26262F] bg-[#070709] p-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#D4AF37]">Scene {idx + 1} · {sc.camera} · {sc.durationSec}s</p>
                  <p className="mt-1 text-xs text-[#C8CED6]">{sc.prompt}</p>
                  <p className="mt-1 text-[11px] text-[#707580]">Style: {sc.style} · Status: Awaiting authorised API access</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => moveScene(idx, -1)} className="p-1.5 text-[#868D98] hover:text-white" aria-label="Move scene up"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveScene(idx, 1)} className="p-1.5 text-[#868D98] hover:text-white" aria-label="Move scene down"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setScenes((p) => p.filter((x) => x.id !== sc.id))} className="p-1.5 text-[#868D98] hover:text-red-400" aria-label="Delete scene"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Honest Requirements Panel */}
        <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4 h-fit">
          <h2 className="text-sm font-semibold text-[#F0D278]">Authorised Seedance 2.5 Integration</h2>
          <p className="text-xs leading-relaxed text-[#C8CED6]">
            NOIRX enforces strict model honesty: Seedance 2.5 generation remains locked until official API credentials are configured on the server:
          </p>
          <div className="space-y-2 rounded-lg border border-[#26262F] bg-[#070709] p-3 font-mono text-[11px] text-[#A4A8B2]">
            <div>SEEDANCE_API_KEY=&lt;your authorised key&gt;</div>
            <div>SEEDANCE_API_URL=&lt;official vendor endpoint&gt;</div>
          </div>
          <p className="text-xs text-[#868D98]">
            You can continue drafting scenes, camera directions, and storyboards offline today, and export this script to the NOIRX Video Editor or AI Assistant.
          </p>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. AI IMAGE GENERATOR & PHOTO STUDIO
// =========================================================================
export const PhotoStudio: React.FC<{
  onSendToEditor: (name: string, src: string) => void;
}> = ({ onSendToEditor }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [imgSrc, setImgSrc] = useState<string>(NOIRX_ASSETS.portrait);
  const [exposure, setExposure] = useState(0);
  const [contrast, setContrast] = useState(12);
  const [saturation, setSaturation] = useState(-8);
  const [temperature, setTemperature] = useState(8);
  const [clarity, setClarity] = useState(15);
  const [vignette, setVignette] = useState(28);
  const [curveMid, setCurveMid] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [filterId, setFilterId] = useState('flt-53');
  const [overlayText, setOverlayText] = useState('');

  // Gemini image generation state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiAspect, setAiAspect] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('3:4');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const preset = FILTER_PRESETS.find((f) => f.id === filterId) || FILTER_PRESETS[0];
      const curveBoost = (curveMid - 50) / 100;
      const br = preset.brightness * (1 + exposure / 100 + curveBoost * 0.45);
      const co = preset.contrast * (1 + contrast / 100 + clarity / 260);
      const sat = Math.max(0, preset.saturate * (1 + saturation / 100));
      const sep = Math.min(1, preset.sepia + Math.max(0, temperature) / 220);
      const hue = preset.hueRotate + (temperature < 0 ? temperature * 0.35 : 0);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.filter = `brightness(${br}) contrast(${co}) saturate(${sat}) sepia(${sep}) hue-rotate(${hue}deg) grayscale(${preset.grayscale})`;
      ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
      ctx.filter = 'none';
      ctx.restore();

      if (vignette > 0) {
        const g = ctx.createRadialGradient(
          canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.3,
          canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.72
        );
        g.addColorStop(0, 'transparent');
        g.addColorStop(1, `rgba(0,0,0,${vignette / 100})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      if (overlayText.trim()) {
        ctx.font = `700 ${Math.round(canvas.height * 0.055)}px "Cinzel", serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#F0D278';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 16;
        ctx.fillText(overlayText, canvas.width / 2, canvas.height * 0.88);
      }
    };
    img.src = imgSrc;
  }, [imgSrc, exposure, contrast, saturation, temperature, clarity, vignette, curveMid, rotation, filterId, overlayText]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgSrc(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleDownload = (type: 'image/png' | 'image/jpeg') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL(type, 0.94);
    a.download = `noirx-photo.${type === 'image/png' ? 'png' : 'jpg'}`;
    a.click();
  };

  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim(), aspectRatio: aiAspect }),
      });
      const data = (await res.json()) as { imageBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.imageBase64) {
        setAiError(data.error || 'Image generation failed. Verify API billing/quota in Settings > Secrets.');
      } else {
        setImgSrc(`data:${data.mimeType || 'image/png'};base64,${data.imageBase64}`);
      }
    } catch {
      setAiError('Could not reach AI image endpoint.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26262F] pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Photo Studio & AI Image Generator
          </h1>
          <p className="mt-1 text-xs text-[#A4A8B2]">
            Grade portraits and scenes locally with live tone curves, or prompt Gemini to generate new imagery.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#26262F] bg-[#16161C] px-3 text-xs text-white hover:border-[#D4AF37]/50">
            <Upload className="h-3.5 w-3.5 text-[#D4AF37]" /> Upload
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <button type="button" onClick={() => handleDownload('image/png')} className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 text-xs font-semibold text-[#070709] hover:bg-[#F0D278]">
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
          <button type="button" onClick={() => handleDownload('image/jpeg')} className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#26262F] bg-[#0F0F13] px-3 text-xs text-[#C8CED6] hover:text-white">
            JPG
          </button>
          <button type="button" onClick={() => canvasRef.current && onSendToEditor('Graded Photo', canvasRef.current.toDataURL('image/png'))} className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 px-3 text-xs text-[#F0D278] hover:bg-[#D4AF37]/10">
            <Send className="h-3.5 w-3.5" /> Send to Editor
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-[#26262F] bg-black p-3">
            <canvas ref={canvasRef} className="max-h-[60vh] max-w-full rounded object-contain" />
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-[#868D98]">
            <span>Sample stills:</span>
            <button type="button" onClick={() => setImgSrc(NOIRX_ASSETS.portrait)} className="hover:text-[#F0D278]">Portrait</button>
            <button type="button" onClick={() => setImgSrc(NOIRX_ASSETS.car)} className="hover:text-[#F0D278]">Hypercar</button>
            <button type="button" onClick={() => setImgSrc(NOIRX_ASSETS.city)} className="hover:text-[#F0D278]">Skyline</button>
            <button type="button" onClick={() => setImgSrc(NOIRX_ASSETS.cinema)} className="hover:text-[#F0D278]">Cinema</button>
          </div>

          {/* Gemini AI Prompt Box */}
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F0D278]">AI Image Prompt (Gemini)</h2>
              <select value={aiAspect} onChange={(e) => setAiAspect(e.target.value as typeof aiAspect)} className="rounded border border-[#26262F] bg-[#070709] px-2 py-1 text-xs text-white">
                <option value="1:1">1:1</option>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="4:3">4:3</option>
                <option value="3:4">3:4</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Luxury obsidian chronograph watch floating on dark marble..."
                className="flex-1 min-h-[40px] rounded-lg border border-[#26262F] bg-[#070709] px-3 text-xs text-white outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleGenerateAI()}
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#070709] disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {aiLoading ? 'Generating...' : 'Generate'}
              </button>
            </div>
            {aiError && <p className="text-xs text-amber-300">{aiError}</p>}
          </div>
        </div>

        {/* Grading Panel */}
        <aside className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
          <label className="block text-xs text-[#A4A8B2]">
            Preset filter
            <select value={filterId} onChange={(e) => setFilterId(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
              {FILTER_PRESETS.map((f) => (
                <option key={f.id} value={f.id}>{f.name} ({f.category})</option>
              ))}
            </select>
          </label>

          {([
            ['Exposure', exposure, setExposure, -50, 50],
            ['Contrast', contrast, setContrast, -50, 50],
            ['Saturation', saturation, setSaturation, -100, 100],
            ['Temperature', temperature, setTemperature, -100, 100],
            ['Clarity', clarity, setClarity, 0, 100],
            ['Vignette', vignette, setVignette, 0, 100],
          ] as const).map(([label, val, setter, min, max]) => (
            <label key={label} className="block text-xs text-[#A4A8B2]">
              <div className="flex justify-between"><span>{label}</span><span className="font-mono tabular-nums">{val}</span></div>
              <input type="range" min={min} max={max} value={val} onChange={(e) => setter(Number(e.target.value))} className="noirx-slider mt-1" />
            </label>
          ))}

          {/* Interactive Tone Curve */}
          <div className="space-y-1.5 border-t border-[#26262F] pt-3">
            <div className="flex justify-between text-xs text-[#A4A8B2]">
              <span>Tone curve midtones</span>
              <span className="font-mono tabular-nums">{curveMid}%</span>
            </div>
            <svg viewBox="0 0 120 72" className="w-full rounded-lg border border-[#26262F] bg-[#070709] p-1">
              <line x1="6" y1="66" x2="114" y2="6" stroke="#26262F" strokeDasharray="3 3" />
              <path d={`M 6 66 Q 60 ${66 - (curveMid / 100) * 60}, 114 6`} fill="none" stroke="#D4AF37" strokeWidth="2.5" />
            </svg>
            <input type="range" min={10} max={90} value={curveMid} onChange={(e) => setCurveMid(Number(e.target.value))} className="noirx-slider" />
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#26262F] bg-[#070709] text-xs text-[#C8CED6] hover:text-white">
              <RotateCw className="h-3.5 w-3.5" /> Rotate 90°
            </button>
          </div>

          <label className="block text-xs text-[#A4A8B2]">
            Overlay text
            <input type="text" value={overlayText} onChange={(e) => setOverlayText(e.target.value)} placeholder="Optional title stamp" className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          </label>
        </aside>
      </div>
    </div>
  );
};

// =========================================================================
// 3. ANIMATION STUDIO (104 PRESETS)
// =========================================================================
export const AnimationStudio: React.FC = () => {
  const [selectedId, setSelectedId] = useState(ANIMATION_PRESETS[0].id);
  const [text, setText] = useState('NOIRX');
  const [search, setSearch] = useState('');
  const [playTick, setPlayTick] = useState(0);

  const selected = useMemo(
    () => ANIMATION_PRESETS.find((p) => p.id === selectedId) || ANIMATION_PRESETS[0],
    [selectedId]
  );

  const list = ANIMATION_PRESETS.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  const mode = String(selected.params.mode);
  const animStyle: React.CSSProperties = {
    animationName: mode.includes('zoom')
      ? 'noirx-emblem-reveal'
      : mode.includes('fade') || mode.includes('slide')
        ? 'noirx-fade-up'
        : 'noirx-smoke-drift',
    animationDuration: `${selected.params.duration}s`,
    animationTimingFunction: String(selected.params.easing),
    animationIterationCount: selected.category === 'Loop' ? 'infinite' : 1,
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Animation Studio
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">104 distinct entrance, exit, loop, text, logo, photo, and particle animation presets.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="flex h-[340px] flex-col items-center justify-center overflow-hidden rounded-xl border border-[#26262F] bg-[#070709]">
            <div
              key={`${selectedId}-${playTick}`}
              style={animStyle}
              className="noirx-gold-text text-5xl font-semibold tracking-[0.22em]"
            >
              {text || 'NOIRX'}
            </div>
            <p className="mt-4 text-xs text-[#868D98]">{selected.name} · {selected.params.duration}s</p>
          </div>
          <div className="flex gap-2">
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} className="flex-1 min-h-[40px] rounded-lg border border-[#26262F] bg-[#0F0F13] px-3 text-sm text-white" />
            <button type="button" onClick={() => setPlayTick((t) => t + 1)} className="min-h-[40px] rounded-lg bg-[#D4AF37] px-5 text-xs font-semibold text-[#070709]">Replay</button>
          </div>
        </div>

        <aside className="flex max-h-[520px] flex-col rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 104 animations..." className="mb-3 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {list.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedId(p.id);
                  setPlayTick((t) => t + 1);
                }}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  selectedId === p.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6] hover:border-[#3F3F4E]'
                }`}
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-[10px] text-[#868D98]">{p.category} · {p.tier === 'pro' ? 'Pro' : 'Free'}</div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

// =========================================================================
// 4. BODY EFFECTS STUDIO (104 PRESETS + REAL CANVAS EDGE GLOW)
// =========================================================================
export const BodyEffectsStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedId, setSelectedId] = useState(BODY_EFFECT_PRESETS[0].id);
  const [search, setSearch] = useState('');
  const [intensity, setIntensity] = useState(72);

  const selected = BODY_EFFECT_PRESETS.find((p) => p.id === selectedId) || BODY_EFFECT_PRESETS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = 720;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const bgDim = Number(selected.params.bgDim || 0.25) * (intensity / 100);
      ctx.fillStyle = `rgba(7,7,9,${bgDim})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Real luminance contour edge highlight pass
      const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const out = ctx.createImageData(canvas.width, canvas.height);
      const d = src.data;
      const o = out.data;
      const glow = String(selected.params.glowColor || '#D4AF37');
      const gr = parseInt(glow.slice(1, 3), 16);
      const gg = parseInt(glow.slice(3, 5), 16);
      const gb = parseInt(glow.slice(5, 7), 16);
      const thresh = Number(selected.params.edgeThreshold || 28);

      for (let y = 1; y < canvas.height - 1; y += 2) {
        for (let x = 1; x < canvas.width - 1; x += 2) {
          const idx = (y * canvas.width + x) * 4;
          const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
          const lumR = 0.299 * d[idx + 4] + 0.587 * d[idx + 5] + 0.114 * d[idx + 6];
          const lumD = 0.299 * d[idx + canvas.width * 4] + 0.587 * d[idx + canvas.width * 4 + 1] + 0.114 * d[idx + canvas.width * 4 + 2];
          const diff = Math.abs(lum - lumR) + Math.abs(lum - lumD);
          if (diff > thresh) {
            o[idx] = gr;
            o[idx + 1] = gg;
            o[idx + 2] = gb;
            o[idx + 3] = Math.min(255, Math.round(diff * 3.5 * (intensity / 100)));
          }
        }
      }
      const edgeCanvas = document.createElement('canvas');
      edgeCanvas.width = canvas.width;
      edgeCanvas.height = canvas.height;
      edgeCanvas.getContext('2d')?.putImageData(out, 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(edgeCanvas, 0, 0);
      ctx.filter = 'blur(4px)';
      ctx.drawImage(edgeCanvas, 0, 0);
      ctx.restore();
    };
    img.src = NOIRX_ASSETS.portrait;
  }, [selected, intensity]);

  const list = BODY_EFFECT_PRESETS.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Body Effects Studio
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          104 contour glow, aura, rim-light, and shadow presets using live canvas edge detection. Full skeleton/pose tracking requires native ML SDK integration.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col items-center rounded-xl border border-[#26262F] bg-black p-4">
          <canvas ref={canvasRef} className="max-h-[60vh] max-w-full rounded object-contain" />
          <label className="mt-4 w-full max-w-sm text-xs text-[#A4A8B2]">
            Edge intensity ({intensity}%)
            <input type="range" min={10} max={100} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="noirx-slider mt-1" />
          </label>
        </div>

        <aside className="flex max-h-[560px] flex-col rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 104 body effects..." className="mb-3 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {list.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                  selectedId === p.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6]'
                }`}
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-[10px] text-[#868D98]">{p.category} · {p.tier === 'pro' ? 'Pro' : 'Free'}</div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

// =========================================================================
// 5. CAR EFFECTS STUDIO (104 AUTOMOTIVE PRESETS)
// =========================================================================
export const CarEffectsStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedId, setSelectedId] = useState(CAR_EFFECT_PRESETS[1].id);
  const [search, setSearch] = useState('');
  const [underglow, setUnderglow] = useState(70);
  const [flare, setFlare] = useState(65);
  const [smoke, setSmoke] = useState(40);

  const selected = CAR_EFFECT_PRESETS.find((p) => p.id === selectedId) || CAR_EFFECT_PRESETS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const hue = Number(selected.params.hue || 0);
      const tint = String(selected.params.tint || '#D4AF37');
      const metallic = Number(selected.params.metallic || 0.35);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.filter = `contrast(${1.08 + metallic * 0.28}) saturate(${1.05}) hue-rotate(${hue}deg)`;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';

      // Underglow beneath chassis
      if (underglow > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (underglow / 100) * 0.55;
        const g = ctx.createRadialGradient(640, 560, 20, 640, 560, 420);
        g.addColorStop(0, tint);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Headlight flare
      if (flare > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (flare / 100) * 0.65;
        const fg = ctx.createRadialGradient(890, 385, 4, 890, 385, 220);
        fg.addColorStop(0, '#FFFFFF');
        fg.addColorStop(0.25, '#F6DF96');
        fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Tire smoke mist
      if (smoke > 0) {
        ctx.save();
        ctx.globalAlpha = (smoke / 100) * 0.42;
        const sg = ctx.createRadialGradient(340, 540, 20, 340, 540, 320);
        sg.addColorStop(0, '#CBD5E1');
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    };
    img.src = NOIRX_ASSETS.car;
  }, [selected, underglow, flare, smoke]);

  const list = CAR_EFFECT_PRESETS.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Car Effects Studio
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          104 automotive presets for paint hue shifts, chrome sheen, neon underglow, headlight flares, and low mist.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#26262F] bg-black p-2">
            <canvas ref={canvasRef} className="w-full rounded object-contain" />
          </div>
          <div className="grid gap-4 rounded-xl border border-[#26262F] bg-[#0F0F13] p-4 sm:grid-cols-3">
            <label className="text-xs text-[#A4A8B2]">
              Underglow ({underglow}%)
              <input type="range" min={0} max={100} value={underglow} onChange={(e) => setUnderglow(Number(e.target.value))} className="noirx-slider mt-1" />
            </label>
            <label className="text-xs text-[#A4A8B2]">
              Headlight flare ({flare}%)
              <input type="range" min={0} max={100} value={flare} onChange={(e) => setFlare(Number(e.target.value))} className="noirx-slider mt-1" />
            </label>
            <label className="text-xs text-[#A4A8B2]">
              Tire smoke ({smoke}%)
              <input type="range" min={0} max={100} value={smoke} onChange={(e) => setSmoke(Number(e.target.value))} className="noirx-slider mt-1" />
            </label>
          </div>
        </div>

        <aside className="flex max-h-[540px] flex-col rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 104 car effects..." className="mb-3 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {list.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                  selectedId === p.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6]'
                }`}
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-[10px] text-[#868D98]">{p.category} · {p.tier === 'pro' ? 'Pro' : 'Free'}</div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
