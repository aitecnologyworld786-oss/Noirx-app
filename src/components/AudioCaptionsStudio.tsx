import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Mic,
  Play,
  Square,
  Subtitles,
  Trash2,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import { LANGUAGES_100, SFX_PRESETS, VOICE_EFFECT_PRESETS } from '../data/presets';
import { playAudioBufferWithDSP, playSynthSFX } from '../lib/audioEngine';
import type { SubtitleCue } from '../types/studio';

// =========================================================================
// 1. AUDIO & VOICE STUDIO
// =========================================================================
export const AudioStudio: React.FC = () => {
  const waveRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const audioBufferRef = useRef<ArrayBuffer | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [audioName, setAudioName] = useState('No audio loaded yet');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [volume, setVolume] = useState(1); // 0 to 3 (0–300%)
  const [selectedVox, setSelectedVox] = useState(VOICE_EFFECT_PRESETS[0].id);
  const [sfxSearch, setSfxSearch] = useState('');

  // Gemini TTS state
  const [ttsText, setTtsText] = useState('Welcome to NOIRX. Every frame, sculpted in obsidian and gold.');
  const [ttsVoice, setTtsVoice] = useState<'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr'>('Kore');
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const activeVox = VOICE_EFFECT_PRESETS.find((v) => v.id === selectedVox) || VOICE_EFFECT_PRESETS[0];

  const drawWaveform = async (buf: ArrayBuffer) => {
    const canvas = waveRef.current;
    if (!canvas) return;
    try {
      const ctxAudio = new AudioContext();
      const decoded = await ctxAudio.decodeAudioData(buf.slice(0));
      const data = decoded.getChannelData(0);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#D4AF37';
      const step = Math.ceil(data.length / w);
      for (let i = 0; i < w; i++) {
        let min = 1;
        let max = -1;
        for (let j = 0; j < step; j++) {
          const v = data[i * step + j] || 0;
          if (v < min) min = v;
          if (v > max) max = v;
        }
        const barH = Math.max(2, (max - min) * h * 0.45);
        ctx.fillRect(i, h / 2 - barH / 2, 1, barH);
      }
      await ctxAudio.close();
    } catch {
      // ignore non-decodable buffer
    }
  };

  useEffect(() => {
    const canvas = waveRef.current;
    if (!canvas || audioBufferRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#26262F';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  }, []);

  const handleToggleRecord = async () => {
    if (isRecording) {
      mediaRecRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
      rec.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const buf = await blob.arrayBuffer();
        audioBufferRef.current = buf;
        setAudioUrl(URL.createObjectURL(blob));
        setAudioName(`Recording ${new Date().toLocaleTimeString()}`);
        void drawWaveform(buf);
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start();
      mediaRecRef.current = rec;
      setIsRecording(true);
    } catch {
      setTtsError('Microphone permission denied or unavailable on this device.');
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    audioBufferRef.current = buf;
    setAudioUrl(URL.createObjectURL(file));
    setAudioName(file.name);
    void drawWaveform(buf);
    e.target.value = '';
  };

  const handlePlayDSP = async () => {
    if (!audioBufferRef.current) return;
    await playAudioBufferWithDSP(audioBufferRef.current, {
      volume,
      pitch: Number(activeVox.params.pitch || 1),
      lowGain: Number(activeVox.params.lowGain || 0),
      midGain: Number(activeVox.params.midGain || 0),
      highGain: Number(activeVox.params.highGain || 0),
      delayMix: Number(activeVox.params.delay || 0),
    });
  };

  const handleGenerateTTS = async () => {
    if (!ttsText.trim()) return;
    setTtsLoading(true);
    setTtsError(null);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText.trim(), voice: ttsVoice, language: 'en-US' }),
      });
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        setTtsError(data.error || 'Voiceover generation failed.');
        return;
      }
      const bytes = Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const buf = await blob.arrayBuffer();
      audioBufferRef.current = buf;
      setAudioUrl(URL.createObjectURL(blob));
      setAudioName(`AI Voiceover (${ttsVoice})`);
      void drawWaveform(buf);
    } catch {
      setTtsError('Could not reach voice synthesis endpoint.');
    } finally {
      setTtsLoading(false);
    }
  };

  const visibleSfx = SFX_PRESETS.filter(
    (s) => s.name.toLowerCase().includes(sfxSearch.toLowerCase()) || s.category.toLowerCase().includes(sfxSearch.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          Audio & Voice Studio
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          Record voiceovers, inspect waveforms, boost gain to 300%, audition 104 Web Audio DSP voice presets, and play 104 royalty-free synthesized SFX.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          {/* Waveform Deck */}
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="truncate text-sm font-medium text-[#F4F3EF]">{audioName}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleRecord()}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold ${
                    isRecording ? 'bg-red-600 text-white' : 'border border-[#26262F] bg-[#16161C] text-[#F4F3EF]'
                  }`}
                >
                  {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-[#D4AF37]" />}
                  {isRecording ? 'Stop Recording' : 'Record Mic'}
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#26262F] bg-[#16161C] px-3.5 text-xs text-[#C8CED6] hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" /> Import Audio
                </button>
                <input ref={fileRef} type="file" accept="audio/*,video/*" onChange={(e) => void handleFile(e)} className="hidden" />
              </div>
            </div>

            <canvas ref={waveRef} width={760} height={110} className="w-full rounded-lg border border-[#26262F] bg-[#070709]" />

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-[#A4A8B2]">
                <div className="flex justify-between"><span>Master volume (0–300%)</span><span className="font-mono tabular-nums">{Math.round(volume * 100)}%</span></div>
                <input type="range" min={0} max={3} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="noirx-slider mt-1.5" />
              </label>
              <label className="text-xs text-[#A4A8B2]">
                Voice DSP preset (104)
                <select value={selectedVox} onChange={(e) => setSelectedVox(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
                  {VOICE_EFFECT_PRESETS.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!audioBufferRef.current}
                onClick={() => void handlePlayDSP()}
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#070709] disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5" /> Play with DSP Effect
              </button>
              {audioUrl && (
                <a href={audioUrl} download="noirx-audio.wav" className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#26262F] px-3.5 text-xs text-[#C8CED6] hover:text-white">
                  <Download className="h-3.5 w-3.5" /> Download Raw
                </a>
              )}
            </div>
          </div>

          {/* AI Text-to-Speech */}
          <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#F0D278]">Text-to-Speech Voiceover (Gemini TTS)</h2>
            <textarea
              rows={3}
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              className="w-full rounded-lg border border-[#26262F] bg-[#070709] p-3 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
            <div className="flex flex-wrap items-center gap-2">
              <select value={ttsVoice} onChange={(e) => setTtsVoice(e.target.value as typeof ttsVoice)} className="min-h-[38px] rounded-lg border border-[#26262F] bg-[#070709] px-3 text-xs text-white">
                {(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const).map((v) => (
                  <option key={v} value={v}>Voice: {v}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={ttsLoading}
                onClick={() => void handleGenerateTTS()}
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#070709] disabled:opacity-50"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {ttsLoading ? 'Synthesizing...' : 'Generate Voiceover'}
              </button>
            </div>
            {ttsError && <p className="text-xs text-amber-300">{ttsError}</p>}
          </div>
        </div>

        {/* 104 Synthesized SFX Library */}
        <aside className="flex max-h-[560px] flex-col rounded-xl border border-[#26262F] bg-[#0F0F13] p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#F4F3EF]">104 Sound Effects (Web Audio Synth)</h2>
            <p className="text-[11px] text-[#868D98]">Generated live on-device — 100% royalty-free & offline.</p>
          </div>
          <input type="text" value={sfxSearch} onChange={(e) => setSfxSearch(e.target.value)} placeholder="Search SFX (whoosh, impact, chime...)" className="mb-3 w-full rounded-md border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white" />
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {visibleSfx.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => playSynthSFX(String(s.params.type), Number(s.params.freq), Number(s.params.duration))}
                className="flex w-full items-center justify-between rounded-lg border border-[#26262F] bg-[#070709] px-3 py-2 text-left text-xs text-[#C8CED6] hover:border-[#D4AF37]/50 hover:text-[#F0D278]"
              >
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-[10px] text-[#868D98]">{s.category} · {s.tier === 'pro' ? 'Pro' : 'Free'}</div>
                </div>
                <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

// =========================================================================
// 2. CAPTIONS & SUBTITLE STUDIO (108 LANGUAGES + SRT/VTT)
// =========================================================================
function formatTimestamp(sec: number, sep: ',' | '.') {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(ms).padStart(3, '0')}`;
}

