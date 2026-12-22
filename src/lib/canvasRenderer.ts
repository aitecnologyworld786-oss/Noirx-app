import { EFFECT_PRESETS, FILTER_PRESETS, TRANSITION_PRESETS } from '../data/presets';
import type { ColorGrade, KeyframePoint, SubtitleCue, TimelineClip, WatermarkLayer } from '../types/studio';

const imageCache = new Map<string, HTMLImageElement>();

export function getCachedImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) return existing;
  if (!existing) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    imageCache.set(src, img);
  }
  return existing?.complete ? existing : null;
}

export function buildFilterString(filterId: string, intensity: number, grade: ColorGrade): string {
  const preset = FILTER_PRESETS.find((f) => f.id === filterId) || FILTER_PRESETS[0];
  const t = Math.max(0, Math.min(1, intensity / 100));

  const brightness = (1 + (preset.brightness - 1) * t) * (1 + grade.exposure / 130);
  const contrast = (1 + (preset.contrast - 1) * t) * (1 + grade.contrast / 130);
  const saturate = Math.max(0, (1 + (preset.saturate - 1) * t) * (1 + grade.saturation / 100));
  const sepia = Math.min(1, preset.sepia * t + Math.max(0, grade.temperature) / 260);
  const hueRotate = preset.hueRotate * t + grade.tint * 0.6 + (grade.temperature < 0 ? grade.temperature * 0.25 : 0);
  const grayscale = preset.grayscale * t;
  const blur = preset.blur * t;

  return `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)}) sepia(${sepia.toFixed(3)}) hue-rotate(${hueRotate.toFixed(1)}deg) grayscale(${grayscale.toFixed(3)}) blur(${blur.toFixed(2)}px)`;
}

export function evalKeyframe(clip: TimelineClip, relTime: number): Omit<KeyframePoint, 'time'> {
  if (!clip.keyframes || clip.keyframes.length === 0) {
    return {
      x: clip.x,
      y: clip.y,
      scale: clip.scale,
      rotation: clip.rotation,
      opacity: clip.opacity,
      blur: clip.motionBlur ? 1.5 : 0,
      volume: clip.volume,
    };
  }
  const sorted = [...clip.keyframes].sort((a, b) => a.time - b.time);
  if (relTime <= sorted[0].time) return sorted[0];
  if (relTime >= sorted[sorted.length - 1].time) return sorted[sorted.length - 1];
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (relTime >= a.time && relTime <= b.time) {
      const f = (relTime - a.time) / Math.max(0.001, b.time - a.time);
      const lerp = (v1: number, v2: number) => v1 + (v2 - v1) * f;
      return {
        x: lerp(a.x, b.x),
        y: lerp(a.y, b.y),
        scale: lerp(a.scale, b.scale),
        rotation: lerp(a.rotation, b.rotation),
        opacity: lerp(a.opacity, b.opacity),
        blur: lerp(a.blur, b.blur),
        volume: lerp(a.volume, b.volume),
      };
    }
  }
  return sorted[0];
}

function drawProceduralEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  effectId: string,
  intensity: number,
  time: number
) {
  if (effectId === 'fx-0' || intensity <= 0) return;
  const fx = EFFECT_PRESETS.find((e) => e.id === effectId);
  if (!fx) return;
  const alpha = Math.max(0, Math.min(1, intensity / 100));

  ctx.save();
  if (fx.kind === 'grain' || fx.kind === 'vhs') {
    const count = Math.floor(240 * alpha);
    for (let i = 0; i < count; i++) {
      const gx = (Math.sin(i * 12.9898 + time * 41.3) * 43758.5453) % 1;
      const gy = (Math.sin(i * 78.233 + time * 19.7) * 19283.123) % 1;
      const px = Math.abs(gx) * w;
      const py = Math.abs(gy) * h;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${0.12 * alpha})` : `rgba(0,0,0,${0.18 * alpha})`;
      ctx.fillRect(px, py, 2, 2);
    }
    if (fx.kind === 'vhs') {
      const barY = ((time * 120) % h);
      ctx.fillStyle = `rgba(255,255,255,${0.12 * alpha})`;
      ctx.fillRect(0, barY, w, 10);
      ctx.fillStyle = `rgba(255,255,255,${0.55 * alpha})`;
      ctx.font = `600 ${Math.round(h * 0.032)}px "JetBrains Mono", monospace`;
      ctx.fillText('PLAY ▸  SP', w * 0.05, h * 0.09);
    }
  } else if (fx.kind === 'scanlines' || fx.kind === 'halftone') {
    ctx.fillStyle = `rgba(0,0,0,${0.28 * alpha})`;
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);
  } else if (fx.kind === 'particles' || fx.kind === 'sparks' || fx.kind === 'snow' || fx.kind === 'fire') {
    const count = Math.floor(38 * alpha);
    for (let i = 0; i < count; i++) {
      const seed = i * 97.31;
      const px = ((seed * 13.7 + Math.sin(time + i) * 38) % w + w) % w;
      const dir = fx.kind === 'snow' ? 1 : -1;
      const py = (((seed * 7.1 + dir * time * (fx.kind === 'sparks' ? 120 : 42)) % h) + h) % h;
      const r = fx.kind === 'sparks' ? 1.5 + (i % 3) : 2 + (i % 4);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? fx.accent : fx.secondary;
      ctx.globalAlpha = 0.65 * alpha * (0.5 + 0.5 * Math.sin(time * 3 + i));
      ctx.fill();
    }
  } else if (fx.kind === 'rain') {
    ctx.strokeStyle = `rgba(226,232,240,${0.32 * alpha})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 60; i++) {
      const rx = ((i * 53 + time * 140) % w + w) % w;
      const ry = ((i * 89 + time * 640) % h + h) % h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 32);
      ctx.stroke();
    }
  } else if (fx.kind === 'leak' || fx.kind === 'flare' || fx.kind === 'glow' || fx.kind === 'rays') {
    const cx = fx.kind === 'rays' ? w * 0.5 : w * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(time * 0.7)));
    const cy = fx.kind === 'rays' ? 0 : h * 0.3;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.65);
    grad.addColorStop(0, fx.accent);
    grad.addColorStop(1, 'transparent');
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.42 * alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (fx.kind === 'smoke') {
    ctx.globalAlpha = 0.28 * alpha;
    for (let i = 0; i < 3; i++) {
      const sx = w * (0.2 + i * 0.3 + Math.sin(time * 0.4 + i) * 0.08);
      const sy = h * (0.72 + Math.cos(time * 0.3 + i) * 0.06);
      const g = ctx.createRadialGradient(sx, sy, 20, sx, sy, w * 0.32);
      g.addColorStop(0, fx.accent);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (fx.kind === 'bokeh') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 12; i++) {
      const bx = ((i * 173 + Math.sin(time * 0.6 + i) * 28) % w + w) % w;
      const by = ((i * 119 + Math.cos(time * 0.5 + i) * 20) % h + h) % h;
      const br = 22 + (i % 5) * 14;
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      g.addColorStop(0, 'rgba(246,223,150,0.08)');
      g.addColorStop(0.85, fx.accent);
      g.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.25 * alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fx.kind === 'rgb' || fx.kind === 'glitch') {
    ctx.globalCompositeOperation = 'screen';
    const shift = Math.sin(time * 18) * 12 * alpha;
    ctx.fillStyle = fx.accent;
    ctx.globalAlpha = 0.14 * alpha;
    ctx.fillRect(shift, 0, w, h);
    if (fx.kind === 'glitch' && Math.sin(time * 24) > 0.45) {
      const sliceY = ((time * 310) % h);
      ctx.fillStyle = fx.secondary;
      ctx.globalAlpha = 0.35 * alpha;
      ctx.fillRect(0, sliceY, w, 14);
    }
  } else if (fx.kind === 'lightning') {
    if (Math.sin(time * 7.5) > 0.86) {
      ctx.fillStyle = `rgba(255,255,255,${0.28 * alpha})`;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = fx.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      let lx = w * 0.62;
      let ly = 0;
      ctx.moveTo(lx, ly);
      for (let s = 0; s < 7; s++) {
        lx += (Math.sin(time * 19 + s * 4) * 48);
        ly += h / 7;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
  } else if (fx.kind === 'shockwave') {
    const r = ((time * 160) % (Math.max(w, h) * 0.65));
    ctx.strokeStyle = fx.accent;
    ctx.lineWidth = 3;
    ctx.globalAlpha = (1 - r / (Math.max(w, h) * 0.65)) * 0.65 * alpha;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (fx.kind === 'neon') {
    ctx.strokeStyle = fx.accent;
    ctx.lineWidth = 6 * alpha;
    ctx.globalAlpha = 0.55 * alpha;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  }
  ctx.restore();
}

export function renderFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  clips: TimelineClip[],
  subtitles: SubtitleCue[],
  watermarks: WatermarkLayer[],
  currentTime: number,
  videoElements?: Map<string, HTMLVideoElement>
) {
  ctx.save();
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, w, h);

  const activeClips = clips
    .filter((c) => currentTime >= c.startTime && currentTime <= c.startTime + c.duration)
    .sort((a, b) => {
      const order: Record<string, number> = { video: 1, overlay: 2, effect: 3, text: 4, audio: 0 };
      return (order[a.track] ?? 0) - (order[b.track] ?? 0);
    });

  for (const clip of activeClips) {
    if (clip.track === 'audio') continue;
    const relTime = Math.max(0, currentTime - clip.startTime);
    const kf = evalKeyframe(clip, relTime);

    // Compute transition progress
    let trProgress = 1;
    let trKind = 'fade';
    if (clip.transitionInId !== 'tr-none' && clip.transitionDuration > 0 && relTime < clip.transitionDuration) {
      const tr = TRANSITION_PRESETS.find((t) => t.id === clip.transitionInId);
      if (tr) {
        trKind = tr.kind;
        trProgress = Math.max(0, Math.min(1, relTime / clip.transitionDuration));
      }
    }

    if (clip.track === 'effect') {
      drawProceduralEffect(ctx, w, h, clip.effectId, clip.effectIntensity, currentTime);
      continue;
    }

    if (clip.track === 'text') {
      ctx.save();
      ctx.globalAlpha = kf.opacity * trProgress;
      ctx.translate(w / 2 + (kf.x / 100) * w, h / 2 + (kf.y / 100) * h);
      ctx.rotate((kf.rotation * Math.PI) / 180);
      ctx.scale(kf.scale, kf.scale);
      const fontSize = Math.round(((clip.fontSize || 42) / 720) * h);
      ctx.font = `700 ${fontSize}px "${clip.fontFamily || 'Cinzel'}", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = clip.textColor || '#F0D278';
      ctx.fillText(clip.text || clip.name, 0, 0);
      ctx.restore();
      continue;
    }

    // Video or Overlay clip
    let mediaEl: CanvasImageSource | null = null;
    let mw = w;
    let mh = h;
    if (clip.mediaType === 'video' && clip.src && videoElements?.has(clip.id)) {
      const ve = videoElements.get(clip.id)!;
      if (ve.readyState >= 2) {
        mediaEl = ve;
        mw = ve.videoWidth || w;
        mh = ve.videoHeight || h;
      }
    } else if (clip.src) {
      const img = getCachedImage(clip.src);
      if (img) {
        mediaEl = img;
        mw = img.naturalWidth || w;
        mh = img.naturalHeight || h;
      }
    }

    if (!mediaEl) continue;

    ctx.save();
    ctx.globalCompositeOperation = clip.blendMode;
    ctx.globalAlpha = kf.opacity * (trKind === 'fade' || trKind === 'dissolve' ? trProgress : 1);

    // Mask clipping
    if (clip.mask === 'circle') {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.44, 0, Math.PI * 2);
      ctx.clip();
    } else if (clip.mask === 'rounded') {
      const r = Math.min(w, h) * 0.08;
      ctx.beginPath();
      ctx.roundRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88, r);
      ctx.clip();
    } else if (clip.mask === 'split-h') {
      ctx.beginPath();
      ctx.rect(0, 0, w, h * 0.55);
      ctx.clip();
    } else if (clip.mask === 'split-v') {
      ctx.beginPath();
      ctx.rect(0, 0, w * 0.6, h);
      ctx.clip();
    }

    // Camera movement
    let camScale = 1;
    let camX = 0;
    const progress = clip.duration > 0 ? relTime / clip.duration : 0;
    if (clip.cameraMove === 'push-in') camScale = 1 + progress * 0.14;
    else if (clip.cameraMove === 'pull-out') camScale = 1.14 - progress * 0.14;
    else if (clip.cameraMove === 'pan-left') { camScale = 1.12; camX = (0.5 - progress) * w * 0.08; }
    else if (clip.cameraMove === 'pan-right') { camScale = 1.12; camX = (progress - 0.5) * w * 0.08; }
    else if (clip.cameraMove === 'handheld') { camScale = 1.06; camX = Math.sin(currentTime * 3.1) * 8; }

    // Transition transforms
    let trScale = 1;
    let trX = 0;
    let trRot = 0;
    if (trProgress < 1) {
      const e = 1 - Math.pow(1 - trProgress, 3);
      if (trKind === 'zoom-in') trScale = 1.4 - 0.4 * e;
      else if (trKind === 'zoom-out') trScale = 0.72 + 0.28 * e;
      else if (trKind === 'slide' || trKind === 'push' || trKind === 'whip-pan') trX = (1 - e) * w * 0.45;
      else if (trKind === 'spin') trRot = (1 - e) * 0.8;
    }

    const baseScale = Math.max(w / mw, h / mh);
    const drawW = mw * baseScale * kf.scale * camScale * trScale;
    const drawH = mh * baseScale * kf.scale * camScale * trScale;

    ctx.translate(w / 2 + (kf.x / 100) * w + camX + trX, h / 2 + (kf.y / 100) * h);
    ctx.rotate(((kf.rotation * Math.PI) / 180) + trRot);
    ctx.scale(clip.flipH ? -1 : 1, clip.flipV ? -1 : 1);

    const filterCss = buildFilterString(clip.filterId, clip.filterIntensity, clip.grade);
    ctx.filter = kf.blur > 0 ? `${filterCss} blur(${kf.blur.toFixed(1)}px)` : filterCss;

    ctx.drawImage(mediaEl, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.filter = 'none';
    ctx.restore();

    // Real-time chroma key (green screen removal)
    if (clip.chromaKey) {
      try {
        const frame = ctx.getImageData(0, 0, w, h);
        const d = frame.data;
        const tol = clip.chromaTolerance * 2.1;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          if (g > 90 && g - r > tol * 0.45 && g - b > tol * 0.45) {
            d[i + 3] = 0;
          }
        }
        ctx.putImageData(frame, 0, 0);
      } catch {
        // cross-origin guard
      }
    }

    // Filter color tint overlay
    const flt = FILTER_PRESETS.find((f) => f.id === clip.filterId);
    if (flt && flt.tintAlpha > 0 && clip.filterIntensity > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = flt.tintAlpha * (clip.filterIntensity / 100) * 1.6;
      ctx.fillStyle = flt.tintColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Vignette
    const vig = Math.max(flt?.vignette || 0, clip.grade.vignette / 100);
    if (vig > 0.02 || clip.mask === 'vignette') {
      const strength = clip.mask === 'vignette' ? Math.max(0.65, vig) : vig;
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      g.addColorStop(0, 'transparent');
      g.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, strength)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Clip-level effect
    drawProceduralEffect(ctx, w, h, clip.effectId, clip.effectIntensity, currentTime);

    // Flash transition overlay
    if (trKind === 'flash' && trProgress < 1) {
      ctx.save();
      ctx.fillStyle = `rgba(255,248,220,${(1 - trProgress) * 0.9})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  // Active subtitle cue
  const cue = subtitles.find((s) => currentTime >= s.start && currentTime <= s.end);
  if (cue) {
    ctx.save();
    const fontSize = Math.round(h * 0.036);
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = Math.min(w * 0.86, ctx.measureText(cue.text).width + 32);
    const boxY = h * 0.84;
    ctx.fillStyle = 'rgba(7, 7, 9, 0.74)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - textWidth / 2, boxY - fontSize * 0.9, textWidth, fontSize * 1.8, 8);
    ctx.fill();
    ctx.fillStyle = '#F4F3EF';
    ctx.fillText(cue.text, w / 2, boxY, w * 0.82);
    ctx.restore();
  }

  // Watermarks (NOIRX, User, Provider-required)
  for (const wm of watermarks) {
    if (!wm.enabled) continue;
    ctx.save();
    const wx = (wm.x / 100) * w;
    const wy = (wm.y / 100) * h;
    ctx.translate(wx, wy);
    ctx.rotate((wm.rotation * Math.PI) / 180);
    ctx.globalAlpha = wm.opacity;
    if (wm.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 12;
    }
    if (wm.imageUrl) {
      const img = getCachedImage(wm.imageUrl);
      if (img) {
        const sc = w / 1280;
        ctx.drawImage(img, (-wm.width * sc) / 2, (-wm.height * sc) / 2, wm.width * sc, wm.height * sc);
      }
    } else if (wm.text) {
      const fontPx = Math.max(11, Math.round((wm.height * 0.56 * w) / 1280));
      ctx.font = wm.type === 'noirx' ? `600 ${fontPx}px "Cinzel", serif` : `600 ${fontPx}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = wm.type === 'noirx' ? '#D4AF37' : wm.type === 'provider' ? '#E2E8F0' : '#FFFFFF';
      ctx.fillText(wm.text, 0, 0);
    }
    ctx.restore();
  }

  ctx.restore();
}

export function getSupportedExportMime(): { mimeType: string; extension: string; label: string } {
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4', label: 'MP4 (H.264)' },
    { mimeType: 'video/mp4', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm', label: 'WebM (VP9)' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm', label: 'WebM (VP8)' },
    { mimeType: 'video/webm', extension: 'webm', label: 'WebM' },
  ];
  if (typeof MediaRecorder !== 'undefined') {
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm', label: 'WebM' };
}
