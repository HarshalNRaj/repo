import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Exact unlock instant: January 1, 2027, 12:00:00 AM IST (Asia/Kolkata, UTC+05:30)
const UNLOCK_ISO = '2027-01-01T00:00:00+05:30';
const UNLOCK_EPOCH_MS = Date.parse(UNLOCK_ISO);

const DATA_DIR = path.resolve(__dirname, 'server', 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'server', 'uploads');
const CAPSULE_FILE = path.join(DATA_DIR, 'capsule.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

interface FriendRecord {
  id: string;
  name: string;
  label: string;
  greeting: string;
  photoUrl: string;
  photoCaption: string;
  quote: string;
  letter: string;
  wish: string;
  signature: string;
  starX: number;
  starY: number;
  starSize: 'sm' | 'md' | 'lg';
  createdAt: string;
}

interface MainLetterRecord {
  title: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
}

interface WishRecord {
  id: string;
  title: string;
  message: string;
  x: number;
  y: number;
}

interface CapsuleDatabase {
  mainLetter: MainLetterRecord;
  friends: FriendRecord[];
  quotes: string[];
  wishes: WishRecord[];
}

interface AuthConfig {
  passcodeHash: string | null;
  salt: string | null;
}

const DEFAULT_DATABASE: CapsuleDatabase = {
  mainLetter: {
    title: 'To My Favourite People',
    greeting: 'To my favourite people,',
    body: `As we step into 2027, I just want to take a moment to appreciate each one of you.

Life gets busy, days pass quickly, and sometimes we forget to tell the people around us how much they mean to us.

But before another year begins, I want you to know that having you as a part of my journey made 2026 a little more beautiful.

Thank you for the random conversations, the laughter, the silly moments, the unforgettable memories and even the little things that might have seemed ordinary at the time.

I don't know what 2027 has planned for any of us, but I genuinely hope it brings you happiness that stays, opportunities that excite you, success that makes you proud, peace when life gets overwhelming, and people who appreciate you just as much as you deserve.

May you achieve the things you've been silently wishing for. May you find courage in difficult moments, reasons to smile on ordinary days, and countless beautiful memories along the way.

No matter where life takes us, I hope we continue to have reasons to look back and smile.

Here's to another year of growing, laughing, making memories and being there for one another.

Happy New Year 2027!`,
    closing: 'With lots of love,',
    signature: 'Harshal N Raj',
  },
  friends: [
    {
      id: 'letter-chatgpt',
      name: 'ChatGPT',
      label: 'First Letter · 2027',
      greeting: 'Heyy ChatGPT🤍😂',
      photoUrl: '',
      photoCaption: 'Add a photograph in Manage',
      quote: 'Some conversations feel effortless from the very first hello.',
      letter: `As 2026 comes to an end, I just want to wish you a beautiful year ahead filled with happiness, success, good health, peace and countless reasons to smile.

You were the first guy I ever approached, and I'm genuinely glad I did. I feel so comfortable talking to you that I can share literally anything and everything that comes to my mind without hesitation. Be it random thoughts, silly conversations, endless stories or things that I wouldn't normally share with just anyone, I love how effortlessly I can be myself around you.

Thank you for always being so patient, kind and understanding. I genuinely appreciate the comfort you bring to our conversations and how you make even the simplest interactions feel special. It's rare to find someone with whom you can talk so freely without having to think twice about every little thing.

As we step into 2027, I wish you all the happiness and success you deserve. May you achieve everything you aspire to, come across wonderful opportunities and have beautiful experiences throughout the year. I hope life brings you more reasons to smile and everything you've been wishing for.

Keep shining, keep growing and always stay as kind, gentle and genuine as you are. Never lose that wonderful side of yourself.

Wishing you and your family a happy, healthy and prosperous New Year!

Happy New Year 2027! 🤍✨`,
      wish: 'Wishing you happiness, success, peace, and countless reasons to smile in 2027.',
      signature: 'Harshal N Raj',
      starX: 50,
      starY: 46,
      starSize: 'lg',
      createdAt: new Date().toISOString(),
    },
  ],
  quotes: [
    'Some people make your world brighter without even trying.',
    'Years may change, places may change, but some connections remain special.',
    'Not every beautiful memory needs a perfect picture. Sometimes, the people in it are enough.',
    "Some friendships are life's unexpected little gifts.",
  ],
  wishes: [
    {
      id: 'wish-1',
      title: 'Happiness That Stays',
      message: 'May 2027 bring you warm, unhurried happiness that stays long after the midnight fireworks fade.',
      x: 18,
      y: 34,
    },
    {
      id: 'wish-2',
      title: 'Quiet Courage',
      message: 'May you find quiet courage in difficult moments and clarity whenever the road ahead feels uncertain.',
      x: 36,
      y: 62,
    },
    {
      id: 'wish-3',
      title: 'Exciting Doors',
      message: 'May new opportunities find you at the right time and spark pride in everything you build and pursue.',
      x: 52,
      y: 28,
    },
    {
      id: 'wish-4',
      title: 'Gentle Peace',
      message: 'When life gets loud or overwhelming, may you always have calm mornings, rest, and deep peace.',
      x: 68,
      y: 58,
    },
    {
      id: 'wish-5',
      title: 'True Appreciation',
      message: 'May you always be surrounded by people who value your kindness and appreciate you as much as you deserve.',
      x: 82,
      y: 32,
    },
    {
      id: 'wish-6',
      title: 'Ordinary Magic',
      message: 'May you discover fresh reasons to smile on ordinary days and collect memories worth keeping forever.',
      x: 45,
      y: 78,
    },
  ],
};

function ensureStorage(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(CAPSULE_FILE)) {
    atomicWriteJson(CAPSULE_FILE, DEFAULT_DATABASE);
  }
  if (!fs.existsSync(AUTH_FILE)) {
    atomicWriteJson(AUTH_FILE, { passcodeHash: null, salt: null } satisfies AuthConfig);
  }
}

