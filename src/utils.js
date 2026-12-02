export const LIMITS = { name: 100, designation: 100, email: 254, title: 300, text: 300, url: 500 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(v) {
  return EMAIL_RE.test(v);
}

export function isValidHttpUrl(v) {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function trimAll(obj) {
  const out = {};
  for (const k of Object.keys(obj)) out[k] = String(obj[k] ?? '').trim().replace(/\s+/g, ' ');
  return out;
}
