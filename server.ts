import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Server-side Gemini clients (only initialized when key exists)
const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Seedance 2.5 official API check — NEVER spoof or substitute another model!
const seedanceApiKey = process.env.SEEDANCE_API_KEY?.trim() || '';
const seedanceEndpoint = process.env.SEEDANCE_API_URL?.trim() || '';

// Simple local persistent account store (since user declined Firebase setup)
// Passwords are always hashed with crypto.scryptSync + per-user random salt.
interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  passwordHash: string;
  salt: string;
  createdAt: string;
  plan: 'free' | 'pro_pending';
}

interface SessionEntry {
  userId: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: number;
}

const DATA_DIR = path.resolve(__dirname, '.noirx-data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const AUDIT_FILE = path.join(DATA_DIR, 'errors.json');

const sessions = new Map<string, SessionEntry>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadUsers(): StoredUser[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(USERS_FILE)) return [];
    const raw = fs.readFileSync(USERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

function logServerError(scope: string, message: string) {
  try {
    ensureDataDir();
    let list: Array<{ id: string; scope: string; message: string; at: string }> = [];
    if (fs.existsSync(AUDIT_FILE)) {
      list = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8')) || [];
    }
    list.unshift({ id: crypto.randomUUID(), scope, message: message.slice(0, 400), at: new Date().toISOString() });
    fs.writeFileSync(AUDIT_FILE, JSON.stringify(list.slice(0, 50), null, 2), 'utf-8');
  } catch {
    // ignore logging failure
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function extractBearer(req: Request): SessionEntry | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > SESSION_TTL_MS) {
    sessions.delete(token);
    return null;
  }
  return entry;
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = extractBearer(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  (req as Request & { session?: SessionEntry }).session = session;
  next();
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key permission error. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Quota exceeded for this model. Image generation models require a billing-enabled API key in Settings > Secrets.',
    };
  }
  return { status: 500, message: raw.slice(0, 260) || 'AI request failed.' };
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '16mb' }));

// Security headers (no X-Frame-Options so AI Studio preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// --- Health & Honest Capability Status ---
app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(ai),
    seedanceConfigured: Boolean(seedanceApiKey && seedanceEndpoint),
    seedanceStatus: seedanceApiKey && seedanceEndpoint ? 'connected' : 'Awaiting authorised API access',
    paymentsEnabled: false,
    payoutProvider: 'Payoneer only (disabled pending verified compliant integration)',
    cloudSync: 'local-only',
    serverTime: new Date().toISOString(),
  });
});

// --- Local Server Authentication (scrypt + in-memory Bearer tokens) ---
const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(60),
});

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(128),
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide a valid name, email, and password (minimum 8 characters).' });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();
  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email,
    displayName: parsed.data.displayName.trim(),
    role: users.length === 0 ? 'admin' : 'user',
    passwordHash: hashPassword(parsed.data.password, salt),
    salt,
    createdAt: new Date().toISOString(),
    plan: 'free',
  };
  users.push(user);
  saveUsers(users);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId: user.id, email: user.email, role: user.role, createdAt: Date.now() });
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
      plan: user.plan,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email and password.' });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();
  const users = loadUsers();
  const user = users.find((u) => u.email === email);
  if (!user || !verifyPassword(parsed.data.password, user.salt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId: user.id, email: user.email, role: user.role, createdAt: Date.now() });
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
      plan: user.plan,
    },
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const session = (req as Request & { session?: SessionEntry }).session!;
  const user = loadUsers().find((u) => u.id === session.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
      plan: user.plan,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    sessions.delete(auth.slice(7).trim());
  }
  res.json({ ok: true });
});

app.delete('/api/auth/account', requireAuth, (req, res) => {
  const session = (req as Request & { session?: SessionEntry }).session!;
  const users = loadUsers().filter((u) => u.id !== session.userId);
  saveUsers(users);
  for (const [token, entry] of sessions.entries()) {
    if (entry.userId === session.userId) sessions.delete(token);
  }
  res.json({ ok: true });
});