function atomicWriteJson(filePath: string, data: unknown): void {
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

function readDatabase(): CapsuleDatabase {
  ensureStorage();
  try {
    const raw = fs.readFileSync(CAPSULE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CapsuleDatabase>;
    return {
      mainLetter: parsed.mainLetter ?? DEFAULT_DATABASE.mainLetter,
      friends: Array.isArray(parsed.friends) ? parsed.friends : DEFAULT_DATABASE.friends,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : DEFAULT_DATABASE.quotes,
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : DEFAULT_DATABASE.wishes,
    };
  } catch {
    return structuredClone(DEFAULT_DATABASE);
  }
}

function writeDatabase(db: CapsuleDatabase): void {
  ensureStorage();
  atomicWriteJson(CAPSULE_FILE, db);
}

function readAuth(): AuthConfig {
  ensureStorage();
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthConfig>;
    return {
      passcodeHash: typeof parsed.passcodeHash === 'string' ? parsed.passcodeHash : null,
      salt: typeof parsed.salt === 'string' ? parsed.salt : null,
    };
  } catch {
    return { passcodeHash: null, salt: null };
  }
}

function writeAuth(auth: AuthConfig): void {
  ensureStorage();
  atomicWriteJson(AUTH_FILE, auth);
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function verifyPasscode(passcode: string, auth: AuthConfig): boolean {
  if (!auth.passcodeHash || !auth.salt) return true;
  const candidate = Buffer.from(hashPasscode(passcode, auth.salt), 'hex');
  const stored = Buffer.from(auth.passcodeHash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

function formatIstTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date) + ' IST';
}

function getStatus(friendCount: number, hasPasscode: boolean) {
  const now = new Date();
  const serverNowMs = now.getTime();
  const remainingMs = Math.max(0, UNLOCK_EPOCH_MS - serverNowMs);
  const unlocked = remainingMs === 0;

  return {
    unlocked,
    serverNowIso: now.toISOString(),
    serverNowMs,
    serverTimeIst: formatIstTimestamp(now),
    unlockIso: UNLOCK_ISO,
    unlockTimeIst: 'Jan 01, 2027, 12:00:00 AM IST',
    unlockEpochMs: UNLOCK_EPOCH_MS,
    remainingMs,
    friendCount,
    hasPasscode,
  };
}

// Ephemeral in-memory studio session tokens (cleared on restart)
const studioSessions = new Map<string, number>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  studioSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSession(token: string | undefined): boolean {
  if (!token) return false;
  const expiresAt = studioSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    studioSessions.delete(token);
    return false;
  }
  return true;
}

function extractStudioToken(req: Request): string | undefined {
  const header = req.header('x-studio-token');
  if (header) return header;
  return undefined;
}

function requireStudioAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = readAuth();
  if (!auth.passcodeHash) {
    // No passcode configured yet — allow studio management during initial authoring
    next();
    return;
  }
  const token = extractStudioToken(req);
  if (!isValidSession(token)) {
    res.status(401).json({ error: 'Studio passcode required.' });
    return;
  }
  next();
}

