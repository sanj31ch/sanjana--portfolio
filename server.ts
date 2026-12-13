import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PORTFOLIO_DATA } from './src/data/seedData';
import type { ContactMessage, PortfolioData } from './src/types/portfolio';
import { generateProjectZipBuffer } from './scripts/create-zip';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_PATH = path.join(DATA_DIR, 'portfolio-db.json');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface LocalDatabase {
  portfolio: PortfolioData;
  messages: ContactMessage[];
}

function loadDatabase(): LocalDatabase {
  if (!fs.existsSync(DB_PATH)) {
    const initial: LocalDatabase = {
      portfolio: structuredClone(INITIAL_PORTFOLIO_DATA),
      messages: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as LocalDatabase;
}

function saveDatabase(db: LocalDatabase): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Ephemeral HMAC signing key fallback for local preview sessions
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role: string;
      exp: number;
    };
    return parsed.role === 'admin' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireLocalAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = auth.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  next();
}

function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '75mb' }));

  // Serve uploaded files safely
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public Portfolio Read Endpoint (returns only published content, hides phone if show_phone is false)
  app.get('/api/portfolio', (req, res) => {
    const db = loadDatabase();
    const auth = req.headers.authorization || '';
    const isAdmin = auth.startsWith('Bearer ') && verifyAdminToken(auth.slice(7).trim());

    const profile = { ...db.portfolio.profile };
    if (!isAdmin && !profile.show_phone) {
      profile.phone = '';
    }

    res.json({
      profile,
      projects: isAdmin
        ? db.portfolio.projects
        : db.portfolio.projects.filter((p) => p.is_published),
      skills: db.portfolio.skills,
      services: isAdmin
        ? db.portfolio.services
        : db.portfolio.services.filter((s) => s.is_published),
      experiences: isAdmin
        ? db.portfolio.experiences
        : db.portfolio.experiences.filter((e) => e.is_published),
      education: db.portfolio.education,
      certifications: isAdmin
        ? db.portfolio.certifications
        : db.portfolio.certifications.filter((c) => c.is_published),
    });
  });

  // Public Contact Form Submission
  app.post('/api/contact', (req, res) => {
    const { sender_name, sender_email, service_interest, subject, message } = req.body ?? {};
    if (
      typeof sender_name !== 'string' ||
      typeof sender_email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      res.status(400).json({ error: 'All required fields must be valid text.' });
      return;
    }

    const cleanName = sender_name.trim();
    const cleanEmail = sender_email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const cleanInterest =
      typeof service_interest === 'string' && service_interest.trim()
        ? service_interest.trim().slice(0, 120)
        : 'General Inquiry';

    if (cleanName.length < 2 || cleanName.length > 120) {
      res.status(400).json({ error: 'Please provide your name (2–120 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 180) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (cleanSubject.length < 2 || cleanSubject.length > 200) {
      res.status(400).json({ error: 'Please include a short subject (2–200 characters).' });
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
      res.status(400).json({ error: 'Message must be between 10 and 4000 characters.' });
      return;
    }

    const db = loadDatabase();
    const entry: ContactMessage = {
      id: crypto.randomUUID(),
      sender_name: cleanName,
      sender_email: cleanEmail,
      service_interest: cleanInterest,
      subject: cleanSubject,
      message: cleanMessage,
      status: 'unread',
      created_at: new Date().toISOString(),
    };
    db.messages.unshift(entry);
    saveDatabase(db);
    res.status(201).json({ ok: true, id: entry.id });
  });

  // Admin Auth Configuration Check (never allows public password creation)
  app.get('/api/admin/status', (_req, res) => {
    const hasEnvPass = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim());
    res.json({ configured: hasEnvPass });
  });

  // Admin Login (Strictly verified against server-side ADMIN_EMAIL & ADMIN_PASSWORD)
  app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const envEmail = (process.env.ADMIN_EMAIL || 'sanjanachinta127@gmail.com').trim().toLowerCase();

    if (!envPass) {
      res.status(503).json({
        error:
          'Admin login is not configured on the server yet. Set ADMIN_PASSWORD in your environment secrets or connect Supabase Auth.',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailMatches =
      normalizedEmail.length === envEmail.length &&
      crypto.timingSafeEqual(Buffer.from(normalizedEmail), Buffer.from(envEmail));

    const passBuf = Buffer.from(password);
    const envPassBuf = Buffer.from(envPass);
    const passMatches =
      passBuf.length === envPassBuf.length && crypto.timingSafeEqual(passBuf, envPassBuf);

    if (!emailMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Protected Admin Save Portfolio Data
  app.put('/api/admin/portfolio', requireLocalAdmin, (req, res) => {
    const payload = req.body as PortfolioData;
    if (!payload || !payload.profile || !Array.isArray(payload.projects)) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }

    // Validate URLs on profile and projects
    if (
      !isSafeUrl(payload.profile.github_url) ||
      !isSafeUrl(payload.profile.linkedin_url) ||
      !isSafeUrl(payload.profile.profile_image_url) ||
      !isSafeUrl(payload.profile.resume_url)
    ) {
      res.status(400).json({ error: 'Invalid URL scheme in profile fields.' });
      return;
    }
    for (const p of payload.projects) {
      if (
        !isSafeUrl(p.video_url) ||
        !isSafeUrl(p.github_url) ||
        !isSafeUrl(p.live_url) ||
        p.images.some((img) => !isSafeUrl(img))
      ) {
        res.status(400).json({ error: `Invalid URL scheme in project "${p.title}".` });
        return;
      }
    }

    const db = loadDatabase();
    db.portfolio = payload;
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Protected Admin Upload Endpoint (images, videos, resume PDF)
  const ALLOWED_MIMES: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'application/pdf': '.pdf',
  };

  app.post('/api/admin/upload', requireLocalAdmin, (req, res) => {
    const { mimeType, base64Data, folder } = req.body ?? {};
    if (typeof mimeType !== 'string' || typeof base64Data !== 'string') {
      res.status(400).json({ error: 'Invalid upload payload.' });
      return;
    }
    const ext = ALLOWED_MIMES[mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Unsupported file type.' });
      return;
    }

    const safeFolder =
      typeof folder === 'string' && /^[a-z0-9_-]{1,32}$/i.test(folder) ? folder : 'media';
    const targetDir = path.resolve(UPLOADS_DIR, safeFolder);
    if (!targetDir.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid folder path.' });
      return;
    }
    fs.mkdirSync(targetDir, { recursive: true });

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength > 50 * 1024 * 1024) {
      res.status(400).json({ error: 'File exceeds 50MB upload limit.' });
      return;
    }

    const filename = `${crypto.randomUUID()}${ext}`;
    const fullPath = path.resolve(targetDir, filename);
    if (!fullPath.startsWith(targetDir + path.sep)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }
    fs.writeFileSync(fullPath, buffer);
    res.json({ url: `/uploads/${safeFolder}/${filename}` });
  });

  // Protected Admin Delete Uploaded File
  app.delete('/api/admin/upload', requireLocalAdmin, (req, res) => {
    const { url } = req.body ?? {};
    if (typeof url !== 'string' || !url.startsWith('/uploads/')) {
      res.json({ ok: true });
      return;
    }
    const rel = url.replace(/^\/uploads\//, '');
    const target = path.resolve(UPLOADS_DIR, rel);
    if (target.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    res.json({ ok: true });
  });

  // Protected Admin Contact Messages
  app.get('/api/admin/messages', requireLocalAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({ messages: db.messages });
  });

  app.patch('/api/admin/messages/:id', requireLocalAdmin, (req, res) => {
    const { status } = req.body ?? {};
    if (status !== 'unread' && status !== 'read' && status !== 'archived') {
      res.status(400).json({ error: 'Invalid message status.' });
      return;
    }
    const db = loadDatabase();
    const target = db.messages.find((m) => m.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    target.status = status;
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.delete('/api/admin/messages/:id', requireLocalAdmin, (req, res) => {
    const db = loadDatabase();
    db.messages = db.messages.filter((m) => m.id !== req.params.id);
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Live Downloadable Complete Project ZIP Endpoint
  app.get('/api/export-zip', async (_req, res) => {
    try {
      const zipBuffer = await generateProjectZipBuffer(ROOT_DIR);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="sanjana-chinta-portfolio.zip"'
      );
      res.setHeader('Content-Length', String(zipBuffer.byteLength));
      res.send(zipBuffer);
    } catch (err) {
      console.error('Failed to generate project ZIP:', err);
      res.status(500).json({ error: 'Failed to generate ZIP archive.' });
    }
  });

  // Vite middleware in dev, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
