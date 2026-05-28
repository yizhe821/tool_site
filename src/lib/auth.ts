import type { AdminUser, AppEnv } from "./types";

const encoder = new TextEncoder();
const SESSION_COOKIE = "tool_site_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const DEFAULT_ITERATIONS = 210_000;

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function base64UrlEncode(value: string | Uint8Array) {
  const bytes = typeof value === "string" ? encoder.encode(value) : value;
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return new TextDecoder().decode(base64ToBytes(padded));
}

function timingSafeEqual(left: Uint8Array, right: Uint8Array) {
  if (left.length !== right.length) {
    return false;
  }

  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left[index] ^ right[index];
  }

  return mismatch === 0;
}

function toArrayBuffer(bytes: Uint8Array) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations
    },
    key,
    256
  );

  return new Uint8Array(bits);
}

async function sha256Password(password: string, salt: Uint8Array) {
  const passwordBytes = encoder.encode(password);
  const input = new Uint8Array(salt.length + passwordBytes.length);
  input.set(salt, 0);
  input.set(passwordBytes, salt.length);
  const digest = await crypto.subtle.digest("SHA-256", toArrayBuffer(input));
  return new Uint8Array(digest);
}

export async function hashPassword(password: string, iterations = DEFAULT_ITERATIONS) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  if (iterations !== DEFAULT_ITERATIONS) {
    const hash = await pbkdf2(password, salt, iterations);
    return `pbkdf2$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(hash)}`;
  }

  const hash = await sha256Password(password, salt);
  return `sha256$${bytesToBase64(salt)}$${bytesToBase64(hash)}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterationsValue, saltValue, hashValue] = storedHash.split("$");
  if (scheme === "sha256" && iterationsValue && saltValue && !hashValue) {
    const expected = base64ToBytes(saltValue);
    const actual = await sha256Password(password, base64ToBytes(iterationsValue));
    return timingSafeEqual(actual, expected);
  }

  if (scheme !== "pbkdf2" || !iterationsValue || !saltValue || !hashValue) {
    return false;
  }

  const iterations = Number.parseInt(iterationsValue, 10);
  if (!Number.isFinite(iterations) || iterations < 100_000) {
    return false;
  }

  const expected = base64ToBytes(hashValue);
  const actual = await pbkdf2(password, base64ToBytes(saltValue), iterations);
  return timingSafeEqual(actual, expected);
}

async function hmac(secret: string, payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return new Uint8Array(signature);
}

export async function signSession(env: AppEnv, username: string, now = Date.now()) {
  if (!env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is not configured.");
  }

  const payload = base64UrlEncode(
    JSON.stringify({
      sub: username,
      exp: now + SESSION_MAX_AGE_SECONDS * 1000,
      nonce: crypto.randomUUID()
    })
  );
  const signature = base64UrlEncode(await hmac(env.SESSION_SECRET, payload));
  return `${payload}.${signature}`;
}

export async function verifySession(env: AppEnv, token: string | null | undefined, now = Date.now()) {
  if (!env.SESSION_SECRET || !token) {
    return null;
  }

  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }

  const expected = base64UrlEncode(await hmac(env.SESSION_SECRET, payload));
  if (signature !== expected) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(payload)) as { sub?: unknown; exp?: unknown };
    if (typeof parsed.sub !== "string" || typeof parsed.exp !== "number" || parsed.exp < now) {
      return null;
    }

    return {
      username: parsed.sub
    } satisfies AdminUser;
  } catch {
    return null;
  }
}

export function readSessionCookie(request: Request) {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((item) => item.trim());
  const session = cookies.find((item) => item.startsWith(`${SESSION_COOKIE}=`));
  return session?.slice(SESSION_COOKIE.length + 1) ?? null;
}

export function createSessionCookie(token: string, hostname: string) {
  const secure = hostname === "localhost" || hostname === "127.0.0.1" ? "" : "; Secure";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function clearSessionCookie(hostname: string) {
  const secure = hostname === "localhost" || hostname === "127.0.0.1" ? "" : "; Secure";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function getAdminUser(request: Request, env: AppEnv) {
  return verifySession(env, readSessionCookie(request));
}

export function isAuthConfigured(env: AppEnv) {
  return Boolean(env.ADMIN_USERNAME && env.ADMIN_PASSWORD_HASH && env.SESSION_SECRET);
}