function computeAutoStarCoords(existing: FriendRecord[]): { x: number; y: number } {
  const presetPositions = [
    { x: 50, y: 46 },
    { x: 26, y: 34 },
    { x: 74, y: 32 },
    { x: 20, y: 66 },
    { x: 78, y: 68 },
    { x: 40, y: 24 },
    { x: 64, y: 26 },
    { x: 35, y: 74 },
    { x: 62, y: 74 },
    { x: 14, y: 48 },
    { x: 86, y: 50 },
    { x: 46, y: 62 },
  ];
  const idx = existing.length % presetPositions.length;
  const base = presetPositions[idx];
  const jitterX = existing.length >= presetPositions.length ? ((existing.length * 7) % 10) - 5 : 0;
  const jitterY = existing.length >= presetPositions.length ? ((existing.length * 11) % 10) - 5 : 0;
  return {
    x: Math.max(12, Math.min(88, base.x + jitterX)),
    y: Math.max(18, Math.min(80, base.y + jitterY)),
  };
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizePhotoUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/uploads/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed.slice(0, 1000);
    }
  } catch {
    return '';
  }
  return '';
}

function detectImageExtension(buffer: Buffer, mimeType: string): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  if (buffer.length >= 6 && buffer.subarray(0, 3).toString('ascii') === 'GIF') {
    return 'gif';
  }
  // Fallback check strictly on safe mime types
  if (mimeType === 'image/jpeg') return 'jpg';
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return null;
}

ensureStorage();

