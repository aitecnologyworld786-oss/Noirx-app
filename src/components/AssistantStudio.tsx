import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

type AssistantMode = 'script' | 'scenes' | 'transitions' | 'captions' | 'filters' | 'thumbnail' | 'seo' | 'help' | 'chat';

const MODES: Array<{ id: AssistantMode; label: string; sample: string }> = [
  { id: 'script', label: 'Video Script', sample: 'Write a 30-second luxury launch script for a matte black sports coupe.' },
  { id: 'scenes', label: 'Scene Prompts', sample: 'Break a 20-second dark minimalist watch commercial into 4 shot prompts.' },
  { id: 'transitions', label: 'Transitions', sample: 'Suggest pacing cuts and transitions for a high-energy automotive reel.' },
  { id: 'captions', label: 'Captions', sample: 'Write crisp punchy captions in Roman Urdu for a tech unboxing video.' },
  { id: 'filters', label: 'Color & Filters', sample: 'Give me grading sliders for a moody rainy Tokyo street film look.' },
  { id: 'thumbnail', label: 'Thumbnails', sample: 'Give 3 YouTube thumbnail concepts for a cinematic editing tutorial.' },
  { id: 'seo', label: 'Titles & Tags', sample: 'Write titles, description, hashtags and tags for a car rolling-shot edit.' },
  { id: 'help', label: 'Tool Guide', sample: 'How do I animate opacity and scale with keyframes inside NOIRX?' },
];

export const AssistantStudio: React.FC = () => {
  const [mode, setMode] = useState<AssistantMode>('script');
  const [prompt, setPrompt] = useState(MODES[0].sample);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setOutput('');
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt: prompt.trim() }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        setError(data.error || 'Assistant request failed. Verify GEMINI_API_KEY in Settings > Secrets.');
      } else {
        setOutput(data.text);
      }
    } catch {
      setError('Could not reach NOIRX AI assistant server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-[#26262F] pb-4">
        <h1 className="text-2xl font-semibold text-[#F4F3EF]" style={{ fontFamily: 'var(--font-display)' }}>
          NOIRX AI Assistant
        </h1>
        <p className="mt-1 text-xs text-[#A4A8B2]">
          Write scripts, shot lists, captions, color grades, thumbnail ideas, and YouTube metadata directly via server-side Gemini.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              setPrompt(m.sample);
            }}
            className={`min-h-[36px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === m.id ? 'bg-[#D4AF37] text-[#070709]' : 'border border-[#26262F] bg-[#0F0F13] text-[#C8CED6] hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-4">
        <textarea
          rows={4}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask NOIRX AI anything about your project..."
          className="w-full rounded-lg border border-[#26262F] bg-[#070709] p-3 text-sm text-white outline-none focus:border-[#D4AF37]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 text-xs font-semibold text-[#070709] disabled:opacity-50 hover:bg-[#F0D278]"
          >
            <Send className="h-3.5 w-3.5" />
            {loading ? 'Thinking...' : 'Generate Response'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-amber-500/35 bg-[#1B1406] p-4 text-xs text-amber-200">
          {error}
        </div>
      )}

      {output && (
        <div className="rounded-xl border border-[#26262F] bg-[#0F0F13] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
            <Sparkles className="h-3.5 w-3.5" /> Response
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#E8E7E3]">{output}</div>
        </div>
      )}
    </div>
  );
};