// Admin summary endpoint (only for authenticated admins)
app.get('/api/admin/overview', requireAuth, (req, res) => {
  const session = (req as Request & { session?: SessionEntry }).session!;
  if (session.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  const users = loadUsers().map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    role: u.role,
    plan: u.plan,
    createdAt: u.createdAt,
  }));
  let errors: Array<{ id: string; scope: string; message: string; at: string }> = [];
  try {
    if (fs.existsSync(AUDIT_FILE)) {
      errors = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8')) || [];
    }
  } catch {
    errors = [];
  }
  res.json({ users, errors });
});

// --- Seedance 2.5 Official API Endpoint (strictly honest!) ---
app.post('/api/seedance/generate', (_req, res) => {
  if (!seedanceApiKey || !seedanceEndpoint) {
    res.status(503).json({
      error: 'Awaiting authorised API access',
      detail: 'Seedance 2.5 official API credentials (SEEDANCE_API_KEY and SEEDANCE_API_URL) are not configured on the server. NOIRX never substitutes another model under the Seedance 2.5 name.',
    });
    return;
  }
  res.status(501).json({
    error: 'Awaiting authorised API access',
    detail: 'Official Seedance 2.5 adapter endpoint awaits verified vendor schema documentation.',
  });
});

// --- AI Assistant (gemini-helium via Interactions API) ---
const assistantSchema = z.object({
  mode: z.enum(['script', 'scenes', 'transitions', 'captions', 'filters', 'thumbnail', 'seo', 'help', 'chat']).default('chat'),
  prompt: z.string().min(1).max(4000),
  language: z.string().max(40).optional(),
});