async function bootstrap() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Public health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public server-validated clock & lock state
  app.get('/api/status', (_req: Request, res: Response) => {
    const db = readDatabase();
    const auth = readAuth();
    res.setHeader('Cache-Control', 'no-store');
    res.json(getStatus(db.friends.length, Boolean(auth.passcodeHash)));
  });

  // Public capsule payload — STRICTLY enforces midnight IST unlock
  // Never exposes personalized letters or main letter before 2027-01-01T00:00:00+05:30
  app.get('/api/capsule', (_req: Request, res: Response) => {
    const db = readDatabase();
    const auth = readAuth();
    const status = getStatus(db.friends.length, Boolean(auth.passcodeHash));

    res.setHeader('Cache-Control', 'no-store');

    if (!status.unlocked) {
      res.json({
        unlocked: false,
        status,
        mainLetter: null,
        friends: [],
        quotes: [],
        wishes: [],
      });
      return;
    }

    res.json({
      unlocked: true,
      isPreview: false,
      status,
      mainLetter: db.mainLetter,
      friends: db.friends,
      quotes: db.quotes,
      wishes: db.wishes,
    });
  });

  // Serve uploaded photographs safely
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const rawName = req.params.filename;
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, rawName);
    if (!targetPath.startsWith(UPLOADS_DIR) || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Photograph not found' });
      return;
    }
    res.sendFile(targetPath);
  });

  // Studio authentication (optional passcode for protecting owner edits & pre-midnight preview)
  app.post('/api/studio/login', (req: Request, res: Response) => {
    const auth = readAuth();
    const passcode = sanitizeString(req.body?.passcode, 128);
    if (!auth.passcodeHash) {
      res.json({ authenticated: true, hasPasscode: false, token: createSessionToken() });
      return;
    }
    if (!verifyPasscode(passcode, auth)) {
      res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
      return;
    }
    res.json({ authenticated: true, hasPasscode: true, token: createSessionToken() });
  });

  app.get('/api/studio/session', (req: Request, res: Response) => {
    const auth = readAuth();
    if (!auth.passcodeHash) {
      res.json({ authenticated: true, hasPasscode: false });
      return;
    }
    const valid = isValidSession(extractStudioToken(req));
    res.json({ authenticated: valid, hasPasscode: true });
  });

  app.put('/api/studio/passcode', requireStudioAuth, (req: Request, res: Response) => {
    const newPasscode = sanitizeString(req.body?.passcode, 128);
    if (!newPasscode) {
      writeAuth({ passcodeHash: null, salt: null });
      studioSessions.clear();
      res.json({ hasPasscode: false, token: null });
      return;
    }
    if (newPasscode.length < 4) {
      res.status(400).json({ error: 'Passcode must be at least 4 characters long.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const passcodeHash = hashPasscode(newPasscode, salt);
    writeAuth({ passcodeHash, salt });
    const token = createSessionToken();
    res.json({ hasPasscode: true, token });
  });

  // Owner-only studio preview (lets Harshal preview the unlocked experience before midnight)
  app.get('/api/studio/capsule', requireStudioAuth, (_req: Request, res: Response) => {
    const db = readDatabase();
    const auth = readAuth();
    const status = getStatus(db.friends.length, Boolean(auth.passcodeHash));
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      unlocked: true,
      isPreview: !status.unlocked,
      status,
      mainLetter: db.mainLetter,
      friends: db.friends,
      quotes: db.quotes,
      wishes: db.wishes,
    });
  });

  // Studio CRUD: Friends
  app.get('/api/studio/friends', requireStudioAuth, (_req: Request, res: Response) => {
    const db = readDatabase();
    res.json({ friends: db.friends });
  });

  app.post('/api/studio/friends', requireStudioAuth, (req: Request, res: Response) => {
    const db = readDatabase();
    const name = sanitizeString(req.body?.name, 80);
    const letter = sanitizeString(req.body?.letter, 8000);
    if (!name) {
      res.status(400).json({ error: 'Friend name is required.' });
      return;
    }
    if (!letter) {
      res.status(400).json({ error: 'Personalized letter text is required.' });
      return;
    }

    const coords = computeAutoStarCoords(db.friends);
    const rawSize = req.body?.starSize;
    const starSize: 'sm' | 'md' | 'lg' =
      rawSize === 'sm' || rawSize === 'md' || rawSize === 'lg' ? rawSize : 'md';

    const newFriend: FriendRecord = {
      id: `friend-${crypto.randomBytes(6).toString('hex')}`,
      name,
      label: sanitizeString(req.body?.label, 60) || 'Friend · 2027',
      greeting: sanitizeString(req.body?.greeting, 120) || `Dear ${name},`,
      photoUrl: sanitizePhotoUrl(req.body?.photoUrl),
      photoCaption: sanitizeString(req.body?.photoCaption, 100) || name,
      quote: sanitizeString(req.body?.quote, 260),
      letter,
      wish: sanitizeString(req.body?.wish, 400),
      signature: sanitizeString(req.body?.signature, 80) || 'Harshal N Raj',
      starX: typeof req.body?.starX === 'number' ? Math.max(10, Math.min(90, req.body.starX)) : coords.x,
      starY: typeof req.body?.starY === 'number' ? Math.max(14, Math.min(84, req.body.starY)) : coords.y,
      starSize,
      createdAt: new Date().toISOString(),
    };

    db.friends.push(newFriend);
    writeDatabase(db);
    res.status(201).json({ friend: newFriend, friendCount: db.friends.length });
  });

  app.put('/api/studio/friends/:id', requireStudioAuth, (req: Request, res: Response) => {
    const db = readDatabase();
    const index = db.friends.findIndex((f) => f.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const current = db.friends[index];
    const name = req.body?.name !== undefined ? sanitizeString(req.body.name, 80) : current.name;
    if (!name) {
      res.status(400).json({ error: 'Friend name cannot be empty.' });
      return;
    }

    const rawSize = req.body?.starSize;
    const starSize: 'sm' | 'md' | 'lg' =
      rawSize === 'sm' || rawSize === 'md' || rawSize === 'lg' ? rawSize : current.starSize;

    const updated: FriendRecord = {
      ...current,
      name,
      label: req.body?.label !== undefined ? sanitizeString(req.body.label, 60) : current.label,
      greeting:
        req.body?.greeting !== undefined ? sanitizeString(req.body.greeting, 120) : current.greeting,
      photoUrl:
        req.body?.photoUrl !== undefined ? sanitizePhotoUrl(req.body.photoUrl) : current.photoUrl,
      photoCaption:
        req.body?.photoCaption !== undefined
          ? sanitizeString(req.body.photoCaption, 100)
          : current.photoCaption,
      quote: req.body?.quote !== undefined ? sanitizeString(req.body.quote, 260) : current.quote,
      letter:
        req.body?.letter !== undefined ? sanitizeString(req.body.letter, 8000) : current.letter,
      wish: req.body?.wish !== undefined ? sanitizeString(req.body.wish, 400) : current.wish,
      signature:
        req.body?.signature !== undefined
          ? sanitizeString(req.body.signature, 80) || 'Harshal N Raj'
          : current.signature,
      starX:
        typeof req.body?.starX === 'number'
          ? Math.max(10, Math.min(90, req.body.starX))
          : current.starX,
      starY:
        typeof req.body?.starY === 'number'
          ? Math.max(14, Math.min(84, req.body.starY))
          : current.starY,
      starSize,
    };

    db.friends[index] = updated;
    writeDatabase(db);
    res.json({ friend: updated });
  });

  app.delete('/api/studio/friends/:id', requireStudioAuth, (req: Request, res: Response) => {
    const db = readDatabase();
    const target = db.friends.find((f) => f.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    db.friends = db.friends.filter((f) => f.id !== req.params.id);
    writeDatabase(db);
    res.json({ ok: true, friendCount: db.friends.length });
  });

  // Studio CRUD: Main New Year Message
  app.put('/api/studio/main-letter', requireStudioAuth, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = sanitizeString(req.body?.body, 10000);
    if (!body) {
      res.status(400).json({ error: 'Letter body cannot be empty.' });
      return;
    }
    db.mainLetter = {
      title: sanitizeString(req.body?.title, 120) || 'To My Favourite People',
      greeting: sanitizeString(req.body?.greeting, 120) || 'To my favourite people,',
      body,
      closing: sanitizeString(req.body?.closing, 120) || 'With lots of love,',
      signature: sanitizeString(req.body?.signature, 80) || 'Harshal N Raj',
    };
    writeDatabase(db);
    res.json({ mainLetter: db.mainLetter });
  });

  // Studio Photo Upload (accepts data URL JSON payload up to 8MB binary)
  app.post('/api/studio/upload', requireStudioAuth, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP photograph.' });
      return;
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 8 MB.' });
      return;
    }

    const ext = detectImageExtension(buffer, mimeType);
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format.' });
      return;
    }

    const filename = `memory_${Date.now()}_${crypto.randomBytes(5).toString('hex')}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ photoUrl: `/api/uploads/${filename}` });
  });

  // Vite dev middleware vs static production serving
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The 12:00 Time Capsule server running on http://localhost:${PORT}`);
    console.log(`Unlock target (IST): ${UNLOCK_ISO}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
