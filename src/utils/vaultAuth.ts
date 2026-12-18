import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../data/defaultSiteSettings';
import type { HappyCustomerPhoto, SiteSettings } from '../types/showroom';

const VAULT_SALT = 'tm-vault-2026:';
// Salted SHA-256 digest of the showroom admin passcode (no plaintext stored in source)
export const DEFAULT_VAULT_DIGEST =
  '74e39791533ac30adf91d0df43a25cfa5ca2c3d56149eb681c31665f37d40d2a';

const STATIC_DIGEST_KEY = 'tm_static_vault_digest_v1';
const STATIC_SETTINGS_KEY = 'tm_site_settings_v1';
const STATIC_GALLERY_KEY = 'tm_gallery_photos_v1';

const DEFAULT_LOCAL_GALLERY_PHOTOS: HappyCustomerPhoto[] = [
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

// Memory-only rate limit tracking for static deployments (Netlify)
const STATIC_MAX_ATTEMPTS = 6;
const STATIC_WINDOW_MS = 15 * 60 * 1000;
let staticFailureCount = 0;
let staticResetAt = 0;

export function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

// Pure-TypeScript FIPS 180-4 SHA-256 fallback when crypto.subtle is unavailable (e.g. non-HTTPS local preview)
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256FallbackHex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H, (v) => v.toString(16).padStart(8, '0')).join('');
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const data = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return sha256FallbackHex(input);
    }
  }
  return sha256FallbackHex(input);
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomHex(byteCount = 16): string {
  const bytes = new Uint8Array(byteCount);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteCount; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function getStaticActiveDigest(): string {
  try {
    const custom = localStorage.getItem(STATIC_DIGEST_KEY);
    if (custom && /^[a-f0-9]{64}$/i.test(custom)) {
      return custom.toLowerCase();
    }
  } catch {
    // Ignore storage read restrictions
  }
  return DEFAULT_VAULT_DIGEST;
}

export function isStaticSessionToken(token: string | null | undefined): boolean {
  return typeof token === 'string' && token.startsWith('static-vault-');
}

export async function checkVaultStatus(): Promise<{
  mode: 'unclaimed' | 'claimed' | 'env';
  isStaticHost: boolean;
}> {
  try {
    const res = await fetch('/api/admin/auth/status');
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as { mode?: 'unclaimed' | 'claimed' | 'env' };
      return { mode: data.mode || 'claimed', isStaticHost: false };
    }
  } catch {
    // Static host / offline API fallback
  }
  return { mode: 'claimed', isStaticHost: true };
}

export async function loginWithPassword(password: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
  isStaticHost: boolean;
}> {
  // Attempt authoritative Express API first
  try {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (isJsonResponse(res)) {
      const data = (await res.json()) as { token?: string; error?: string };
      if (res.ok && data.token) {
        return { ok: true, token: data.token, isStaticHost: false };
      }
      return { ok: false, error: data.error || 'Incorrect admin password.', isStaticHost: false };
    }
  } catch {
    // Backend unavailable (static hosting such as Netlify) -> fall through to static check
  }

  // Static host (Netlify) client-side salted SHA-256 verification
  const now = Date.now();
  if (staticResetAt > now && staticFailureCount >= STATIC_MAX_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((staticResetAt - now) / 60000));
    return {
      ok: false,
      error: `Too many incorrect attempts. Try again in ${mins} minute(s).`,
      isStaticHost: true,
    };
  }
  if (now > staticResetAt) {
    staticFailureCount = 0;
    staticResetAt = now + STATIC_WINDOW_MS;
  }

  const candidateDigest = await sha256Hex(`${VAULT_SALT}${password}`);
  const activeDigest = getStaticActiveDigest();
  if (!constantTimeHexEqual(candidateDigest, activeDigest)) {
    staticFailureCount += 1;
    if (staticFailureCount === 1) staticResetAt = now + STATIC_WINDOW_MS;
    return { ok: false, error: 'Incorrect admin password.', isStaticHost: true };
  }

  staticFailureCount = 0;
  return {
    ok: true,
    token: `static-vault-${randomHex(16)}`,
    isStaticHost: true,
  };
}

