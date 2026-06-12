/**
 * Auth utilities
 *
 * Passwords: bcrypt (cost factor 12) — CWE-916 compliant.
 * Credentials at rest: AES-256-GCM (Node crypto built-in) — CWE-312 compliant.
 * Keys come from env vars only — never hardcoded.
 */
import bcrypt from "bcryptjs";
import crypto from "crypto";

// ── Password hashing ─────────────────────────────────────────────────────────

const BCRYPT_COST = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ── AES-256-GCM encryption ────────────────────────────────────────────────────

function getEncryptionKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error("ENCRYPTION_KEY must be set (64-char hex = 32 bytes). Run: openssl rand -hex 32");
  }
  return Buffer.from(hex, "hex");
}

/** Encrypt an arbitrary string. Returns base64-encoded enc + iv + tag. */
export function encryptString(plaintext: string): { enc: string; iv: string; tag: string } {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // 96-bit IV for GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag(); // 128-bit auth tag
  return {
    enc: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };
}

/** Decrypt a previously encrypted string. Throws on tampered ciphertext. */
export function decryptString(enc: string, iv: string, tag: string): string {
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(enc, "base64")), decipher.final()]);
  return decrypted.toString("utf8");
}

// ── Validation helpers ────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (!email || typeof email !== "string") return "E-mail obrigatório.";
  if (!EMAIL_RE.test(email.trim())) return "E-mail inválido.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password || typeof password !== "string") return "Senha obrigatória.";
  if (password.length < 8) return "Senha deve ter pelo menos 8 caracteres.";
  return null;
}
