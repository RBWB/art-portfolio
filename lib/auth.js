const crypto = require('crypto');

// SESSION_SECRET should be a long random string set as a Vercel env var.
// It's what makes the admin token unforgeable without knowing the secret.
const SECRET = process.env.SESSION_SECRET || 'change-me-in-production';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 6; // tokens are valid for 6 hours

function sign(expiresAt) {
  return crypto.createHmac('sha256', SECRET).update(String(expiresAt)).digest('hex');
}

// Called by /api/login after the password check succeeds.
function createToken() {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  return `${expiresAt}.${sign(expiresAt)}`;
}

// Called by any endpoint that mutates data (create/delete artwork).
function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;

  const [expiresAtStr, sig] = token.split('.');
  const expiresAt = Number(expiresAtStr);
  if (!expiresAt || Number.isNaN(expiresAt) || Date.now() > expiresAt) return false;

  const expectedSig = sign(expiresAt);
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false; // sig length mismatch etc.
  }
}

module.exports = { createToken, verifyToken };