export const CaptionsStudio: React.FC<{
  subtitles: SubtitleCue[];
  onChangeSubtitles: (next: SubtitleCue[]) => void;
}> = ({ subtitles, onChangeSubtitles }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [language, setLanguage] = useState('en-US');
  const [translateTo, setTranslateTo] = useState('');
  const [captionStyle, setCaptionStyle] = useState<'gold' | 'silver' | 'neon' | 'obsidian'>('gold');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const exportFile = (format: 'srt' | 'vtt') => {
    const sep = format === 'srt' ? ',' : '.';
    const body = subtitles
      .map((cue, idx) => `${idx + 1}\n${formatTimestamp(cue.start, sep)} --> ${formatTimestamp(cue.end, sep)}\n${cue.text}`)
      .join('\n\n');
    const content = format === 'vtt' ? `WEBVTT\n\n${body}\n` : `${body}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `noirx-subtitles.${format}`;
    a.click();
  };

  const handleTranscribeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      const audioBase64 = btoa(binary);
      const mimeType = (file.type || 'audio/mp3').replace('audio/x-wav', 'audio/wav');
      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          language,
          translateTo: translateTo || undefined,
        }),
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok || !data.transcript) {
        setStatusMsg(data.error || 'Transcription failed.');
        return;
      }
      const sentences = data.transcript
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const generated: SubtitleCue[] = sentences.map((text, idx) => ({
        id: `cue-${Date.now()}-${idx}`,
        start: idx * 3.5,
        end: (idx + 1) * 3.5,
        text,
        speaker: 'Speaker 1',
        language: translateTo || language,
      }));
      onChangeSubtitles(generated);
      setStatusMsg(`Generated ${generated.length} caption cues.`);
    } catch {
      setStatusMsg('Could not transcribe audio file.');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const styleClasses = {
    gold: 'text-[#F0D278] bg-[#070709]/85 border-[#D4AF37]/40',
    silver: 'text-[#ECEEF2] bg-[#0F1218]/85 border-[#C8CED6]/40',
    neon: 'text-cyan-200 bg-[#050B10]/90 border-cyan-400/50',
    obsidian: 'text-white bg-black/90 border-white/15',
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26262F] pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Captions & Subtitle Studio
          </h1>
          <p className="mt-1 text-xs text-[#A4A8B2]">
            Automatic transcription via Gemini, Roman Urdu & 100+ language slots, karaoke preview, and SRT/VTT file export.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => exportFile('srt')} className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 text-xs font-semibold text-[#070709]">
            <Download className="h-3.5 w-3.5" /> Export SRT
          </button>
          <button type="button" onClick={() => exportFile('vtt')} className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#26262F] bg-[#16161C] px-3.5 text-xs text-white">
            Export VTT
          </button>
        </div>
      </div>

      {/* Live Karaoke Preview */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#26262F] bg-[#070709] p-8 text-center">
        <div className={`rounded-xl border px-6 py-3 text-lg font-semibold ${styleClasses[captionStyle]}`}>
          {subtitles[0]?.text || 'Your styled captions preview here.'}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['gold', 'silver', 'neon', 'obsidian'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setCaptionStyle(s)}
              className={`rounded-md px-3 py-1.5 text-xs capitalize ${captionStyle === s ? 'bg-[#D4AF37] text-[#070709] font-medium' : 'bg-[#16161C] text-[#A4A8B2]'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Transcription Controls */}
      <div className="grid gap-3 rounded-xl border border-[#26262F] bg-[#0F0F13] p-4 sm:grid-cols-3 sm:items-end">
        <label className="text-xs text-[#A4A8B2]">
          Source language ({LANGUAGES_100.length} slots)
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
            {LANGUAGES_100.map((l) => (
              <option key={l.code} value={l.code}>{l.name} — {l.native}</option>
            ))}
          </select>
        </label>
        <label className="text-xs text-[#A4A8B2]">
          Translate to (optional)
          <select value={translateTo} onChange={(e) => setTranslateTo(e.target.value)} className="mt-1 w-full rounded-lg border border-[#26262F] bg-[#070709] px-2.5 py-2 text-xs text-white">
            <option value="">Keep original language</option>
            {LANGUAGES_100.slice(0, 30).map((l) => (
              <option key={l.code} value={l.name}>{l.name}</option>
            ))}
          </select>
        </label>
        <div>
          <button
            type="button"
            disabled={loading}
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#070709] disabled:opacity-50"
          >
            <Subtitles className="h-3.5 w-3.5" />
            {loading ? 'Transcribing...' : 'Upload Audio to Transcribe'}
          </button>
          <input ref={fileRef} type="file" accept="audio/*" onChange={(e) => void handleTranscribeFile(e)} className="hidden" />
        </div>
      </div>

      {statusMsg && <p className="text-xs text-[#F0D278]">{statusMsg}</p>}

      {/* Manual Cue Editor */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F4F3EF]">Subtitle Cues ({subtitles.length})</h2>
          <button
            type="button"
            onClick={() => {
              const lastEnd = subtitles[subtitles.length - 1]?.end ?? 0;
              onChangeSubtitles([...subtitles, { id: `cue-${Date.now()}`, start: lastEnd + 0.2, end: lastEnd + 3.2, text: 'New subtitle line', speaker: 'Speaker 1' }]);
            }}
            className="text-xs font-medium text-[#D4AF37] hover:underline"
          >
            + Add Cue
          </button>
        </div>

        {subtitles.map((cue, idx) => (
          <div key={cue.id} className="grid gap-2 rounded-lg border border-[#26262F] bg-[#0F0F13] p-3 sm:grid-cols-[150px_1fr_auto] sm:items-center">
            <div className="flex items-center gap-1.5 font-mono text-xs text-[#A4A8B2]">
              <input
                type="number"
                step={0.1}
                value={cue.start}
                onChange={(e) => onChangeSubtitles(subtitles.map((c, i) => (i === idx ? { ...c, start: Number(e.target.value) } : c)))}
                className="w-16 rounded border border-[#26262F] bg-[#070709] px-1.5 py-1 text-white tabular-nums"
              />
              <span>→</span>
              <input
                type="number"
                step={0.1}
                value={cue.end}
                onChange={(e) => onChangeSubtitles(subtitles.map((c, i) => (i === idx ? { ...c, end: Number(e.target.value) } : c)))}
                className="w-16 rounded border border-[#26262F] bg-[#070709] px-1.5 py-1 text-white tabular-nums"
              />
            </div>
            <input
              type="text"
              value={cue.text}
              onChange={(e) => onChangeSubtitles(subtitles.map((c, i) => (i === idx ? { ...c, text: e.target.value } : c)))}
              className="w-full rounded border border-[#26262F] bg-[#070709] px-2.5 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => onChangeSubtitles(subtitles.filter((c) => c.id !== cue.id))}
              className="p-1.5 text-[#707580] hover:text-red-400"
              aria-label="Delete cue"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
