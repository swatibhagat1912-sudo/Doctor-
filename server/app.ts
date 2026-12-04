import crypto from 'node:crypto';
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

// Allowlists mirroring src/data/clinicData.ts
const ALLOWED_TIME_SLOTS = new Set([
  'Morning · 9:30 AM – 11:30 AM',
  'Morning · 11:30 AM – 2:00 PM',
  'Evening · 5:30 PM – 7:30 PM',
  'Evening · 7:30 PM – 9:30 PM',
  'Urgent / Emergency Callback',
]);

const ALLOWED_TREATMENTS = new Set([
  'Dental Implants (Titanium / Zirconia)',
  'Painless Root Canal Treatment (RCT)',
  'Orofit Invisible Clear Aligners',
  'Metal / Ceramic Orthodontic Braces',
  'Kids Dentistry (Pediatric Crown / Fluoride / Space Maintainer)',
  'Crowns & Bridges (Monolithic Zirconia / Ceramic / PFM)',
  'Ultrasonic Scaling & Digital X-Ray',
  'Laser Teeth Whitening & Smile Design',
  'Wisdom Tooth / Oral Surgery',
  'General Check-up / Emergency Pain Relief',
]);

const ALLOWED_STATUSES = new Set(['pending', 'confirmed', 'completed', 'cancelled']);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// --- Per-Instance Sliding-Window Rate Limiting ---
const RATE_WINDOW_MS = 15 * 60 * 1000;
const bookingBuckets = new Map<string, number[]>();
const authBuckets = new Map<string, number[]>();

function checkRateLimit(
  buckets: Map<string, number[]>,
  key: string,
  maxRequests: number
): boolean {
  const now = Date.now();
  if (buckets.size > 2000) {
    for (const [k, stamps] of buckets.entries()) {
      const fresh = stamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) buckets.delete(k);
      else buckets.set(k, fresh);
    }
  }
  const history = (buckets.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (history.length >= maxRequests) {
    buckets.set(key, history);
    return true;
  }
  history.push(now);
  buckets.set(key, history);
  return false;
}

