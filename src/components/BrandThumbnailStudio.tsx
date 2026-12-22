import React, { useEffect, useRef, useState } from 'react';
import { Download, Lock, Upload } from 'lucide-react';
import { STICKER_GRAPHICS, THUMBNAIL_TEMPLATES } from '../data/presets';
import { NOIRX_ASSETS } from '../data/sampleMedia';
import type { WatermarkLayer } from '../types/studio';

// =========================================================================
// 1. TEXT, LOGO & WATERMARK STUDIO (3 SEPARATE LAYERS)
// =========================================================================
export const WatermarkStudio: React.FC<{
  watermarks: WatermarkLayer[];
  onChangeWatermarks: (next: WatermarkLayer[]) => void;
}> = ({ watermarks, onChangeWatermarks }) => {
  const [selectedId, setSelectedId] = useState(watermarks[0]?.id || 'wm-noirx');
  const [hexColor, setHexColor] = useState('#D4AF37');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const selected = watermarks.find((w) => w.id === selectedId) || watermarks[0];

  const update = (id: string, patch: Partial<WatermarkLayer>) => {
    onChangeWatermarks(
      watermarks.map((w) => {
        if (w.id !== id) return w;
        if (w.locked && patch.enabled === false) return w; // never disable provider-required watermark
        return { ...w, ...patch };
      })
    );
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update(selected.id, { imageUrl: reader.result, enabled: true });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Text, Logo & Watermark Studio
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          Manage NOIRX, User Brand (PNG/SVG/text), and Provider-Required watermark layers independently. Provider marks stay locked when active.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Live Preview Canvas */}
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#26262F] bg-black">
          <img src={NOIRX_ASSETS.city} alt="Watermark Preview Stage" className="h-full w-full object-cover opacity-80" referrerPolicy="no-referrer" />
          {watermarks.map((wm) =>
            wm.enabled ? (
              <div
                key={wm.id}
                style={{
                  left: `${wm.x}%`,
                  top: `${wm.y}%`,
                  opacity: wm.opacity,
                  transform: `translate(-50%, -50%) rotate(${wm.rotation}deg)`,
                  width: wm.imageUrl ? `${wm.width}px` : 'auto',
                  height: wm.imageUrl ? `${wm.height}px` : 'auto',
                  textShadow: wm.shadow ? '0 2px 12px rgba(0,0,0,0.9)' : 'none',
                  color: wm.type === 'noirx' ? hexColor : wm.type === 'provider' ? '#E2E8F0' : '#FFFFFF',
                }}
                className="pointer-events-none absolute flex items-center justify-center whitespace-nowrap font-semibold"
              >
                {wm.imageUrl ? (
                  <img src={wm.imageUrl} alt={wm.label} className="h-full w-full object-contain" />
                ) : (
                  <span style={{ fontFamily: wm.type === 'noirx' ? 'var(--font-display)' : 'var(--font-mono)', fontSize: Math.max(12, wm.height * 0.55) }}>
                    {wm.text}
                  </span>
                )}
              </div>
            ) : null
          )}
        </div>

        {/* Layer Controls */}
        <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
          <div className="space-y-1.5">
            {watermarks.map((wm) => (
              <div
                key={wm.id}
                onClick={() => setSelectedId(wm.id)}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-xs ${
                  selectedId === wm.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  {wm.locked && <Lock className="h-3.5 w-3.5 text-amber-400" />}
                  <span className="font-medium">{wm.label}</span>
                </div>
                <label className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={wm.enabled}
                    disabled={wm.locked && wm.enabled}
                    onChange={(e) => update(wm.id, { enabled: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                  <span className="text-[11px]">{wm.enabled ? 'On' : 'Off'}</span>
                </label>
              </div>
            ))}
          </div>

          {selected && (
            <div className="space-y-3 border-t border-[#26262F] pt-3">
              <label className="block text-xs text-[#A4A8B2]">
                Text label
                <input
                  type="text"
                  value={selected.text || ''}
                  disabled={selected.locked}
                  onChange={(e) => update(selected.id, { text: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white disabled:opacity-50"
                />
              </label>

              {selected.type === 'user' && (
                <div>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#16161C] text-xs text-[#F0D278]"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload Transparent PNG / SVG Logo
                  </button>
                  <input ref={fileRef} type="file" accept="image/png,image/svg+xml,image/webp" onChange={handleUploadLogo} className="hidden" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs text-[#A4A8B2]">
                <label>
                  Position X ({selected.x}%)
                  <input type="range" min={5} max={95} value={selected.x} onChange={(e) => update(selected.id, { x: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <label>
                  Position Y ({selected.y}%)
                  <input type="range" min={5} max={95} value={selected.y} onChange={(e) => update(selected.id, { y: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <label>
                  Size W ({selected.width}px)
                  <input type="range" min={40} max={280} value={selected.width} onChange={(e) => update(selected.id, { width: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <label>
                  Opacity ({Math.round(selected.opacity * 100)}%)
                  <input type="range" min={0.1} max={1} step={0.02} value={selected.opacity} onChange={(e) => update(selected.id, { opacity: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <label>
                  Rotation ({selected.rotation}°)
                  <input type="range" min={-45} max={45} value={selected.rotation} onChange={(e) => update(selected.id, { rotation: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <label>
                  Accent HEX
                  <input type="color" value={hexColor} onChange={(e) => setHexColor(e.target.value)} className="mt-1 h-8 w-full rounded border border-[#26262F] bg-[#070709]" />
                </label>
              </div>
              {selected.locked && (
                <p className="text-[11px] text-amber-300">
                  Provider-required watermarks cannot be removed where prohibited by licence terms.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. THUMBNAIL CREATOR & 104 TEMPLATES
// =========================================================================
export const ThumbnailStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tplId, setTplId] = useState(THUMBNAIL_TEMPLATES[0].id);
  const [headline, setHeadline] = useState('MASTER THE EDIT');
  const [subline, setSubline] = useState('4K Obsidian Color Pipeline');
  const [accent, setAccent] = useState('#D4AF37');
  const [sticker, setSticker] = useState('♛');
  const [search, setSearch] = useState('');

  const tpl = THUMBNAIL_TEMPLATES.find((t) => t.id === tplId) || THUMBNAIL_TEMPLATES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bgSrc =
      tpl.params.bg === 'car' ? NOIRX_ASSETS.car : tpl.params.bg === 'city' ? NOIRX_ASSETS.city : NOIRX_ASSETS.cinema;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 1280, 720);

      // Measured dark scrim
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, 'rgba(7,7,9,0.28)');
      g.addColorStop(1, 'rgba(7,7,9,0.88)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);

      if (tpl.params.border) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 10;
        ctx.strokeRect(26, 26, 1228, 668);
      }

      const align = tpl.params.align === 'left' ? 'left' : tpl.params.align === 'right' ? 'right' : 'center';
      const x = align === 'left' ? 84 : align === 'right' ? 1196 : 640;

      ctx.textAlign = align;
      ctx.fillStyle = accent;
      ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sticker, x, 250);

      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#F4F3EF';
      ctx.font = '700 88px "Cinzel", serif';
      ctx.fillText(headline || 'NOIRX', x, 375, 1100);

      ctx.shadowBlur = 10;
      ctx.fillStyle = accent;
      ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subline, x, 445, 1080);
    };
    img.src = bgSrc;
  }, [tpl, headline, subline, accent, sticker]);

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `noirx-thumbnail-${tpl.id}.png`;
    a.click();
  };

  const visibleTpls = THUMBNAIL_TEMPLATES.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26262F] pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Thumbnail Creator
          </h1>
          <p className="mt-1 text-xs text-[#A4A8B2]">104 templates and 104 graphic marks with crisp 1280×720 PNG export.</p>
        </div>
        <button type="button" onClick={handleExport} className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#070709] hover:bg-[#F0D278]">
          <Download className="h-3.5 w-3.5" /> Export 1280×720 PNG
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#26262F] bg-black p-2">
            <canvas ref={canvasRef} className="w-full rounded" />
          </div>
          <div className="grid gap-3 rounded-xl border border-[#26262F] bg-[#0F0F13] p-4 sm:grid-cols-3">
            <label className="text-xs text-[#A4A8B2] sm:col-span-2">
              Headline
              <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
            </label>
            <label className="text-xs text-[#A4A8B2]">
              Accent color
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#26262F] bg-[#070709]" />
            </label>
            <label className="text-xs text-[#A4A8B2] sm:col-span-3">
              Subline
              <input type="text" value={subline} onChange={(e) => setSubline(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
            </label>
          </div>
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
            <p className="mb-2 text-xs text-[#A4A8B2]">104 Stickers & Graphic Marks</p>
            <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
              {STICKER_GRAPHICS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSticker(s.glyph)}
                  className={`flex h-9 w-9 items-center justify-center rounded border text-sm ${
                    sticker === s.glyph ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-white'
                  }`}
                >
                  {s.glyph}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="flex max-h-[560px] flex-col rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 104 templates..." className="mb-3 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {visibleTpls.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTplId(t.id);
                  setAccent(String(t.params.accent || '#D4AF37'));
                }}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                  tplId === t.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6]'
                }`}
              >
                <div className="font-medium">{t.name}</div>
                <div className="text-[10px] text-[#868D98]">{t.category} · {t.tier === 'pro' ? 'Pro' : 'Free'}</div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