app.post('/api/ai/assistant', async (req, res) => {
  if (!ai) {
    res.status(503).json({ error: 'AI service is not configured. Check Settings > Secrets for GEMINI_API_KEY.' });
    return;
  }
  const parsed = assistantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide a valid prompt (1–4000 characters).' });
    return;
  }
  const { mode, prompt, language } = parsed.data;
  const systemInstructions: Record<string, string> = {
    script: 'You are the NOIRX film script director. Write concise, punchy video scripts with timecoded hooks, visual cues, and spoken lines. Avoid fluff.',
    scenes: 'You are a cinematographer breaking ideas into scene-by-scene generation prompts. Include camera angle, lens, movement, lighting, and duration per scene.',
    transitions: 'You are a senior video editor suggesting transitions, pacing cuts, and easing curves suited to the described mood.',
    captions: `You are a caption specialist. Format clean, punchy short-form captions and subtitles${language ? ` in ${language}` : ''}. Preserve natural phrasing.`,
    filters: 'You are a luxury colorist. Recommend specific color grading settings (exposure, contrast, saturation, temperature, vignette, shadows, highlights) and film looks.',
    thumbnail: 'You are a high-CTR YouTube thumbnail art director. Provide 3 strong composition ideas, headline text (under 5 words), contrast strategy, and color pairing.',
    seo: 'You are a creator growth strategist. Generate 3 compelling titles, an SEO description, 10 relevant hashtags, and comma-separated tags.',
    help: 'You are the NOIRX studio guide. Explain editing tools clearly for both Beginner and Professional editors.',
    chat: 'You are the NOIRX creative assistant. Help with video editing, color grading, audio mixing, scripting, captions, and workflows with direct, practical guidance.',
  };
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstructions[mode] || systemInstructions.chat,
      input: prompt,
      store: false,
    });
    res.json({ text: interaction.output_text || '' });
  } catch (err) {
    const info = extractGeminiError(err);
    logServerError('ai/assistant', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

// --- Audio Transcription / Automatic Captions (gemini-3.5-transcribe on v1beta) ---
const transcribeSchema = z.object({
  audioBase64: z.string().min(10).max(14_000_000),
  mimeType: z.enum(['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4']),
  language: z.string().max(40).optional(),
  translateTo: z.string().max(40).optional(),
});

app.post('/api/ai/transcribe', async (req, res) => {
  if (!audioAi) {
    res.status(503).json({ error: 'Transcription requires GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }
  const parsed = transcribeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Upload a valid audio file (max ~10 MB) in MP3, WAV, WebM, OGG, or MP4 format.' });
    return;
  }
  try {
    const { audioBase64, mimeType, language, translateTo } = parsed.data;
    const normalizedMime = mimeType === 'audio/mp3' ? 'audio/mpeg' : mimeType;
    const instruction = translateTo
      ? `Transcribe this audio accurately${language ? ` (spoken language hint: ${language})` : ''} and translate the transcript into ${translateTo}. Output the spoken text clearly with natural punctuation and sentence breaks.`
      : `Transcribe this audio accurately${language ? ` (language hint: ${language})` : ''}. Output clean, punctuated text split by sentence.`;
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        { type: 'audio', data: audioBase64, mime_type: normalizedMime },
        { type: 'text', text: instruction },
      ],
      store: false,
    });
    res.json({ transcript: interaction.output_text || '' });
  } catch (err) {
    const info = extractGeminiError(err);
    logServerError('ai/transcribe', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

// --- Text-to-Speech Voiceover (gemini-3.8-flash-lite-tts on v1beta) ---
const ttsSchema = z.object({
  text: z.string().min(1).max(2000),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
  language: z.string().max(16).default('en-US'),
  style: z.string().max(160).optional(),
});

app.post('/api/ai/tts', async (req, res) => {
  if (!audioAi) {
    res.status(503).json({ error: 'Voiceover synthesis requires GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter text (1–2000 chars) and select a valid voice.' });
    return;
  }
  try {
    const { text, voice, language, style } = parsed.data;
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          ...(style
            ? { annotations: [{ type: 'speech_metadata', style }] }
            : {}),
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ language, voice }],
      },
      store: false,
    });
    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned by voice synthesizer.' });
      return;
    }
    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const info = extractGeminiError(err);
    logServerError('ai/tts', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

// --- AI Image Generation & Editing (gemini-3.1-flash-lite-image) ---
const imageGenSchema = z.object({
  prompt: z.string().min(1).max(2000),
  aspectRatio: z.enum(['1:1', '16:9', '9:16', '4:3', '3:4', '4:5', '21:9']).default('1:1'),
  sourceImageBase64: z.string().max(10_000_000).optional(),
  sourceMimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']).optional(),
});

app.post('/api/ai/image', async (req, res) => {
  if (!ai) {
    res.status(503).json({ error: 'Image generation requires GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }
  const parsed = imageGenSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide a valid image prompt and aspect ratio.' });
    return;
  }
  try {
    const { prompt, aspectRatio, sourceImageBase64, sourceMimeType } = parsed.data;
    const input =
      sourceImageBase64 && sourceMimeType
        ? [
            { type: 'image' as const, data: sourceImageBase64, mime_type: sourceMimeType },
            { type: 'text' as const, text: prompt },
          ]
        : prompt;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input,
      response_format: {
        type: 'image',
        aspect_ratio: aspectRatio,
      },
      store: false,
    });
    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({ error: 'No image output returned by the model.' });
      return;
    }
    res.json({
      imageBase64: img.data,
      mimeType: img.mime_type || 'image/png',
    });
  } catch (err) {
    const info = extractGeminiError(err);
    logServerError('ai/image', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

// --- Frontend Serving (Vite Dev Middleware or Static Production) ---
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    // HMR is disabled in this environment; skip only the doomed WebSocket connect()
    // while keeping Vite's style injection and helper exports intact.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const mod = await vite.transformRequest('/@vite/client');
        if (!mod?.code) {
          next();
          return;
        }
        const patched = mod.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR disabled */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;'
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOIRX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NOIRX server:', err);
  process.exit(1);
});