export async function setupVaultPassword(
  password: string,
  confirmPassword: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch('/api/admin/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, confirmPassword }),
    });
    if (isJsonResponse(res)) {
      const data = (await res.json()) as { token?: string; error?: string };
      if (res.ok && data.token) {
        return { ok: true, token: data.token };
      }
      return { ok: false, error: data.error || 'Could not save admin password.' };
    }
  } catch {
    // Fall through to static verification
  }
  return loginWithPassword(password);
}

export async function verifyVaultSession(token: string): Promise<boolean> {
  if (!token) return false;
  if (isStaticSessionToken(token)) return true;
  try {
    const res = await fetch('/api/admin/auth/verify', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (isJsonResponse(res)) {
      return res.ok;
    }
    return true;
  } catch {
    return true;
  }
}

export async function changeVaultPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  if (!isStaticSessionToken(token)) {
    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      if (isJsonResponse(res)) {
        const data = (await res.json()) as { token?: string; error?: string };
        if (res.ok && data.token) {
          return { ok: true, token: data.token };
        }
        return { ok: false, error: data.error || 'Could not update password.' };
      }
    } catch {
      // Static host fallback below
    }
  }

  const currentDigest = await sha256Hex(`${VAULT_SALT}${currentPassword}`);
  if (!constantTimeHexEqual(currentDigest, getStaticActiveDigest())) {
    return { ok: false, error: 'Current admin password is incorrect.' };
  }
  const nextDigest = await sha256Hex(`${VAULT_SALT}${newPassword}`);
  try {
    localStorage.setItem(STATIC_DIGEST_KEY, nextDigest);
  } catch {
    return { ok: false, error: 'Browser storage blocked updating password.' };
  }
  return { ok: true, token: `static-vault-${randomHex(16)}` };
}

export async function logoutVaultSession(token: string | null): Promise<void> {
  if (!token || isStaticSessionToken(token)) return;
  try {
    await fetch('/api/admin/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Ignore transient errors on lock
  }
}

// --- Static Host Fallback Persistence for Site Settings & Delivery Slideshow ---

export function readLocalSiteSettings(): SiteSettings {
  try {
    const raw = localStorage.getItem(STATIC_SETTINGS_KEY);
    if (!raw) return mergeSiteSettings(DEFAULT_SITE_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return mergeSiteSettings(parsed);
  } catch {
    return mergeSiteSettings(DEFAULT_SITE_SETTINGS);
  }
}

export function saveLocalSiteSettings(settings: SiteSettings): SiteSettings {
  const merged = mergeSiteSettings(settings);
  try {
    localStorage.setItem(STATIC_SETTINGS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore quota issues
  }
  return merged;
}

export function resetLocalSiteSettings(): SiteSettings {
  const reset = mergeSiteSettings(DEFAULT_SITE_SETTINGS);
  try {
    localStorage.setItem(STATIC_SETTINGS_KEY, JSON.stringify(reset));
  } catch {
    // Ignore quota issues
  }
  return reset;
}

export function readLocalGalleryPhotos(): HappyCustomerPhoto[] {
  try {
    const raw = localStorage.getItem(STATIC_GALLERY_KEY);
    if (!raw) return DEFAULT_LOCAL_GALLERY_PHOTOS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as HappyCustomerPhoto[])
      : DEFAULT_LOCAL_GALLERY_PHOTOS;
  } catch {
    return DEFAULT_LOCAL_GALLERY_PHOTOS;
  }
}

export function saveLocalGalleryPhotos(items: HappyCustomerPhoto[]): void {
  try {
    localStorage.setItem(STATIC_GALLERY_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota issues
  }
}

export function addLocalGalleryPhoto(
  input: Omit<HappyCustomerPhoto, 'id'>,
): HappyCustomerPhoto[] {
  const current = readLocalGalleryPhotos();
  const nextItem: HappyCustomerPhoto = {
    id: `gal-${Date.now()}-${randomHex(3)}`,
    ...input,
  };
  const updated = [nextItem, ...current].slice(0, 40);
  saveLocalGalleryPhotos(updated);
  return updated;
}

export function deleteLocalGalleryPhoto(id: string): HappyCustomerPhoto[] {
  const current = readLocalGalleryPhotos();
  const next = current.filter((item) => item.id !== id);
  saveLocalGalleryPhotos(next);
  return next;
}
