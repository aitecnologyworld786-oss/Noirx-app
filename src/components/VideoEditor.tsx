import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FlipHorizontal,
  FlipVertical,
  Layers,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Scissors,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ASPECT_PRESETS,
  EFFECT_PRESETS,
  FILTER_PRESETS,
  TRANSITION_PRESETS,
} from '../data/presets';
import { NOIRX_ASSETS } from '../data/sampleMedia';
import { getSupportedExportMime, renderFrameToCanvas } from '../lib/canvasRenderer';
import { createClip } from '../lib/storage';
import type {
  BlendMode,
  ExperienceMode,
  ExportRecord,
  MaskShape,
  PerformanceMode,
  StudioProject,
  TimelineClip,
  TrackType,
} from '../types/studio';

interface VideoEditorProps {
  project: StudioProject;
  uiMode: ExperienceMode;
  perfMode: PerformanceMode;
  onUpdateProject: (updated: StudioProject) => void;
  onAddExportRecord: (rec: ExportRecord) => void;
}

const TRACK_LABELS: Array<{ id: TrackType; label: string }> = [
  { id: 'text', label: 'Text' },
  { id: 'effect', label: 'Effects' },
  { id: 'overlay', label: 'Overlay / PiP' },
  { id: 'video', label: 'Video' },
  { id: 'audio', label: 'Audio' },
];

type InspectorTab = 'transform' | 'filters' | 'effects' | 'transitions';