function getClientIp(req: Request): string {
  const netlifyIp = req.headers['x-nf-client-connection-ip'];
  if (typeof netlifyIp === 'string' && netlifyIp.trim().length > 0) {
    return netlifyIp.trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

// --- Supabase Clients (Strict HTTPS .supabase.co validation) ---
function resolveSupabaseUrl(): string | null {
  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const projectId = (process.env.SUPABASE_PROJECT_ID || '').trim();

  let candidate = rawUrl;
  if (!candidate && /^[a-z0-9]{10,32}$/i.test(projectId)) {
    candidate = `https://${projectId.toLowerCase()}.supabase.co`;
  }
  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return null;
    if (!/^[a-z0-9-]+\.supabase\.co$/i.test(parsed.hostname)) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

let cachedPublicClient: { url: string; key: string; client: SupabaseClient } | null = null;
let cachedAdminClient: { url: string; key: string; client: SupabaseClient } | null = null;

function getPublicSupabaseClient(): SupabaseClient | null {
  const url = resolveSupabaseUrl();
  const key = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  if (cachedPublicClient && cachedPublicClient.url === url && cachedPublicClient.key === key) {
    return cachedPublicClient.client;
  }
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  cachedPublicClient = { url, key, client };
  return client;
}

function getAdminSupabaseClient(): SupabaseClient | null {
  const url = resolveSupabaseUrl();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  if (cachedAdminClient && cachedAdminClient.url === url && cachedAdminClient.key === key) {
    return cachedAdminClient.client;
  }
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  cachedAdminClient = { url, key, client };
  return client;
}

// --- Password Hashing (scrypt) & Constant-Time Comparison ---
function hashPasswordScrypt(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(`scrypt$${salt}$${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPasswordScrypt(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const parts = stored.split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') {
      resolve(false);
      return;
    }
    const [, salt, hexHash] = parts;
    const expected = Buffer.from(hexHash, 'hex');
    if (expected.length !== 64) {
      resolve(false);
      return;
    }
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, derivedKey) => {
      if (err || derivedKey.length !== expected.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(derivedKey, expected));
    });
  });
}

function safeEqualString(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

// --- Claimed First-Run Admin Credential Store (memory + Supabase persistence) ---
interface StoredAdminCred {
  username: string;
  passwordHash: string;
}

let claimedAdminInMemory: StoredAdminCred | null = null;
let claimLock = false;

function getEnvAdminCred(): { username: string; password: string } | null {
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!password) return null;
  const username = (
    process.env.ADMIN_USERNAME || 'drbalaji.gimekar98@gmail.com'
  )
    .trim()
    .toLowerCase();
  return { username, password };
}

async function getClaimedAdminCred(): Promise<StoredAdminCred | null> {
  if (claimedAdminInMemory) return claimedAdminInMemory;
  const adminDb = getAdminSupabaseClient();
  if (!adminDb) return null;

  try {
    const { data, error } = await adminDb
      .from('admin_credentials')
      .select('username, password_hash')
      .eq('id', 1)
      .maybeSingle();

    if (!error && data && typeof data.username === 'string' && typeof data.password_hash === 'string') {
      claimedAdminInMemory = {
        username: data.username.trim().toLowerCase(),
        passwordHash: data.password_hash,
      };
      return claimedAdminInMemory;
    }
  } catch {
    // Table may not exist yet; fall through cleanly
  }
  return null;
}

/**
 * Computes a short non-reversible credential version fingerprint so changing
 * ADMIN_PASSWORD immediately invalidates all previously signed tokens across serverless instances.
 */
async function getCurrentCredentialVersion(): Promise<string | null> {
  const envCred = getEnvAdminCred();
  if (envCred) {
    return crypto
      .createHash('sha256')
      .update(`env:${envCred.username}:${envCred.password}`, 'utf8')
      .digest('base64url')
      .slice(0, 16);
  }
  const claimed = await getClaimedAdminCred();
  if (claimed) {
    return crypto
      .createHash('sha256')
      .update(`claimed:${claimed.username}:${claimed.passwordHash}`, 'utf8')
      .digest('base64url')
      .slice(0, 16);
  }
  return null;
}

// --- Serverless-Safe Signed HMAC-SHA256 Bearer Tokens + Revocation Denylist ---
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32);

function getSessionSigningKey(): Buffer {
  const configured = (process.env.SESSION_SECRET || '').trim();
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(configured, 'utf8').digest();
  }
  return EPHEMERAL_FALLBACK_KEY;
}

const revokedJtis = new Map<string, number>();

function pruneRevoked() {
  const now = Date.now();
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp <= now) revokedJtis.delete(jti);
  }
}

function signSessionToken(
  username: string,
  credVersion: string
): { token: string; expiresAt: string } {
  pruneRevoked();
  const jti = crypto.randomBytes(18).toString('base64url');
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ sub: username, jti, ver: credVersion, exp }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

async function verifySessionToken(
  token: string
): Promise<{ username: string; jti: string; exp: number } | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payload)
    .digest('base64url');

  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      jti?: unknown;
      ver?: unknown;
      exp?: unknown;
    };
    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.jti !== 'string' ||
      typeof decoded.ver !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }
    if (decoded.exp <= Date.now()) return null;
    if (revokedJtis.has(decoded.jti)) return null;

    const currentVer = await getCurrentCredentialVersion();
    if (!currentVer || !safeEqualString(decoded.ver, currentVer)) {
      return null;
    }
    return { username: decoded.sub, jti: decoded.jti, exp: decoded.exp };
  } catch {
    return null;
  }
}

interface AdminRequest extends Request {
  admin?: { username: string; jti: string; exp: number };
}

async function requireAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = await verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.admin = session;
  next();
}

function csvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

interface AppointmentBody {
  name?: unknown;
  phone?: unknown;
  preferredTime?: unknown;
  treatment?: unknown;
  notes?: unknown;
}

interface AppointmentRow {
  id: string;
  reference_id: string;
  patient_name: string;
  phone: string;
  preferred_time: string;
  treatment: string;
  notes: string;
  status: string;
  source: string;
  created_at: string;
}

/**
 * Mounts all Bharti Dental API routes onto an Express application.
 * Shared identically between Node `server.ts` and Netlify Functions `netlify/functions/api.ts`.
 */
export function registerApiRoutes(app: Express): void {
  // Normalize Netlify Function proxy paths (e.g. /.netlify/functions/api/appointments -> /api/appointments)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const prefix = '/.netlify/functions/api';
    if (req.url === prefix || req.url.startsWith(`${prefix}/`) || req.url.startsWith(`${prefix}?`)) {
      req.url = `/api${req.url.slice(prefix.length)}`;
    }
    next();
  });

  app.use('/api', express.json({ limit: '16kb' }));
  app.use('/api/admin', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // =========================================================================
  // PUBLIC ROUTE: Patient Appointment Submission (INSERT-only into Supabase)
  // =========================================================================
  app.post('/api/appointments', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (checkRateLimit(bookingBuckets, ip, 10)) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error:
          'Too many appointment requests submitted recently. Please wait a few minutes or call +91 8446888007.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as AppointmentBody;
    const rawName = typeof body.name === 'string' ? stripControlChars(body.name).trim() : '';
    const rawPhone = typeof body.phone === 'string' ? stripControlChars(body.phone).trim() : '';
    const rawTime = typeof body.preferredTime === 'string' ? body.preferredTime.trim() : '';
    const rawTreatment = typeof body.treatment === 'string' ? body.treatment.trim() : '';
    const rawNotes = typeof body.notes === 'string' ? stripControlChars(body.notes).trim() : '';

    if (rawName.length < 2 || rawName.length > 120) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Please enter a full name between 2 and 120 characters.',
      });
      return;
    }

    if (!/^[+\d\s().-]{7,24}$/.test(rawPhone)) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error:
          'Please enter a valid phone number containing digits only (optional +, spaces, or dashes).',
      });
      return;
    }

    const digitsOnly = rawPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Please enter a valid 10-digit mobile number.',
      });
      return;
    }

    if (!ALLOWED_TIME_SLOTS.has(rawTime)) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Please select a valid preferred time slot.',
      });
      return;
    }

    if (!ALLOWED_TREATMENTS.has(rawTreatment)) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Please select a valid treatment option.',
      });
      return;
    }

    if (rawNotes.length > 1000) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Clinical notes must be 1,000 characters or fewer.',
      });
      return;
    }

    const supabase = getPublicSupabaseClient() || getAdminSupabaseClient();
    if (!supabase) {
      res.status(503).json({
        code: 'CONFIG_MISSING',
        error:
          'Online database booking is being finalized. Please confirm your slot directly via WhatsApp or call +91 8446888007.',
      });
      return;
    }

    const referenceId = `BD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    try {
      const { error } = await supabase.from('appointments').insert({
        reference_id: referenceId,
        patient_name: rawName,
        phone: rawPhone,
        preferred_time: rawTime,
        treatment: rawTreatment,
        notes: rawNotes,
        status: 'pending',
        source: 'website',
      });

      if (error) {
        const pgCode = error.code || '';
        console.error('Supabase appointment insert failed:', pgCode, error.message);

        if (pgCode === '42P01' || pgCode === 'PGRST205') {
          res.status(503).json({
            code: 'TABLE_MISSING',
            error:
              'Appointment storage table is not initialized yet. Please confirm via WhatsApp or call +91 8446888007.',
          });
          return;
        }

        res.status(502).json({
          code: 'STORAGE_ERROR',
          error:
            'We could not save your request right now. Please try again or confirm directly on WhatsApp (+91 8446888007).',
        });
        return;
      }

      res.status(201).json({
        saved: true,
        referenceId,
        name: rawName,
        phone: rawPhone,
        preferredTime: rawTime,
        treatment: rawTreatment,
        notes: rawNotes,
      });
    } catch (err) {
      console.error(
        'Unexpected error saving appointment:',
        err instanceof Error ? err.message : 'unknown'
      );
      res.status(502).json({
        code: 'STORAGE_ERROR',
        error:
          'We could not reach the booking server right now. Please confirm directly on WhatsApp or call +91 8446888007.',
      });
    }
  });

  // =========================================================================
  // ADMIN AUTH ROUTES (Server-side scrypt hash + HMAC Bearer sessions)
  // =========================================================================
  app.get('/api/admin/auth-status', async (_req: Request, res: Response) => {
    if (getEnvAdminCred()) {
      res.json({ mode: 'env', needsSetup: false });
      return;
    }
    const claimed = await getClaimedAdminCred();
    if (claimed) {
      res.json({ mode: 'claimed', needsSetup: false });
      return;
    }
    res.json({ mode: 'unclaimed', needsSetup: true });
  });

  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (checkRateLimit(authBuckets, `setup:${ip}`, 8)) {
      res.status(429).json({ error: 'Too many setup attempts. Please wait 15 minutes.' });
      return;
    }

    if (getEnvAdminCred()) {
      res.status(409).json({ error: 'Admin login is already configured via environment secrets.' });
      return;
    }

    if (claimLock) {
      res.status(409).json({ error: 'Admin setup is already in progress.' });
      return;
    }

    claimLock = true;
    try {
      const existing = await getClaimedAdminCred();
      if (existing) {
        res.status(409).json({ error: 'Admin account has already been claimed. Please sign in.' });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
        username?: unknown;
        password?: unknown;
      };
      const username =
        typeof body.username === 'string'
          ? stripControlChars(body.username).trim().toLowerCase()
          : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (username.length < 3 || username.length > 120 || /\s/.test(username)) {
        res.status(400).json({
          error: 'Admin ID must be 3–120 characters with no spaces (for example, your clinic email).',
        });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({
          error: 'Password must be between 8 and 128 characters.',
        });
        return;
      }

      const passwordHash = await hashPasswordScrypt(password);

      let persistedToDb = false;
      const adminDb = getAdminSupabaseClient();
      if (adminDb) {
        const { error } = await adminDb.from('admin_credentials').insert({
          id: 1,
          username,
          password_hash: passwordHash,
        });
        if (!error) {
          persistedToDb = true;
        } else if (error.code === '23505') {
          res.status(409).json({ error: 'Admin account has already been claimed. Please sign in.' });
          return;
        }
      }

      claimedAdminInMemory = { username, passwordHash };
      const ver = (await getCurrentCredentialVersion()) || '';
      const session = signSessionToken(username, ver);

      res.status(201).json({
        token: session.token,
        username,
        expiresAt: session.expiresAt,
        persistedToDb,
      });
    } catch (err) {
      console.error('Admin setup failed:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Could not complete admin setup. Please try again.' });
    } finally {
      claimLock = false;
    }
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (checkRateLimit(authBuckets, `login:${ip}`, 10)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      username?: unknown;
      password?: unknown;
    };
    const username =
      typeof body.username === 'string'
        ? stripControlChars(body.username).trim().toLowerCase()
        : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Please enter both Admin ID and password.' });
      return;
    }

    const envCred = getEnvAdminCred();
    if (envCred) {
      const userMatch = safeEqualString(username, envCred.username);
      const passMatch = safeEqualString(password, envCred.password);
      if (!userMatch || !passMatch) {
        res.status(401).json({ error: 'Invalid admin ID or password.' });
        return;
      }
      const ver = (await getCurrentCredentialVersion()) || '';
      const session = signSessionToken(envCred.username, ver);
      res.json({ token: session.token, username: envCred.username, expiresAt: session.expiresAt });
      return;
    }

    const claimed = await getClaimedAdminCred();
    if (!claimed) {
      res.status(409).json({
        code: 'NEEDS_SETUP',
        error: 'No admin account has been configured yet. Complete first-run setup first.',
      });
      return;
    }

    const userMatch = safeEqualString(username, claimed.username);
    const passMatch = await verifyPasswordScrypt(password, claimed.passwordHash);
    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid admin ID or password.' });
      return;
    }

    const ver = (await getCurrentCredentialVersion()) || '';
    const session = signSessionToken(claimed.username, ver);
    res.json({ token: session.token, username: claimed.username, expiresAt: session.expiresAt });
  });

  app.post('/api/admin/logout', requireAdmin, (req: AdminRequest, res: Response) => {
    if (req.admin) {
      revokedJtis.set(req.admin.jti, req.admin.exp);
    }
    res.json({ ok: true });
  });

  // =========================================================================
  // PROTECTED ADMIN ROUTES: Read, Update, Delete & Export Supabase Bookings
  // =========================================================================
  app.get('/api/admin/appointments', requireAdmin, async (req: AdminRequest, res: Response) => {
    const adminDb = getAdminSupabaseClient();
    if (!adminDb) {
      const hasUrl = Boolean(resolveSupabaseUrl());
      res.json({
        configured: false,
        reason: hasUrl ? 'SERVICE_KEY_MISSING' : 'SUPABASE_URL_MISSING',
        appointments: [],
        counts: { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 },
      });
      return;
    }

    try {
      const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : 'all';

      const { data, error } = await adminDb
        .from('appointments')
        .select(
          'id, reference_id, patient_name, phone, preferred_time, treatment, notes, status, source, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) {
        const pgCode = error.code || '';
        console.error('Admin fetch appointments failed:', pgCode, error.message);
        if (pgCode === '42P01' || pgCode === 'PGRST205') {
          res.json({
            configured: false,
            reason: 'TABLE_MISSING',
            appointments: [],
            counts: { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 },
          });
          return;
        }
        res.status(502).json({ error: 'Could not load appointments from Supabase.' });
        return;
      }

      const rows = (data || []) as AppointmentRow[];
      const counts = {
        total: rows.length,
        pending: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0,
      };
      for (const r of rows) {
        if (r.status === 'pending') counts.pending += 1;
        else if (r.status === 'confirmed') counts.confirmed += 1;
        else if (r.status === 'completed') counts.completed += 1;
        else if (r.status === 'cancelled') counts.cancelled += 1;
      }

      const filtered =
        statusParam !== 'all' && ALLOWED_STATUSES.has(statusParam)
          ? rows.filter((r) => r.status === statusParam)
          : rows;

      res.json({
        configured: true,
        appointments: filtered,
        counts,
      });
    } catch (err) {
      console.error('Admin query error:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({ error: 'Unexpected error communicating with Supabase.' });
    }
  });

  app.get(
    '/api/admin/appointments/export',
    requireAdmin,
    async (_req: AdminRequest, res: Response) => {
      const adminDb = getAdminSupabaseClient();
      if (!adminDb) {
        res.status(503).json({ error: 'Supabase service key is not configured.' });
        return;
      }

      try {
        const { data, error } = await adminDb
          .from('appointments')
          .select(
            'reference_id, created_at, patient_name, phone, preferred_time, treatment, status, notes, source'
          )
          .order('created_at', { ascending: false })
          .limit(2000);

        if (error) {
          console.error('CSV export failed:', error.code, error.message);
          res.status(502).json({ error: 'Failed to export appointments.' });
          return;
        }

        const header = [
          'Reference ID',
          'Submitted At',
          'Patient Name',
          'Phone',
          'Preferred Time',
          'Treatment',
          'Status',
          'Notes',
          'Source',
        ].join(',');

        const lines = (data || []).map((row) =>
          [
            csvCell(row.reference_id),
            csvCell(row.created_at),
            csvCell(row.patient_name),
            csvCell(row.phone),
            csvCell(row.preferred_time),
            csvCell(row.treatment),
            csvCell(row.status),
            csvCell(row.notes),
            csvCell(row.source),
          ].join(',')
        );

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          'attachment; filename="bharti-dental-appointments.csv"'
        );
        res.send([header, ...lines].join('\r\n'));
      } catch (err) {
        console.error('CSV export error:', err instanceof Error ? err.message : 'unknown');
        res.status(502).json({ error: 'Unexpected error exporting CSV.' });
      }
    }
  );

  app.patch(
    '/api/admin/appointments/:id',
    requireAdmin,
    async (req: AdminRequest, res: Response) => {
      const id = String(req.params.id || '').trim();
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid appointment ID.' });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
        status?: unknown;
      };
      const nextStatus = typeof body.status === 'string' ? body.status.trim() : '';
      if (!ALLOWED_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid appointment status.' });
        return;
      }

      const adminDb = getAdminSupabaseClient();
      if (!adminDb) {
        res.status(503).json({ error: 'Supabase service key is not configured.' });
        return;
      }

      try {
        const { data, error } = await adminDb
          .from('appointments')
          .update({ status: nextStatus })
          .eq('id', id)
          .select(
            'id, reference_id, patient_name, phone, preferred_time, treatment, notes, status, source, created_at'
          )
          .maybeSingle();

        if (error) {
          console.error('Admin update status failed:', error.code, error.message);
          res.status(502).json({ error: 'Failed to update appointment status.' });
          return;
        }
        if (!data) {
          res.status(404).json({ error: 'Appointment not found.' });
          return;
        }
        res.json({ appointment: data });
      } catch (err) {
        console.error('Admin update error:', err instanceof Error ? err.message : 'unknown');
        res.status(502).json({ error: 'Unexpected error updating appointment.' });
      }
    }
  );

  app.delete(
    '/api/admin/appointments/:id',
    requireAdmin,
    async (req: AdminRequest, res: Response) => {
      const id = String(req.params.id || '').trim();
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid appointment ID.' });
        return;
      }

      const adminDb = getAdminSupabaseClient();
      if (!adminDb) {
        res.status(503).json({ error: 'Supabase service key is not configured.' });
        return;
      }

      try {
        const { error } = await adminDb.from('appointments').delete().eq('id', id);
        if (error) {
          console.error('Admin delete failed:', error.code, error.message);
          res.status(502).json({ error: 'Failed to delete appointment.' });
          return;
        }
        res.json({ deleted: true, id });
      } catch (err) {
        console.error('Admin delete error:', err instanceof Error ? err.message : 'unknown');
        res.status(502).json({ error: 'Unexpected error deleting appointment.' });
      }
    }
  );

  // Unknown API route safety guard
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });
}

export function createApiApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  registerApiRoutes(app);
  return app;
}
