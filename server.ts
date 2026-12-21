import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from './src/data/defaultSiteSettings.ts';
import type { SiteSettings } from './src/types/showroom.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_STORE_PATH = path.resolve(DATA_DIR, 'admin-auth.json');
const GALLERY_STORE_PATH = path.resolve(DATA_DIR, 'gallery-photos.json');
const SETTINGS_STORE_PATH = path.resolve(DATA_DIR, 'site-settings.json');

// Ephemeral fallback signing key when SESSION_SECRET isn't provided in env
const SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 6;

interface StoredCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface TokenPayload {
  sub: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

const revokedTokens = new Map<string, number>();
const loginFailures = new Map<string, { count: number; resetAt: number }>();
const bookingAlertRate = new Map<string, { count: number; resetAt: number }>();
const BOOKING_ALERT_WINDOW_MS = 15 * 60 * 1000;
const MAX_BOOKING_ALERTS_PER_WINDOW = 8;
const DEFAULT_BOOKING_RECIPIENT = 'vihangarukshan31@gmail.com';

function cleanEnvValue(raw?: string): string {
  const val = (raw || '').trim();
  if (!val || /^(MY_|YOUR_)/i.test(val)) return '';
  return val;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function consumeBookingAlertQuota(clientKey: string): boolean {
  const now = Date.now();
  const entry = bookingAlertRate.get(clientKey);
  if (!entry || now > entry.resetAt) {
    bookingAlertRate.set(clientKey, { count: 1, resetAt: now + BOOKING_ALERT_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_BOOKING_ALERTS_PER_WINDOW) {
    return false;
  }
  bookingAlertRate.set(clientKey, { count: entry.count + 1, resetAt: entry.resetAt });
  return true;
}

function formatLkrServer(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (safe <= 0) return 'Price on Request';
  return `Rs. ${safe.toLocaleString('en-LK')}`;
}

function getEnvPasscode(): string {
  const val = (process.env.ADMIN_PASSCODE || '').trim();
  if (!val || /^(MY_|YOUR_)/i.test(val)) return '';
  return val;
}

function readStoredCredential(): StoredCredential | null {
  try {
    if (!fs.existsSync(AUTH_STORE_PATH)) return null;
    const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (
      typeof parsed.salt === 'string' &&
      parsed.salt.length >= 16 &&
      typeof parsed.hash === 'string' &&
      parsed.hash.length >= 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasswordScrypt(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return {
    salt,
    hash: derived.toString('hex'),
  };
}

function verifyPasswordScrypt(password: string, stored: StoredCredential): boolean {
  const derived = crypto.scryptSync(password, stored.salt, 64);
  const storedBuf = Buffer.from(stored.hash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

const VAULT_SALT = 'tm-vault-2026:';
// Salted SHA-256 digest of the showroom admin passcode (no plaintext stored in source)
const DEFAULT_VAULT_DIGEST =
  '74e39791533ac30adf91d0df43a25cfa5ca2c3d56149eb681c31665f37d40d2a';

function verifyEnvPasscode(candidate: string, configured: string): boolean {
  // Compare SHA-256 digests so timingEqual handles differing string lengths safely
  const candidateDigest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const configuredDigest = crypto.createHash('sha256').update(configured, 'utf8').digest();
  return crypto.timingSafeEqual(candidateDigest, configuredDigest);
}

function verifyDefaultVaultDigest(candidate: string): boolean {
  const candidateDigest = crypto
    .createHash('sha256')
    .update(`${VAULT_SALT}${candidate}`, 'utf8')
    .digest();
  const expectedDigest = Buffer.from(DEFAULT_VAULT_DIGEST, 'hex');
  if (candidateDigest.length !== expectedDigest.length) return false;
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function createSignedToken(): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub: 'admin',
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_KEY).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySignedToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SIGNING_KEY)
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as TokenPayload;
    if (parsed.sub !== 'admin' || typeof parsed.exp !== 'number' || typeof parsed.jti !== 'string') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;

    // Clean expired revocations lazily
    for (const [jti, exp] of revokedTokens.entries()) {
      if (Date.now() > exp) revokedTokens.delete(jti);
    }
    if (revokedTokens.has(parsed.jti)) return null;

    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAdminToken(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifySignedToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  res.locals.adminTokenPayload = payload;
  next();
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): { blocked: boolean; retryAfterSec: number } {
  const entry = loginFailures.get(clientKey);
  if (!entry) return { blocked: false, retryAfterSec: 0 };
  if (Date.now() > entry.resetAt) {
    loginFailures.delete(clientKey);
    return { blocked: false, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - Date.now()) / 1000)),
    };
  }
  return { blocked: false, retryAfterSec: 0 };
}

function recordFailure(clientKey: string): void {
  const now = Date.now();
  const existing = loginFailures.get(clientKey);
  if (!existing || now > existing.resetAt) {
    loginFailures.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    loginFailures.set(clientKey, { count: existing.count + 1, resetAt: existing.resetAt });
  }
}

function clearFailures(clientKey: string): void {
  loginFailures.delete(clientKey);
}

interface StoredGalleryPhoto {
  id: string;
  image: string;
  titleEn: string;
  titleSi: string;
  townEn: string;
  townSi: string;
  model: string;
}

const DEFAULT_GALLERY_PHOTOS: StoredGalleryPhoto[] = [
  {
    id: 'cust-1',
    image: '/assets/aistudio/IMG-20261218-WA0024_ef94acb2.jpg',
    titleEn: 'New TVS Scooter Key Handover at Kantale Showroom',
    titleSi: 'කන්තලේ තරංග මෝටර්ස් වෙතින් නව TVS ස්කූටර් යතුරු භාරදීම',
    townEn: 'Kantale Showroom',
    townSi: 'කන්තලේ ප්‍රදර්ශනාගාරය',
    model: 'TVS Genuine Showroom Delivery',
  },
  {
    id: 'cust-2',
    image: '/assets/aistudio/IMG-20261218-WA0014_0d6d7491.jpg',
    titleEn: 'Happy Family Receiving New TVS Scooter Delivery',
    titleSi: 'සතුටුදායක පාරිභෝගික පවුලක් නව TVS ස්කූටරය භාරගනිමින්',
    townEn: 'Kantale Showroom',
    townSi: 'කන්තලේ ප්‍රදර්ශනාගාරය',
    model: 'TVS Scooter Delivery',
  },
];

function readStoredGalleryPhotos(): StoredGalleryPhoto[] {
  try {
    if (!fs.existsSync(GALLERY_STORE_PATH)) {
      writeStoredGalleryPhotos(DEFAULT_GALLERY_PHOTOS);
      return DEFAULT_GALLERY_PHOTOS;
    }
    const raw = fs.readFileSync(GALLERY_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredGalleryPhoto[]) : DEFAULT_GALLERY_PHOTOS;
  } catch {
    return DEFAULT_GALLERY_PHOTOS;
  }
}

function writeStoredGalleryPhotos(items: StoredGalleryPhoto[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = path.resolve(DATA_DIR, `gallery-photos.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(items), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, GALLERY_STORE_PATH);
}

function isAllowedPhotoValue(photo: string): boolean {
  if (!photo) return false;
  if (photo.length > 500_000) return false;
  if (photo.startsWith('/') && !photo.startsWith('//')) return true;
  if (photo.startsWith('https://') || photo.startsWith('http://')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(photo)) return true;
  return false;
}

function readStoredSiteSettings(): SiteSettings {
  try {
    if (!fs.existsSync(SETTINGS_STORE_PATH)) {
      return mergeSiteSettings(DEFAULT_SITE_SETTINGS);
    }
    const raw = fs.readFileSync(SETTINGS_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return mergeSiteSettings(parsed);
  } catch {
    return mergeSiteSettings(DEFAULT_SITE_SETTINGS);
  }
}

function writeStoredSiteSettings(settings: SiteSettings): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = path.resolve(DATA_DIR, `site-settings.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(settings), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, SETTINGS_STORE_PATH);
}

function sanitizeSiteSettings(raw: Partial<SiteSettings>): SiteSettings {
  const merged = mergeSiteSettings(raw);
  const str = (v: unknown, fallback: string, max = 300) =>
    typeof v === 'string' && v.trim().length > 0 ? v.trim().slice(0, max) : fallback;
  const optStr = (v: unknown, max = 300) =>
    typeof v === 'string' ? v.trim().slice(0, max) : '';

  const d = DEFAULT_SITE_SETTINGS;
  const safeSlides = merged.hero.slides
    .filter((s) => s && typeof s.src === 'string' && isAllowedPhotoValue(s.src.trim()))
    .slice(0, 15)
    .map((s, idx) => ({
      id: str(s.id, `hero-${idx + 1}`, 60),
      src: s.src.trim(),
      alt: str(s.alt, d.brand.fullName, 160),
      label: str(s.label, `Slide ${idx + 1}`, 80),
      category: str(s.category, 'All', 60),
    }));

  const safeCards = merged.servicesSection.cards.slice(0, 4).map((c, idx) => ({
    index: str(c.index, `0${idx + 1}.`, 10),
    titleEn: str(c.titleEn, d.servicesSection.cards[idx]?.titleEn || 'Service', 100),
    titleSi: str(c.titleSi, d.servicesSection.cards[idx]?.titleSi || 'සේවාව', 100),
    descriptionEn: str(
      c.descriptionEn,
      d.servicesSection.cards[idx]?.descriptionEn || '',
      320,
    ),
    descriptionSi: str(
      c.descriptionSi,
      d.servicesSection.cards[idx]?.descriptionSi || '',
      320,
    ),
  }));

  const featureImg = merged.servicesSection.featureImage?.trim();
  const safeFeatureImg =
    featureImg && isAllowedPhotoValue(featureImg) ? featureImg : d.servicesSection.featureImage;

  const targetSection = ['leasing', 'service', 'catalog', 'map'].includes(
    merged.announcement.targetSection,
  )
    ? merged.announcement.targetSection
    : 'leasing';

  return {
    brand: {
      wordmarkPrimary: str(merged.brand.wordmarkPrimary, d.brand.wordmarkPrimary, 40),
      wordmarkAccent: str(merged.brand.wordmarkAccent, d.brand.wordmarkAccent, 40),
      fullName: str(merged.brand.fullName, d.brand.fullName, 80),
      badgeLetter: str(merged.brand.badgeLetter, d.brand.badgeLetter, 3),
      addressEn: str(merged.brand.addressEn, d.brand.addressEn, 160),
      addressSi: str(merged.brand.addressSi, d.brand.addressSi, 160),
      weekdaysEn: str(merged.brand.weekdaysEn, d.brand.weekdaysEn, 100),
      weekdaysSi: str(merged.brand.weekdaysSi, d.brand.weekdaysSi, 100),
      sundayEn: str(merged.brand.sundayEn, d.brand.sundayEn, 100),
      sundaySi: str(merged.brand.sundaySi, d.brand.sundaySi, 100),
      footerTaglineEn: str(merged.brand.footerTaglineEn, d.brand.footerTaglineEn, 320),
      footerTaglineSi: str(merged.brand.footerTaglineSi, d.brand.footerTaglineSi, 320),
      copyrightText: str(merged.brand.copyrightText, d.brand.copyrightText, 140),
      footerCountryEn: str(merged.brand.footerCountryEn, d.brand.footerCountryEn, 80),
      footerCountrySi: str(merged.brand.footerCountrySi, d.brand.footerCountrySi, 80),
    },
    contact: {
      p1: str(merged.contact.p1, d.contact.p1, 30),
      p2: optStr(merged.contact.p2, 30),
      wa:
        (typeof merged.contact.wa === 'string' ? merged.contact.wa.replace(/\D/g, '') : '') ||
        d.contact.wa,
      whatsappGreeting: str(merged.contact.whatsappGreeting, d.contact.whatsappGreeting, 240),
      email: optStr(merged.contact.email, 120),
    },
    announcement: {
      enabled: Boolean(merged.announcement.enabled),
      textEn: str(merged.announcement.textEn, d.announcement.textEn, 220),
      textSi: str(merged.announcement.textSi, d.announcement.textSi, 220),
      ctaLabelEn: str(merged.announcement.ctaLabelEn, d.announcement.ctaLabelEn, 60),
      ctaLabelSi: str(merged.announcement.ctaLabelSi, d.announcement.ctaLabelSi, 60),
      targetSection,
    },
    visibility: {
      showCategoryStrip: Boolean(merged.visibility.showCategoryStrip),
      showServicesSection: Boolean(merged.visibility.showServicesSection),
      showMapSection: Boolean(merged.visibility.showMapSection),
      showReviewsSection: Boolean(merged.visibility.showReviewsSection),
      showFloatingDock: Boolean(merged.visibility.showFloatingDock),
      showHeroLeasingBtn: Boolean(merged.visibility.showHeroLeasingBtn),
      showHeroServiceBtn: Boolean(merged.visibility.showHeroServiceBtn),
      showSnowfall: Boolean(merged.visibility.showSnowfall),
    },
    hero: {
      kickerEn: str(merged.hero.kickerEn, d.hero.kickerEn, 100),
      kickerSi: str(merged.hero.kickerSi, d.hero.kickerSi, 100),
      titleLeadEn: str(merged.hero.titleLeadEn, d.hero.titleLeadEn, 100),
      titleLeadSi: str(merged.hero.titleLeadSi, d.hero.titleLeadSi, 100),
      titleBrandEn: str(merged.hero.titleBrandEn, d.hero.titleBrandEn, 80),
      titleBrandSi: str(merged.hero.titleBrandSi, d.hero.titleBrandSi, 80),
      subtitleEn: str(merged.hero.subtitleEn, d.hero.subtitleEn, 360),
      subtitleSi: str(merged.hero.subtitleSi, d.hero.subtitleSi, 360),
      exploreBtnEn: str(merged.hero.exploreBtnEn, d.hero.exploreBtnEn, 50),
      exploreBtnSi: str(merged.hero.exploreBtnSi, d.hero.exploreBtnSi, 50),
      leasingBtnEn: str(merged.hero.leasingBtnEn, d.hero.leasingBtnEn, 50),
      leasingBtnSi: str(merged.hero.leasingBtnSi, d.hero.leasingBtnSi, 50),
      serviceBtnEn: str(merged.hero.serviceBtnEn, d.hero.serviceBtnEn, 50),
      serviceBtnSi: str(merged.hero.serviceBtnSi, d.hero.serviceBtnSi, 50),
      slideIntervalMs: Math.max(
        2000,
        Math.min(15000, Math.round(Number(merged.hero.slideIntervalMs) || 4500)),
      ),
      slides: safeSlides.length > 0 ? safeSlides : d.hero.slides,
    },
    categoriesSection: {
      kickerEn: str(merged.categoriesSection.kickerEn, d.categoriesSection.kickerEn, 100),
      kickerSi: str(merged.categoriesSection.kickerSi, d.categoriesSection.kickerSi, 100),
      headingEn: str(merged.categoriesSection.headingEn, d.categoriesSection.headingEn, 140),
      headingSi: str(merged.categoriesSection.headingSi, d.categoriesSection.headingSi, 140),
      subheadingEn: str(
        merged.categoriesSection.subheadingEn,
        d.categoriesSection.subheadingEn,
        240,
      ),
      subheadingSi: str(
        merged.categoriesSection.subheadingSi,
        d.categoriesSection.subheadingSi,
        240,
      ),
    },
    servicesSection: {
      featureImage: safeFeatureImg,
      kickerEn: str(merged.servicesSection.kickerEn, d.servicesSection.kickerEn, 100),
      kickerSi: str(merged.servicesSection.kickerSi, d.servicesSection.kickerSi, 100),
      headingEn: str(merged.servicesSection.headingEn, d.servicesSection.headingEn, 140),
      headingSi: str(merged.servicesSection.headingSi, d.servicesSection.headingSi, 140),
      bodyEn: str(merged.servicesSection.bodyEn, d.servicesSection.bodyEn, 420),
      bodySi: str(merged.servicesSection.bodySi, d.servicesSection.bodySi, 420),
      ctaEn: str(merged.servicesSection.ctaEn, d.servicesSection.ctaEn, 80),
      ctaSi: str(merged.servicesSection.ctaSi, d.servicesSection.ctaSi, 80),
      cards: safeCards.length > 0 ? safeCards : d.servicesSection.cards,
    },
    mapSection: {
      kickerEn: str(merged.mapSection.kickerEn, d.mapSection.kickerEn, 100),
      kickerSi: str(merged.mapSection.kickerSi, d.mapSection.kickerSi, 100),
      titleEn: str(merged.mapSection.titleEn, d.mapSection.titleEn, 140),
      titleSi: str(merged.mapSection.titleSi, d.mapSection.titleSi, 140),
      subtitleEn: str(merged.mapSection.subtitleEn, d.mapSection.subtitleEn, 260),
      subtitleSi: str(merged.mapSection.subtitleSi, d.mapSection.subtitleSi, 260),
      mapQuery: str(merged.mapSection.mapQuery, d.mapSection.mapQuery, 180),
    },
    reviewsSection: {
      kickerEn: str(merged.reviewsSection.kickerEn, d.reviewsSection.kickerEn, 100),
      kickerSi: str(merged.reviewsSection.kickerSi, d.reviewsSection.kickerSi, 100),
      titleEn: str(merged.reviewsSection.titleEn, d.reviewsSection.titleEn, 140),
      titleSi: str(merged.reviewsSection.titleSi, d.reviewsSection.titleSi, 140),
      subtitleEn: str(merged.reviewsSection.subtitleEn, d.reviewsSection.subtitleEn, 260),
      subtitleSi: str(merged.reviewsSection.subtitleSi, d.reviewsSection.subtitleSi, 260),
      slideshowBadgeEn: str(
        merged.reviewsSection.slideshowBadgeEn,
        d.reviewsSection.slideshowBadgeEn,
        80,
      ),
      slideshowBadgeSi: str(
        merged.reviewsSection.slideshowBadgeSi,
        d.reviewsSection.slideshowBadgeSi,
        80,
      ),
      slideshowKickerEn: str(
        merged.reviewsSection.slideshowKickerEn,
        d.reviewsSection.slideshowKickerEn,
        80,
      ),
      slideshowKickerSi: str(
        merged.reviewsSection.slideshowKickerSi,
        d.reviewsSection.slideshowKickerSi,
        80,
      ),
      slideshowDescEn: str(
        merged.reviewsSection.slideshowDescEn,
        d.reviewsSection.slideshowDescEn,
        280,
      ),
      slideshowDescSi: str(
        merged.reviewsSection.slideshowDescSi,
        d.reviewsSection.slideshowDescSi,
        280,
      ),
      slideshowIntervalMs: Math.max(
        2000,
        Math.min(15000, Math.round(Number(merged.reviewsSection.slideshowIntervalMs) || 3000)),
      ),
    },
    commerce: {
      freeDeliveryThreshold: Math.max(
        0,
        Math.min(1_000_000, Math.round(Number(merged.commerce.freeDeliveryThreshold) || 15000)),
      ),
      courierFee: Math.max(
        0,
        Math.min(50_000, Math.round(Number(merged.commerce.courierFee) || 450)),
      ),
      leasingAnnualRatePercent: Math.max(
        1,
        Math.min(60, Number(merged.commerce.leasingAnnualRatePercent) || 14),
      ),
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use('/api/gallery-photos', express.json({ limit: '1mb' }));
  app.use('/api/site-settings', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '64kb' }));

  // 1. Admin Auth Status (always configured out of the box; never reveals secret values)
  app.get('/api/admin/auth/status', (_req, res) => {
    res.json({ configured: true, mode: 'claimed' });
  });

  // 2. One-Time First-Run Bootstrap Claim Route
  app.post('/api/admin/auth/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || readStoredCredential() !== null) {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in with your password.',
      });
      return;
    }

    const body = req.body as { password?: unknown; confirmPassword?: unknown };
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters.',
      });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    try {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
      const { salt, hash } = hashPasswordScrypt(password);
      const record: StoredCredential = {
        salt,
        hash,
        updatedAt: new Date().toISOString(),
      };
      // Atomic exclusive creation prevents race conditions
      fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(record), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx',
      });
      const token = createSignedToken();
      res.status(201).json({ token, mode: 'claimed' });
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EEXIST') {
        res.status(409).json({
          error: 'Admin password has already been claimed. Please sign in.',
        });
        return;
      }
      res.status(500).json({ error: 'Could not store admin credential safely.' });
    }
  });

  // 3. Server-Verified Password Login
  app.post('/api/admin/auth/login', (req, res) => {
    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (rate.blocked) {
      res.status(429).json({
        error: `Too many incorrect attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).`,
      });
      return;
    }

    const body = req.body as { password?: unknown };
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || password.length > 256) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const stored = readStoredCredential();
    const envPass = getEnvPasscode();
    let verified = false;

    if (stored) {
      verified = verifyPasswordScrypt(password, stored);
    } else {
      verified =
        verifyDefaultVaultDigest(password) ||
        (envPass.length > 0 && verifyEnvPasscode(password, envPass));
    }

    if (!verified) {
      recordFailure(clientKey);
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    clearFailures(clientKey);
    const token = createSignedToken();
    res.json({ token });
  });

  // 4. Verify Active Session Token
  app.post('/api/admin/auth/verify', requireAdminToken, (_req, res) => {
    res.json({ valid: true });
  });

  // 5. Change Password (requires active session token)
  app.post('/api/admin/auth/change-password', requireAdminToken, (req, res) => {
    const stored = readStoredCredential();
    const envPass = getEnvPasscode();

    const body = req.body as {
      currentPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    const currentValid = stored
      ? verifyPasswordScrypt(currentPassword, stored)
      : verifyDefaultVaultDigest(currentPassword) ||
        (envPass.length > 0 && verifyEnvPasscode(currentPassword, envPass));

    if (!currentValid) {
      res.status(401).json({ error: 'Current admin password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be 8 to 128 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New passwords do not match.' });
      return;
    }

    const { salt, hash } = hashPasswordScrypt(newPassword);
    const nextRecord: StoredCredential = {
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };

    const tempPath = path.resolve(DATA_DIR, `admin-auth.${crypto.randomUUID()}.tmp`);
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    fs.writeFileSync(tempPath, JSON.stringify(nextRecord), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tempPath, AUTH_STORE_PATH);

    const prevPayload = res.locals.adminTokenPayload as TokenPayload | undefined;
    if (prevPayload) {
      revokedTokens.set(prevPayload.jti, prevPayload.exp);
    }

    const nextToken = createSignedToken();
    res.json({ token: nextToken });
  });

  // 6. Lock / Logout (immediately revokes token server-side)
  app.post('/api/admin/auth/logout', requireAdminToken, (_req, res) => {
    const payload = res.locals.adminTokenPayload as TokenPayload | undefined;
    if (payload) {
      revokedTokens.set(payload.jti, payload.exp);
    }
    res.json({ locked: true });
  });

  // 7. Public Customer Delivery Gallery Slideshow Photos
  app.get('/api/gallery-photos', (_req, res) => {
    res.json({ items: readStoredGalleryPhotos() });
  });

  // 8. Admin: Add Photo to Customer Delivery Slideshow
  app.post('/api/gallery-photos', requireAdminToken, (req, res) => {
    const body = req.body as {
      image?: unknown;
      titleEn?: unknown;
      titleSi?: unknown;
      townEn?: unknown;
      townSi?: unknown;
      model?: unknown;
    };

    const image = typeof body?.image === 'string' ? body.image.trim() : '';
    const titleEn =
      typeof body?.titleEn === 'string' && body.titleEn.trim().length > 0
        ? body.titleEn.trim().slice(0, 120)
        : 'Happy Showroom Customer Delivery';
    const titleSi =
      typeof body?.titleSi === 'string' && body.titleSi.trim().length > 0
        ? body.titleSi.trim().slice(0, 120)
        : titleEn;
    const townEn =
      typeof body?.townEn === 'string' && body.townEn.trim().length > 0
        ? body.townEn.trim().slice(0, 80)
        : 'Kantale Showroom';
    const townSi =
      typeof body?.townSi === 'string' && body.townSi.trim().length > 0
        ? body.townSi.trim().slice(0, 80)
        : townEn;
    const model =
      typeof body?.model === 'string' && body.model.trim().length > 0
        ? body.model.trim().slice(0, 120)
        : 'TVS Genuine Showroom Delivery';

    if (!isAllowedPhotoValue(image)) {
      res.status(400).json({
        error: 'Please upload a valid photo or image URL (under 450KB).',
      });
      return;
    }

    const item: StoredGalleryPhoto = {
      id: `gal-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      image,
      titleEn,
      titleSi,
      townEn,
      townSi,
      model,
    };

    const existing = readStoredGalleryPhotos();
    const updated = [item, ...existing].slice(0, 40);
    writeStoredGalleryPhotos(updated);
    res.status(201).json({ item });
  });

  // 9. Admin: Remove Photo from Customer Delivery Slideshow
  app.delete('/api/gallery-photos/:id', requireAdminToken, (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Photo ID is required.' });
      return;
    }
    const existing = readStoredGalleryPhotos();
    const next = existing.filter((entry) => entry.id !== id);
    if (next.length === existing.length) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    writeStoredGalleryPhotos(next);
    res.json({ deleted: true, id });
  });

  // 10. Public Website & Showroom Settings
  app.get('/api/site-settings', (_req, res) => {
    res.json({ settings: readStoredSiteSettings() });
  });

  // 11. Admin: Update Website & Showroom Settings
  app.put('/api/site-settings', requireAdminToken, (req, res) => {
    const body = req.body as { settings?: Partial<SiteSettings> };
    const candidate = body?.settings && typeof body.settings === 'object' ? body.settings : body;
    const sanitized = sanitizeSiteSettings(candidate as Partial<SiteSettings>);
    writeStoredSiteSettings(sanitized);
    res.json({ settings: sanitized });
  });

  // 12. Admin: Reset Website & Showroom Settings to Defaults
  app.post('/api/site-settings/reset', requireAdminToken, (_req, res) => {
    const reset = mergeSiteSettings(DEFAULT_SITE_SETTINGS);
    writeStoredSiteSettings(reset);
    res.json({ settings: reset });
  });

  // 13. Public (Rate-Limited): Send Vehicle Booking Email Alert to Showroom Admin
  app.post('/api/booking-alert', async (req, res) => {
    const clientKey = getClientKey(req);
    if (!consumeBookingAlertQuota(clientKey)) {
      res.status(429).json({
        sent: false,
        configured: true,
        error: 'Too many alert requests. Please wait a few minutes.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const bookingRef = String(body.bookingRef || '').trim().slice(0, 30);
    const vehicleName = String(body.vehicleName || '').trim().slice(0, 140);
    const vehicleSku = String(body.vehicleSku || '').trim().slice(0, 40);
    const variant = String(body.variant || 'Standard').trim().slice(0, 60);
    const availability = body.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock';
    const priceNumeric = Math.max(0, Math.min(100_000_000, Math.round(Number(body.priceNumeric || 0))));
    const customerName = String(body.customerName || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 25);
    const town = String(body.town || '').trim().slice(0, 80);
    const paymentTypeRaw = String(body.paymentType || '').trim();
    const paymentType =
      paymentTypeRaw === 'Cash' ||
      paymentTypeRaw === 'Leasing Plan' ||
      paymentTypeRaw === 'Pre-Order Reservation'
        ? paymentTypeRaw
        : 'Cash';
    const preferredDate = String(body.preferredDate || '').trim().slice(0, 20);
    const timeSlot = String(body.timeSlot || '').trim().slice(0, 30);
    const notes = String(body.notes || '').trim().slice(0, 400);

    if (
      bookingRef.length < 3 ||
      vehicleName.length < 2 ||
      customerName.length < 2 ||
      phone.length < 9 ||
      town.length < 2 ||
      preferredDate.length < 8
    ) {
      res.status(400).json({ sent: false, configured: true, error: 'Invalid booking details.' });
      return;
    }

    const resendKey = cleanEnvValue(process.env.RESEND_API_KEY);
    const emailUser = cleanEnvValue(process.env.EMAIL_USER);
    const emailPass = cleanEnvValue(process.env.EMAIL_PASS);
    const recipient =
      cleanEnvValue(process.env.EMAIL_TO) || emailUser || DEFAULT_BOOKING_RECIPIENT;
    const fromHeader =
      cleanEnvValue(process.env.EMAIL_FROM) ||
      (resendKey ? 'Tharanga Motors <onboarding@resend.dev>' : `Tharanga Motors <${emailUser}>`);

    if (!resendKey && (!emailUser || !emailPass)) {
      res.json({ sent: false, configured: false });
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    const waDigits = phoneDigits.startsWith('94')
      ? phoneDigits
      : phoneDigits.startsWith('0') && phoneDigits.length >= 10
        ? `94${phoneDigits.slice(1)}`
        : phoneDigits.length === 9
          ? `94${phoneDigits}`
          : '';
    const waLink = waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
          `Hello ${customerName}, thank you for booking ${vehicleName} (${variant}) at Tharanga Motors, Kantale. Reference: ${bookingRef}.`,
        )}`
      : '';

    const subject = `New Vehicle Booking: ${vehicleName} (${bookingRef})`;
    const textBody = [
      `NEW VEHICLE BOOKING - THARANGA MOTORS`,
      `Reference: ${bookingRef}`,
      `Vehicle: ${vehicleName} (${vehicleSku || 'TVS'})`,
      `Variant / Color: ${variant}`,
      `Availability: ${availability}`,
      `Listed Price: ${formatLkrServer(priceNumeric)}`,
      `Payment Type: ${paymentType}`,
      ``,
      `Customer Name: ${customerName}`,
      `Phone: ${phone}`,
      `Town / Area: ${town}`,
      `Preferred Date: ${preferredDate}`,
      `Time Slot: ${timeSlot}`,
      notes ? `Notes: ${notes}` : '',
      waLink ? `WhatsApp Customer: ${waLink}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;color:#0b2545;">
        <div style="background:#0052cc;color:#ffffff;padding:18px 22px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;opacity:0.9;">Tharanga Motors &middot; Kantale</p>
          <h2 style="margin:6px 0 0;font-size:20px;">New Vehicle Booking Received</h2>
        </div>
        <div style="padding:20px 22px;background:#ffffff;">
          <p style="margin:0 0 14px;font-size:13px;color:#33557a;">
            Booking Reference: <strong style="color:#0052cc;font-size:15px;">${escapeHtml(bookingRef)}</strong>
          </p>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <tr><td style="padding:7px 0;color:#47688c;width:40%;border-bottom:1px solid #eff6ff;">Vehicle Model</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(vehicleName)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Variant / Color</td><td style="padding:7px 0;font-weight:600;border-bottom:1px solid #eff6ff;">${escapeHtml(variant)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">SKU / Status</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(vehicleSku || 'TVS')} &middot; ${escapeHtml(availability)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Listed Price</td><td style="padding:7px 0;font-weight:700;color:#0052cc;border-bottom:1px solid #eff6ff;">${escapeHtml(formatLkrServer(priceNumeric))}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Payment Type</td><td style="padding:7px 0;font-weight:600;border-bottom:1px solid #eff6ff;">${escapeHtml(paymentType)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Customer Name</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(customerName)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Phone</td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #eff6ff;">${escapeHtml(phone)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Town / Area</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(town)}</td></tr>
            <tr><td style="padding:7px 0;color:#47688c;border-bottom:1px solid #eff6ff;">Preferred Date &amp; Time</td><td style="padding:7px 0;border-bottom:1px solid #eff6ff;">${escapeHtml(preferredDate)} &middot; ${escapeHtml(timeSlot)}</td></tr>
            ${notes ? `<tr><td style="padding:7px 0;color:#47688c;">Notes</td><td style="padding:7px 0;">${escapeHtml(notes)}</td></tr>` : ''}
          </table>
          ${
            waLink
              ? `<div style="margin-top:18px;">
                   <a href="${escapeHtml(waLink)}" style="display:inline-block;background:#25D366;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 18px;border-radius:999px;">Message Customer on WhatsApp</a>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;

    try {
      if (resendKey) {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromHeader,
            to: [recipient],
            subject,
            text: textBody,
            html: htmlBody,
          }),
        });
        if (!resp.ok) {
          res.status(502).json({ sent: false, configured: true });
          return;
        }
        res.json({ sent: true, configured: true, provider: 'resend' });
        return;
      }

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });
      await transporter.sendMail({
        from: fromHeader,
        to: recipient,
        subject,
        text: textBody,
        html: htmlBody,
      });
      res.json({ sent: true, configured: true, provider: 'gmail' });
    } catch {
      res.status(502).json({ sent: false, configured: true });
    }
  });

  // Mount Vite in development or serve built dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-vite-ws-client',
          enforce: 'post',
          transform(code: string, id: string) {
            if (id.includes('vite/dist/client/client.mjs') || id.includes('/@vite/client')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* Vite HMR WebSocket disabled in middleware mode */'
              );
            }
            return null;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*splat', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tharanga Motors server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
