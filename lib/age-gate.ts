const DEFAULT_TTL_HOURS = 12;
const DEFAULT_COOKIE_NAME = "age_gate_verified";

function parseTtlHours(raw: string | undefined): number {
  const parsed = Number(raw);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_TTL_HOURS;
  }

  return parsed;
}

export function getAgeGateTtlHours(): number {
  return parseTtlHours(
    process.env.AGE_GATE_TTL_HOURS ?? process.env.NEXT_PUBLIC_AGE_GATE_TTL_HOURS
  );
}

export function getAgeGateMaxAgeSeconds(): number {
  return Math.max(1, Math.round(getAgeGateTtlHours() * 60 * 60));
}

export const AGE_GATE_COOKIE_NAME =
  process.env.AGE_GATE_COOKIE_NAME ?? DEFAULT_COOKIE_NAME;

function getSecret(): string | null {
  const raw = process.env.AGE_GATE_SECRET;
  if (!raw || !raw.trim()) {
    return null;
  }

  return raw;
}

function toBase64Url(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sign(value: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return toBase64Url(signature);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;
}

export async function createAgeGateToken(now = Date.now()): Promise<string> {
  const expiresAtMs = now + getAgeGateMaxAgeSeconds() * 1000;
  const payload = String(expiresAtMs);
  const secret = getSecret();

  if (!secret) {
    return payload;
  }

  const signature = await sign(payload, secret);
  return `${payload}.${signature}`;
}

export async function verifyAgeGateToken(
  token: string | undefined,
  now = Date.now()
): Promise<boolean> {
  if (!token) {
    return false;
  }

  const secret = getSecret();
  let payload = token;

  if (secret) {
    const [rawPayload, providedSignature] = token.split(".");
    if (!rawPayload || !providedSignature) {
      return false;
    }

    const expectedSignature = await sign(rawPayload, secret);
    if (!constantTimeEqual(expectedSignature, providedSignature)) {
      return false;
    }

    payload = rawPayload;
  } else if (token.includes(".")) {
    const [unsignedPayload] = token.split(".");
    if (!unsignedPayload) {
      return false;
    }
    payload = unsignedPayload;
  }

  const expiresAtMs = Number(payload);
  if (!Number.isFinite(expiresAtMs)) {
    return false;
  }

  return now < expiresAtMs;
}