export const VideoEditor: React.FC<VideoEditorProps> = ({
  project,
  uiMode,
  perfMode,
  onUpdateProject,
  onAddExportRecord,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoElsRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const exportCancelRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(project.clips[0]?.id ?? null);
  const [zoom, setZoom] = useState(56); // px per second
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('transform');
  const [searchFilter, setSearchFilter] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  // Undo / Redo stacks
  const [undoStack, setUndoStack] = useState<StudioProject[]>([]);
  const [redoStack, setRedoStack] = useState<StudioProject[]>([]);

  // Export modal state
  const [showExport, setShowExport] = useState(false);
  const [expRes, setExpRes] = useState<'720p' | '1080p' | '1440p'>('1080p');
  const [expFps, setExpFps] = useState<24 | 25 | 30 | 50 | 60>(30);
  const [expBitrate, setExpBitrate] = useState(8);
  const [expProgress, setExpProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const supportedCodec = useMemo(() => getSupportedExportMime(), []);

  const totalDuration = useMemo(() => {
    if (project.clips.length === 0) return 10;
    return Math.max(8, ...project.clips.map((c) => c.startTime + c.duration));
  }, [project.clips]);

  const activeAspect = useMemo(() => {
    const p = ASPECT_PRESETS.find((a) => a.id === project.aspectId) || ASPECT_PRESETS[0];
    if (p.id === 'custom') {
      return { ...p, width: project.customWidth || 1280, height: project.customHeight || 720 };
    }
    return p;
  }, [project.aspectId, project.customWidth, project.customHeight]);

  // Proxy scale based on performance mode
  const previewScale = perfMode === 'lite' ? 0.5 : perfMode === 'standard' ? 0.75 : 1;

  const selectedClip = useMemo(
    () => project.clips.find((c) => c.id === selectedClipId) || null,
    [project.clips, selectedClipId]
  );

  // History-aware update helper
  const commitProject = useCallback(
    (updater: (prev: StudioProject) => StudioProject, pushUndo = true) => {
      if (pushUndo) {
        setUndoStack((s) => [...s.slice(-34), project]);
        setRedoStack([]);
      }
      const next = updater(project);
      onUpdateProject({ ...next, updatedAt: new Date().toISOString() });
    },
    [project, onUpdateProject]
  );

  const updateClip = useCallback(
    (clipId: string, patch: Partial<TimelineClip>, pushUndo = false) => {
      commitProject(
        (prev) => ({
          ...prev,
          clips: prev.clips.map((c) => (c.id === clipId ? { ...c, ...patch } : c)),
        }),
        pushUndo
      );
    },
    [commitProject]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s.slice(-34), project]);
    onUpdateProject(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s.slice(-34), project]);
    onUpdateProject(next);
  };

  // Sync HTMLVideoElement / HTMLAudioElement pool for imported media
  useEffect(() => {
    for (const clip of project.clips) {
      if (clip.mediaType === 'video' && clip.src && !videoElsRef.current.has(clip.id)) {
        const ve = document.createElement('video');
        ve.src = clip.src;
        ve.muted = false;
        ve.playsInline = true;
        ve.crossOrigin = 'anonymous';
        ve.preload = 'auto';
        videoElsRef.current.set(clip.id, ve);
      }
      if (clip.mediaType === 'audio' && clip.src && !audioElsRef.current.has(clip.id)) {
        const ae = document.createElement('audio');
        ae.src = clip.src;
        ae.preload = 'auto';
        audioElsRef.current.set(clip.id, ae);
      }
    }
  }, [project.clips]);

  // Draw current frame whenever state updates
  const drawNow = useCallback(
    (timeVal: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = Math.max(320, Math.round(activeAspect.width * previewScale));
      const h = Math.max(240, Math.round(activeAspect.height * previewScale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderFrameToCanvas(
        ctx,
        w,
        h,
        project.clips,
        project.subtitles,
        project.watermarks,
        timeVal,
        videoElsRef.current
      );
    },
    [activeAspect, previewScale, project.clips, project.subtitles, project.watermarks]
  );

  useEffect(() => {
    drawNow(currentTime);
  }, [currentTime, drawNow]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      videoElsRef.current.forEach((v) => v.pause());
      audioElsRef.current.forEach((a) => a.pause());
      return;
    }
    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        // Sync video/audio playback gently
        for (const clip of project.clips) {
          const active = next >= clip.startTime && next <= clip.startTime + clip.duration;
          const rel = Math.max(0, (next - clip.startTime) * clip.speed + clip.trimStart);
          if (clip.mediaType === 'video') {
            const ve = videoElsRef.current.get(clip.id);
            if (ve) {
              ve.volume = Math.min(1, clip.volume);
              ve.playbackRate = Math.max(0.25, Math.min(4, clip.speed));
              if (active && !clip.frozen) {
                if (ve.paused) {
                  ve.currentTime = Math.min(ve.duration || 999, rel);
                  ve.play().catch(() => undefined);
                } else if (Math.abs(ve.currentTime - rel) > 0.35) {
                  ve.currentTime = Math.min(ve.duration || 999, rel);
                }
              } else if (!ve.paused) {
                ve.pause();
              }
            }
          }
          if (clip.mediaType === 'audio') {
            const ae = audioElsRef.current.get(clip.id);
            if (ae) {
              ae.volume = Math.min(1, clip.volume);
              ae.playbackRate = Math.max(0.25, Math.min(4, clip.speed));
              if (active) {
                if (ae.paused) {
                  ae.currentTime = Math.min(ae.duration || 999, rel);
                  ae.play().catch(() => undefined);
                }
              } else if (!ae.paused) {
                ae.pause();
              }
            }
          }
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, totalDuration, project.clips]);

  // Import local files (video/image/audio)
  const handleImportFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const isAudio = file.type.startsWith('audio/');
      const track: TrackType = isAudio ? 'audio' : 'video';
      const mediaType = isAudio ? 'audio' : isVideo ? 'video' : 'image';

      const newClip = createClip({
        track,
        name: file.name.replace(/\.[^.]+$/, ''),
        mediaType,
        src: url,
        startTime: project.clips
          .filter((c) => c.track === track)
          .reduce((m, c) => Math.max(m, c.startTime + c.duration), 0),
        duration: 5,
      });

      commitProject((prev) => ({ ...prev, clips: [...prev.clips, newClip] }));
      setSelectedClipId(newClip.id);
    });
    e.target.value = '';
  };

  // Timeline actions
  const handleSplit = () => {
    if (!selectedClip) return;
    if (currentTime <= selectedClip.startTime + 0.2 || currentTime >= selectedClip.startTime + selectedClip.duration - 0.2) return;
    const splitOffset = currentTime - selectedClip.startTime;
    const left: TimelineClip = { ...selectedClip, duration: Number(splitOffset.toFixed(2)) };
    const right: TimelineClip = {
      ...selectedClip,
      id: `clip-${Date.now()}-r`,
      name: `${selectedClip.name} (2)`,
      startTime: Number(currentTime.toFixed(2)),
      duration: Number((selectedClip.duration - splitOffset).toFixed(2)),
      trimStart: selectedClip.trimStart + splitOffset * selectedClip.speed,
    };
    commitProject((prev) => ({
      ...prev,
      clips: prev.clips.flatMap((c) => (c.id === selectedClip.id ? [left, right] : [c])),
    }));
    setSelectedClipId(right.id);
  };

  const handleDuplicate = () => {
    if (!selectedClip) return;
    const copy: TimelineClip = {
      ...selectedClip,
      id: `clip-${Date.now()}-dup`,
      name: `${selectedClip.name} Copy`,
      startTime: Number((selectedClip.startTime + selectedClip.duration).toFixed(2)),
    };
    commitProject((prev) => ({ ...prev, clips: [...prev.clips, copy] }));
    setSelectedClipId(copy.id);
  };

  const handleDelete = () => {
    if (!selectedClip) return;
    commitProject((prev) => ({
      ...prev,
      clips: prev.clips.filter((c) => c.id !== selectedClip.id),
    }));
    setSelectedClipId(null);
  };

  const handleAddText = () => {
    const clip = createClip({
      track: 'text',
      name: 'Title Layer',
      mediaType: 'text',
      text: 'NOIRX EDITION',
      textColor: '#F0D278',
      fontFamily: 'Cinzel',
      fontSize: 44,
      startTime: Number(currentTime.toFixed(2)),
      duration: 3.5,
    });
    commitProject((prev) => ({ ...prev, clips: [...prev.clips, clip] }));
    setSelectedClipId(clip.id);
  };

  const handleAddEffectLayer = () => {
    const clip = createClip({
      track: 'effect',
      name: 'Gold Dust FX',
      mediaType: 'effect',
      effectId: 'fx-61',
      effectIntensity: 60,
      startTime: Number(currentTime.toFixed(2)),
      duration: 4,
    });
    commitProject((prev) => ({ ...prev, clips: [...prev.clips, clip] }));
    setSelectedClipId(clip.id);
    setInspectorTab('effects');
  };

  const handleAddSampleClip = (src: string, name: string, track: TrackType = 'video') => {
    const end = project.clips.filter((c) => c.track === track).reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
    const clip = createClip({
      track,
      name,
      mediaType: 'image',
      src,
      startTime: Number(end.toFixed(2)),
      duration: 4,
      scale: track === 'overlay' ? 0.42 : 1,
      x: track === 'overlay' ? 28 : 0,
      y: track === 'overlay' ? -24 : 0,
    });
    commitProject((prev) => ({ ...prev, clips: [...prev.clips, clip] }));
    setSelectedClipId(clip.id);
  };

  const handleAddKeyframe = () => {
    if (!selectedClip) return;
    const rel = Number(Math.max(0, Math.min(selectedClip.duration, currentTime - selectedClip.startTime)).toFixed(2));
    const point = {
      time: rel,
      x: selectedClip.x,
      y: selectedClip.y,
      scale: selectedClip.scale,
      rotation: selectedClip.rotation,
      opacity: selectedClip.opacity,
      blur: selectedClip.motionBlur ? 2 : 0,
      volume: selectedClip.volume,
    };
    const filtered = selectedClip.keyframes.filter((k) => Math.abs(k.time - rel) > 0.08);
    updateClip(selectedClip.id, { keyframes: [...filtered, point].sort((a, b) => a.time - b.time) }, true);
  };

  // Real Client-Side Video Export via MediaRecorder
  const handleExport = async () => {
    if (isExporting) return;
    if (typeof MediaRecorder === 'undefined') {
      setExportMessage('Your browser does not support MediaRecorder export.');
      return;
    }
    setIsExporting(true);
    setIsPlaying(false);
    setExpProgress(0);
    setExportMessage(null);
    exportCancelRef.current = false;

    const scaleMap = { '720p': 720, '1080p': 1080, '1440p': 1440 };
    const targetLong = scaleMap[expRes];
    const ratio = activeAspect.width / activeAspect.height;
    const outW = ratio >= 1 ? Math.round((targetLong * 16) / 9) : targetLong;
    const outH = ratio >= 1 ? Math.round(outW / ratio) : Math.round(outW / ratio);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = Math.max(360, outW % 2 === 0 ? outW : outW + 1);
    exportCanvas.height = Math.max(360, outH % 2 === 0 ? outH : outH + 1);
    const ectx = exportCanvas.getContext('2d');
    if (!ectx) {
      setIsExporting(false);
      setExportMessage('Could not allocate export canvas.');
      return;
    }

    const stream = exportCanvas.captureStream(expFps);
    const recorder = new MediaRecorder(stream, {
      mimeType: supportedCodec.mimeType,
      videoBitsPerSecond: expBitrate * 1_000_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const done = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: supportedCodec.mimeType }));
    });

    recorder.start(200);
    const startWall = performance.now();
    const durationMs = totalDuration * 1000;

    while (performance.now() - startWall < durationMs) {
      if (exportCancelRef.current) {
        recorder.stop();
        setIsExporting(false);
        setExpProgress(0);
        setExportMessage('Export cancelled.');
        return;
      }
      const elapsedSec = (performance.now() - startWall) / 1000;
      renderFrameToCanvas(
        ectx,
        exportCanvas.width,
        exportCanvas.height,
        project.clips,
        project.subtitles,
        project.watermarks,
        elapsedSec,
        videoElsRef.current
      );
      setExpProgress(Math.min(99, Math.round((elapsedSec / totalDuration) * 100)));
      await new Promise((r) => setTimeout(r, Math.max(16, Math.round(1000 / Math.min(30, expFps)))));
    }

    recorder.stop();
    const blob = await done;
    setExpProgress(100);
    setIsExporting(false);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${supportedCodec.extension}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);

    onAddExportRecord({
      id: `exp-${Date.now()}`,
      projectName: project.name,
      format: supportedCodec.label,
      resolution: `${exportCanvas.width}×${exportCanvas.height}`,
      fps: expFps,
      bitrateMbps: expBitrate,
      sizeBytes: blob.size,
      durationSec: Number(totalDuration.toFixed(1)),
      createdAt: new Date().toISOString(),
    });
    setExportMessage(`Exported ${(blob.size / (1024 * 1024)).toFixed(2)} MB ${supportedCodec.label} file.`);
  };

  const estimatedSizeMb = ((expBitrate * totalDuration) / 8).toFixed(1);

  const fmtTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    const frames = Math.floor((s % 1) * 30);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
  };

  const filterCats = ['All', 'Natural', 'Cinematic', 'Hollywood', 'Monochrome', 'Film', 'Vintage', 'HDR', 'Portrait', 'Luxury', 'Neon', 'Moody', 'Warm', 'Cool', 'Automotive', 'Landscape', 'Social'];
  const visibleFilters = FILTER_PRESETS.filter(
    (f) => (catFilter === 'All' || f.category === catFilter) && f.name.toLowerCase().includes(searchFilter.toLowerCase())
  );
  const visibleEffects = EFFECT_PRESETS.filter((fx) =>
    fx.name.toLowerCase().includes(searchFilter.toLowerCase()) || fx.category.toLowerCase().includes(searchFilter.toLowerCase())
  );
  const visibleTransitions = TRANSITION_PRESETS.filter((tr) =>
    tr.name.toLowerCase().includes(searchFilter.toLowerCase()) || tr.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="flex h-full min-h-[calc(100vh-64px)] flex-col bg-[#070709] text-[#F4F3EF]">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#26262F] bg-[#0F0F13] px-3 py-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={project.name}
            onChange={(e) => commitProject((prev) => ({ ...prev, name: e.target.value }), false)}
            aria-label="Project Name"
            className="min-h-[36px] max-w-[180px] rounded-md border border-transparent bg-transparent px-2 text-sm font-semibold text-[#F4F3EF] outline-none hover:border-[#26262F] focus:border-[#D4AF37]"
          />
          <select
            value={project.aspectId}
            onChange={(e) => commitProject((prev) => ({ ...prev, aspectId: e.target.value }))}
            aria-label="Aspect Ratio"
            className="min-h-[36px] rounded-md border border-[#26262F] bg-[#070709] px-2 text-xs text-[#C8CED6] outline-none focus:border-[#D4AF37]"
          >
            {ASPECT_PRESETS.map((a) => (
              <option key={a.id} value={a.id}>{a.label} · {a.platform}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#26262F] bg-[#16161C] px-3 text-xs font-medium text-[#F4F3EF] hover:border-[#D4AF37]/50 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
            Import Media
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="video/*,image/*,audio/*"
            onChange={handleImportFiles}
            className="hidden"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#26262F] text-[#C8CED6] disabled:opacity-35 hover:text-white"
            aria-label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#26262F] text-[#C8CED6] disabled:opacity-35 hover:text-white"
            aria-label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowExport(true)}
            className="flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#D4AF37] px-3.5 text-xs font-semibold text-[#070709] hover:bg-[#F0D278] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Main Split: Preview Canvas + Inspector */}
      <div className="grid flex-1 gap-0 lg:grid-cols-[1fr_360px]">
        {/* Preview Stage */}
        <div className="flex flex-col items-center justify-center border-b border-[#26262F] bg-[#070709] p-4 lg:border-r lg:border-b-0">
          <div className="relative flex max-h-[52vh] w-full items-center justify-center overflow-hidden rounded-xl border border-[#26262F] bg-black p-2">
            <canvas
              ref={canvasRef}
              className="max-h-[48vh] max-w-full rounded bg-black object-contain"
            />
          </div>

          {/* Transport Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentTime(0)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#26262F] bg-[#0F0F13] text-[#C8CED6] hover:text-white"
              aria-label="Jump to start"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentTime((t) => Math.max(0, t - 1 / 30))}
              className="min-h-[36px] rounded-lg border border-[#26262F] bg-[#0F0F13] px-2.5 text-xs text-[#C8CED6] hover:text-white"
            >
              -1f
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37] text-[#070709] hover:bg-[#F0D278]"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
            </button>
            <button
              type="button"
              onClick={() => setCurrentTime((t) => Math.min(totalDuration, t + 1 / 30))}
              className="min-h-[36px] rounded-lg border border-[#26262F] bg-[#0F0F13] px-2.5 text-xs text-[#C8CED6] hover:text-white"
            >
              +1f
            </button>
            <button
              type="button"
              onClick={() => setCurrentTime(totalDuration)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#26262F] bg-[#0F0F13] text-[#C8CED6] hover:text-white"
              aria-label="Jump to end"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <span className="ml-2 font-mono text-xs text-[#C8CED6] tabular-nums">
              {fmtTime(currentTime)} / {fmtTime(totalDuration)}
            </span>
            <span className="text-xs text-[#707580]">
              · Proxy {Math.round(previewScale * 100)}%
            </span>
          </div>

          {/* Quick built-in sample media bar */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#868D98]">
            <span>Quick add:</span>
            <button type="button" onClick={() => handleAddSampleClip(NOIRX_ASSETS.cinema, 'Cinema Stage')} className="hover:text-[#F0D278]">+ Cinema</button>
            <button type="button" onClick={() => handleAddSampleClip(NOIRX_ASSETS.car, 'Coupe Reveal')} className="hover:text-[#F0D278]">+ Car</button>
            <button type="button" onClick={() => handleAddSampleClip(NOIRX_ASSETS.city, 'Skyline')} className="hover:text-[#F0D278]">+ City</button>
            <button type="button" onClick={() => handleAddSampleClip(NOIRX_ASSETS.portrait, 'PiP Portrait', 'overlay')} className="hover:text-[#F0D278]">+ PiP</button>
            <button type="button" onClick={handleAddText} className="hover:text-[#F0D278]">+ Text</button>
            <button type="button" onClick={handleAddEffectLayer} className="hover:text-[#F0D278]">+ FX Layer</button>
          </div>
        </div>

        {/* Right Inspector Panel */}
        <aside className="flex max-h-[58vh] flex-col overflow-hidden bg-[#0F0F13] lg:max-h-[60vh]">
          <div className="grid grid-cols-4 border-b border-[#26262F] p-1">
            {([
              ['transform', 'Edit', SlidersHorizontal],
              ['filters', 'Filters', Sparkles],
              ['effects', 'FX', Wand2],
              ['transitions', 'Trans', Layers],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setInspectorTab(id);
                  setSearchFilter('');
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1 rounded-md text-xs font-medium transition-colors ${
                  inspectorTab === id ? 'bg-[#1C1C24] text-[#F0D278]' : 'text-[#868D98] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!selectedClip ? (
              <p className="text-xs text-[#868D98]">Select any clip on the timeline below to inspect or modify its settings.</p>
            ) : inspectorTab === 'transform' ? (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="truncate text-sm font-semibold text-[#F4F3EF]">{selectedClip.name}</h3>
                  <span className="text-xs text-[#868D98] capitalize">{selectedClip.track}</span>
                </div>

                {selectedClip.mediaType === 'text' && (
                  <div className="space-y-2">
                    <label className="block text-xs text-[#A4A8B2]">
                      Text content
                      <input
                        type="text"
                        value={selectedClip.text || ''}
                        onChange={(e) => updateClip(selectedClip.id, { text: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs text-[#A4A8B2]">
                        Color
                        <input
                          type="color"
                          value={selectedClip.textColor || '#F0D278'}
                          onChange={(e) => updateClip(selectedClip.id, { textColor: e.target.value })}
                          className="mt-1 h-9 w-full rounded border border-[#26262F] bg-[#070709]"
                        />
                      </label>
                      <label className="text-xs text-[#A4A8B2]">
                        Size ({selectedClip.fontSize || 42}px)
                        <input
                          type="range"
                          min={16}
                          max={96}
                          value={selectedClip.fontSize || 42}
                          onChange={(e) => updateClip(selectedClip.id, { fontSize: Number(e.target.value) })}
                          className="noirx-slider mt-3"
                        />
                      </label>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Scale</span><span className="font-mono tabular-nums">{Math.round(selectedClip.scale * 100)}%</span></div>
                    <input type="range" min={0.2} max={2.5} step={0.02} value={selectedClip.scale} onChange={(e) => updateClip(selectedClip.id, { scale: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Position X / Y</span><span className="font-mono tabular-nums">{selectedClip.x}% / {selectedClip.y}%</span></div>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <input type="range" min={-50} max={50} value={selectedClip.x} onChange={(e) => updateClip(selectedClip.id, { x: Number(e.target.value) })} className="noirx-slider" />
                      <input type="range" min={-50} max={50} value={selectedClip.y} onChange={(e) => updateClip(selectedClip.id, { y: Number(e.target.value) })} className="noirx-slider" />
                    </div>
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Opacity</span><span className="font-mono tabular-nums">{Math.round(selectedClip.opacity * 100)}%</span></div>
                    <input type="range" min={0} max={1} step={0.02} value={selectedClip.opacity} onChange={(e) => updateClip(selectedClip.id, { opacity: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Rotation</span><span className="font-mono tabular-nums">{selectedClip.rotation}°</span></div>
                    <input type="range" min={-180} max={180} value={selectedClip.rotation} onChange={(e) => updateClip(selectedClip.id, { rotation: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Duration</span><span className="font-mono tabular-nums">{selectedClip.duration.toFixed(1)}s</span></div>
                    <input type="range" min={0.5} max={20} step={0.1} value={selectedClip.duration} onChange={(e) => updateClip(selectedClip.id, { duration: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Speed</span><span className="font-mono tabular-nums">{selectedClip.speed.toFixed(2)}x</span></div>
                    <input type="range" min={0.25} max={4} step={0.05} value={selectedClip.speed} onChange={(e) => updateClip(selectedClip.id, { speed: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                  <label className="block text-xs text-[#A4A8B2]">
                    <div className="flex justify-between"><span>Volume (0–300%)</span><span className="font-mono tabular-nums">{Math.round(selectedClip.volume * 100)}%</span></div>
                    <input type="range" min={0} max={3} step={0.05} value={selectedClip.volume} onChange={(e) => updateClip(selectedClip.id, { volume: Number(e.target.value) })} className="noirx-slider mt-1.5" />
                  </label>
                </div>

                {/* Flip / Freeze / Reverse */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button type="button" onClick={() => updateClip(selectedClip.id, { flipH: !selectedClip.flipH }, true)} className={`flex min-h-[34px] items-center justify-center rounded border text-xs ${selectedClip.flipH ? 'border-[#D4AF37] text-[#F0D278]' : 'border-[#26262F] text-[#A4A8B2]'}`} title="Flip horizontal">
                    <FlipHorizontal className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => updateClip(selectedClip.id, { flipV: !selectedClip.flipV }, true)} className={`flex min-h-[34px] items-center justify-center rounded border text-xs ${selectedClip.flipV ? 'border-[#D4AF37] text-[#F0D278]' : 'border-[#26262F] text-[#A4A8B2]'}`} title="Flip vertical">
                    <FlipVertical className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => updateClip(selectedClip.id, { reversed: !selectedClip.reversed }, true)} className={`flex min-h-[34px] items-center justify-center rounded border text-[11px] ${selectedClip.reversed ? 'border-[#D4AF37] text-[#F0D278]' : 'border-[#26262F] text-[#A4A8B2]'}`}>
                    Rev
                  </button>
                  <button type="button" onClick={() => updateClip(selectedClip.id, { frozen: !selectedClip.frozen }, true)} className={`flex min-h-[34px] items-center justify-center rounded border text-[11px] ${selectedClip.frozen ? 'border-[#D4AF37] text-[#F0D278]' : 'border-[#26262F] text-[#A4A8B2]'}`}>
                    Freeze
                  </button>
                </div>

                {/* Camera Movement */}
                <label className="block text-xs text-[#A4A8B2]">
                  Camera movement
                  <select
                    value={selectedClip.cameraMove}
                    onChange={(e) => updateClip(selectedClip.id, { cameraMove: e.target.value as TimelineClip['cameraMove'] }, true)}
                    className="mt-1 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="none">Static</option>
                    <option value="push-in">Slow Push-In</option>
                    <option value="pull-out">Slow Pull-Out</option>
                    <option value="pan-left">Pan Left</option>
                    <option value="pan-right">Pan Right</option>
                    <option value="handheld">Handheld Drift</option>
                  </select>
                </label>

                {/* Pro Mode Controls */}
                {uiMode === 'pro' && (
                  <div className="space-y-3 border-t border-[#26262F] pt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs text-[#A4A8B2]">
                        Blend mode
                        <select
                          value={selectedClip.blendMode}
                          onChange={(e) => updateClip(selectedClip.id, { blendMode: e.target.value as BlendMode }, true)}
                          className="mt-1 w-full rounded border border-[#26262F] bg-[#070709] px-2 py-1.5 text-xs text-white"
                        >
                          <option value="source-over">Normal</option>
                          <option value="screen">Screen</option>
                          <option value="multiply">Multiply</option>
                          <option value="overlay">Overlay</option>
                          <option value="lighten">Lighten</option>
                          <option value="darken">Darken</option>
                          <option value="difference">Difference</option>
                        </select>
                      </label>
                      <label className="text-xs text-[#A4A8B2]">
                        Mask shape
                        <select
                          value={selectedClip.mask}
                          onChange={(e) => updateClip(selectedClip.id, { mask: e.target.value as MaskShape }, true)}
                          className="mt-1 w-full rounded border border-[#26262F] bg-[#070709] px-2 py-1.5 text-xs text-white"
                        >
                          <option value="none">None</option>
                          <option value="circle">Circle</option>
                          <option value="rounded">Rounded</option>
                          <option value="vignette">Vignette</option>
                          <option value="split-h">Split Horiz</option>
                          <option value="split-v">Split Vert</option>
                        </select>
                      </label>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#A4A8B2]">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedClip.chromaKey}
                          onChange={(e) => updateClip(selectedClip.id, { chromaKey: e.target.checked }, true)}
                          className="accent-[#D4AF37]"
                        />
                        Chroma key (green)
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedClip.motionBlur}
                          onChange={(e) => updateClip(selectedClip.id, { motionBlur: e.target.checked }, true)}
                          className="accent-[#D4AF37]"
                        />
                        Motion blur
                      </label>
                    </div>

                    {selectedClip.chromaKey && (
                      <label className="block text-xs text-[#A4A8B2]">
                        Key tolerance ({selectedClip.chromaTolerance}%)
                        <input type="range" min={10} max={90} value={selectedClip.chromaTolerance} onChange={(e) => updateClip(selectedClip.id, { chromaTolerance: Number(e.target.value) })} className="noirx-slider mt-1" />
                      </label>
                    )}

                    {/* Bezier Speed Curve Editor */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#A4A8B2]">
                        <span>Speed ramp Bezier curve</span>
                        <button
                          type="button"
                          onClick={() => updateClip(selectedClip.id, { speedCurve: { p1x: 0.42, p1y: 0, p2x: 0.58, p2y: 1 } })}
                          className="text-[#D4AF37] hover:underline"
                        >
                          <RotateCcw className="inline h-3 w-3 mr-0.5" /> Reset
                        </button>
                      </div>
                      <svg viewBox="0 0 120 72" className="w-full rounded-lg border border-[#26262F] bg-[#070709] p-1">
                        <line x1="8" y1="64" x2="112" y2="8" stroke="#26262F" strokeDasharray="3 3" />
                        <path
                          d={`M 8 64 C ${8 + selectedClip.speedCurve.p1x * 104} ${64 - selectedClip.speedCurve.p1y * 56}, ${8 + selectedClip.speedCurve.p2x * 104} ${64 - selectedClip.speedCurve.p2y * 56}, 112 8`}
                          fill="none"
                          stroke="#D4AF37"
                          strokeWidth="2.5"
                        />
                        <circle cx={8 + selectedClip.speedCurve.p1x * 104} cy={64 - selectedClip.speedCurve.p1y * 56} r="4" fill="#F0D278" />
                        <circle cx={8 + selectedClip.speedCurve.p2x * 104} cy={64 - selectedClip.speedCurve.p2y * 56} r="4" fill="#C8CED6" />
                      </svg>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[#868D98]">
                        <input type="range" min={0} max={1} step={0.02} value={selectedClip.speedCurve.p1y} onChange={(e) => updateClip(selectedClip.id, { speedCurve: { ...selectedClip.speedCurve, p1y: Number(e.target.value) } })} className="noirx-slider" title="Ease In" />
                        <input type="range" min={0} max={1} step={0.02} value={selectedClip.speedCurve.p2y} onChange={(e) => updateClip(selectedClip.id, { speedCurve: { ...selectedClip.speedCurve, p2y: Number(e.target.value) } })} className="noirx-slider" title="Ease Out" />
                      </div>
                    </div>

                    {/* Keyframes */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#A4A8B2]">Keyframes ({selectedClip.keyframes.length})</span>
                        <button
                          type="button"
                          onClick={handleAddKeyframe}
                          className="flex items-center gap-1 rounded border border-[#D4AF37]/40 px-2 py-1 text-[11px] font-medium text-[#F0D278] hover:bg-[#D4AF37]/10"
                        >
                          <Plus className="h-3 w-3" /> Add at playhead
                        </button>
                      </div>
                      {selectedClip.keyframes.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedClip.keyframes.map((k, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => updateClip(selectedClip.id, { keyframes: selectedClip.keyframes.filter((_, j) => j !== idx) }, true)}
                              className="rounded border border-[#26262F] bg-[#16161C] px-2 py-0.5 font-mono text-[10px] text-[#C8CED6] hover:border-red-400"
                              title="Click to remove keyframe"
                            >
                              {k.time.toFixed(1)}s ×
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : inspectorTab === 'filters' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search 104 filters..."
                  className="w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {filterCats.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`rounded px-2 py-1 text-[11px] whitespace-nowrap shrink-0 ${catFilter === cat ? 'bg-[#D4AF37] text-[#070709] font-medium' : 'bg-[#16161C] text-[#A4A8B2]'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <label className="block text-xs text-[#A4A8B2]">
                  Intensity ({selectedClip.filterIntensity}%)
                  <input type="range" min={0} max={100} value={selectedClip.filterIntensity} onChange={(e) => updateClip(selectedClip.id, { filterIntensity: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                {uiMode === 'pro' && (
                  <div className="grid grid-cols-2 gap-2 border-y border-[#26262F] py-2.5">
                    {(['exposure', 'contrast', 'saturation', 'temperature', 'tint', 'vignette'] as const).map((field) => (
                      <label key={field} className="text-[11px] capitalize text-[#868D98]">
                        {field} ({selectedClip.grade[field]})
                        <input
                          type="range"
                          min={field === 'vignette' ? 0 : -100}
                          max={100}
                          value={selectedClip.grade[field]}
                          onChange={(e) => updateClip(selectedClip.id, { grade: { ...selectedClip.grade, [field]: Number(e.target.value) } })}
                          className="noirx-slider mt-1"
                        />
                      </label>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleFilters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateClip(selectedClip.id, { filterId: f.id }, true)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        selectedClip.filterId === f.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6] hover:border-[#3F3F4E]'
                      }`}
                    >
                      <div className="truncate font-medium">{f.name}</div>
                      <div className="text-[10px] text-[#868D98]">{f.category} · {f.tier === 'pro' ? 'Pro' : 'Free'}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : inspectorTab === 'effects' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search 104 video effects..."
                  className="w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
                <label className="block text-xs text-[#A4A8B2]">
                  Effect intensity ({selectedClip.effectIntensity}%)
                  <input type="range" min={0} max={100} value={selectedClip.effectIntensity} onChange={(e) => updateClip(selectedClip.id, { effectIntensity: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleEffects.map((fx) => (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => updateClip(selectedClip.id, { effectId: fx.id }, true)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        selectedClip.effectId === fx.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6] hover:border-[#3F3F4E]'
                      }`}
                    >
                      <div className="truncate font-medium">{fx.name}</div>
                      <div className="text-[10px] text-[#868D98]">{fx.category} · {fx.tier === 'pro' ? 'Pro' : 'Free'}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search 104 transitions..."
                  className="w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
                <label className="block text-xs text-[#A4A8B2]">
                  Duration ({selectedClip.transitionDuration.toFixed(1)}s)
                  <input type="range" min={0.1} max={2.5} step={0.1} value={selectedClip.transitionDuration} onChange={(e) => updateClip(selectedClip.id, { transitionDuration: Number(e.target.value) })} className="noirx-slider mt-1" />
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleTransitions.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => updateClip(selectedClip.id, { transitionInId: tr.id, transitionDuration: tr.defaultDuration || 0.5 }, true)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        selectedClip.transitionInId === tr.id ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F0D278]' : 'border-[#26262F] bg-[#070709] text-[#C8CED6] hover:border-[#3F3F4E]'
                      }`}
                    >
                      <div className="truncate font-medium">{tr.name}</div>
                      <div className="text-[10px] text-[#868D98]">{tr.easing} · {tr.tier === 'pro' ? 'Pro' : 'Free'}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Multitrack Timeline */}
      <div className="border-t border-[#26262F] bg-[#0B0B0F]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#26262F] px-3 py-2">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={handleSplit} disabled={!selectedClip} className="flex min-h-[32px] items-center gap-1 rounded border border-[#26262F] bg-[#16161C] px-2.5 text-xs text-[#C8CED6] disabled:opacity-35 hover:text-white">
              <Scissors className="h-3.5 w-3.5" /> Split
            </button>
            <button type="button" onClick={handleDuplicate} disabled={!selectedClip} className="flex min-h-[32px] items-center gap-1 rounded border border-[#26262F] bg-[#16161C] px-2.5 text-xs text-[#C8CED6] disabled:opacity-35 hover:text-white">
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            <button type="button" onClick={handleAddText} className="flex min-h-[32px] items-center gap-1 rounded border border-[#26262F] bg-[#16161C] px-2.5 text-xs text-[#C8CED6] hover:text-white">
              <Type className="h-3.5 w-3.5" /> Text
            </button>
            <button type="button" onClick={handleDelete} disabled={!selectedClip} className="flex min-h-[32px] items-center gap-1 rounded border border-[#26262F] bg-[#16161C] px-2.5 text-xs text-red-300 disabled:opacity-35 hover:bg-red-950/40">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#868D98]">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} className="accent-[#D4AF37]" />
              Snap
            </label>
            <button type="button" onClick={() => setZoom((z) => Math.max(24, z - 12))} className="p-1 hover:text-white" aria-label="Zoom out timeline">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono tabular-nums">{zoom}px/s</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(140, z + 12))} className="p-1 hover:text-white" aria-label="Zoom in timeline">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-3">
          <div className="min-w-[680px]">
            {/* Ruler */}
            <div className="flex border-b border-[#26262F]">
              <div className="w-28 shrink-0 border-r border-[#26262F] bg-[#0F0F13] px-2 py-1 text-[10px] text-[#707580]">
                Track
              </div>
              <div
                className="relative h-6 cursor-pointer bg-[#0F0F13]"
                style={{ width: `${Math.max(700, (totalDuration + 4) * zoom)}px` }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const rawT = Math.max(0, (e.clientX - rect.left) / zoom);
                  setCurrentTime(snapEnabled ? Math.round(rawT * 4) / 4 : rawT);
                }}
              >
                {Array.from({ length: Math.ceil(totalDuration + 3) }, (_, sec) => (
                  <div
                    key={sec}
                    style={{ left: `${sec * zoom}px` }}
                    className="absolute top-0 h-full border-l border-[#26262F] pl-1 font-mono text-[10px] text-[#707580]"
                  >
                    {sec}s
                  </div>
                ))}
                {/* Playhead marker */}
                <div
                  style={{ left: `${currentTime * zoom}px` }}
                  className="pointer-events-none absolute top-0 h-full w-0.5 bg-[#D4AF37]"
                />
              </div>
            </div>

            {/* Track Rows */}
            {TRACK_LABELS.map((tr) => {
              const rowClips = project.clips.filter((c) => c.track === tr.id);
              return (
                <div key={tr.id} className="flex border-b border-[#1D1D25]">
                  <div className="flex w-28 shrink-0 items-center border-r border-[#26262F] bg-[#0F0F13] px-2 text-xs text-[#A4A8B2]">
                    {tr.label}
                  </div>
                  <div
                    className="relative h-11 bg-[#08080B]"
                    style={{ width: `${Math.max(700, (totalDuration + 4) * zoom)}px` }}
                  >
                    {rowClips.map((clip) => {
                      const active = clip.id === selectedClipId;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => setSelectedClipId(clip.id)}
                          style={{
                            left: `${clip.startTime * zoom}px`,
                            width: `${Math.max(42, clip.duration * zoom)}px`,
                          }}
                          className={`absolute top-1.5 h-8 overflow-hidden rounded border px-2 text-left text-[11px] font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'border-[#F0D278] bg-[#D4AF37]/25 text-[#F6DF96]'
                              : tr.id === 'audio'
                                ? 'border-emerald-700/60 bg-emerald-950/60 text-emerald-200'
                                : tr.id === 'text'
                                  ? 'border-amber-700/60 bg-amber-950/50 text-amber-200'
                                  : tr.id === 'effect'
                                    ? 'border-slate-500/60 bg-slate-800/70 text-slate-200'
                                    : 'border-[#3A3A4A] bg-[#1A1A23] text-[#E5E7EB]'
                          }`}
                        >
                          <span className="truncate block">{clip.name}</span>
                        </button>
                      );
                    })}
                    {/* Playhead line */}
                    <div
                      style={{ left: `${currentTime * zoom}px` }}
                      className="pointer-events-none absolute top-0 h-full w-0.5 bg-[#D4AF37]/80"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Real Export Modal */}
      {showExport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#26262F] bg-[#0F0F13] p-6 text-[#F4F3EF]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#F0D278]">Export Video</h2>
              <button type="button" onClick={() => !isExporting && setShowExport(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A4A8B2] hover:text-white" aria-label="Close export">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <p className="text-[#A4A8B2]">
                Engine codec detected on this device: <strong className="text-white">{supportedCodec.label}</strong>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[#A4A8B2]">
                  Resolution
                  <select value={expRes} onChange={(e) => setExpRes(e.target.value as '720p' | '1080p' | '1440p')} className="mt-1 w-full rounded-md border border-[#26262F] bg-[#070709] px-2 py-2 text-xs text-white">
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Full HD</option>
                    <option value="1440p">2K (1440p)</option>
                  </select>
                </label>
                <label className="text-[#A4A8B2]">
                  Frame rate
                  <select value={expFps} onChange={(e) => setExpFps(Number(e.target.value) as 24 | 25 | 30 | 50 | 60)} className="mt-1 w-full rounded-md border border-[#26262F] bg-[#070709] px-2 py-2 text-xs text-white">
                    <option value={24}>24 FPS</option>
                    <option value={25}>25 FPS</option>
                    <option value={30}>30 FPS</option>
                    <option value={50}>50 FPS</option>
                    <option value={60}>60 FPS</option>
                  </select>
                </label>
              </div>
              <label className="block text-[#A4A8B2]">
                Bitrate: <span className="font-mono text-white tabular-nums">{expBitrate} Mbps</span>
                <input type="range" min={2} max={24} value={expBitrate} onChange={(e) => setExpBitrate(Number(e.target.value))} className="noirx-slider mt-1.5" />
              </label>
              <div className="flex justify-between rounded-lg border border-[#26262F] bg-[#070709] px-3 py-2 text-[#C8CED6]">
                <span>Estimated size</span>
                <span className="font-mono tabular-nums">~{estimatedSizeMb} MB · {totalDuration.toFixed(1)}s</span>
              </div>
              <p className="text-[11px] text-[#868D98]">
                Note: 4K HEVC cloud encoding requires a server-side FFmpeg worker. Client-side export records directly from the live canvas.
              </p>

              {isExporting && (
                <div className="space-y-1.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#26262F]">
                    <div className="h-full bg-[#D4AF37] transition-all" style={{ width: `${expProgress}%` }} />
                  </div>
                  <p className="font-mono text-[#F0D278] tabular-nums">Rendering {expProgress}%...</p>
                </div>
              )}

              {exportMessage && <p className="text-xs text-[#F0D278]">{exportMessage}</p>}
            </div>

            <div className="mt-5 flex gap-2">
              {isExporting ? (
                <button
                  type="button"
                  onClick={() => {
                    exportCancelRef.current = true;
                  }}
                  className="min-h-[42px] flex-1 rounded-lg border border-red-500/40 bg-red-950/40 text-sm font-medium text-red-200"
                >
                  Cancel Export
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleExport()}
                  className="min-h-[42px] flex-1 rounded-lg bg-[#D4AF37] text-sm font-semibold text-[#070709] hover:bg-[#F0D278]"
                >
                  Start Export
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
