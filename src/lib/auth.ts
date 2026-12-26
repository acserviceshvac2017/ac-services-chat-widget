import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { sql } from "./db";

const COOKIE_NAME = "acs_leads_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    const dummy = Buffer.alloc(left.length);
    timingSafeEqual(left, dummy);
    return false;
  }
  return timingSafeEqual(left, right);
}

async function getSecret(name: string): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_secrets where name = $1", [name]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    "insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    [name, value],
  );
  const stored = await sql<{ value: string }>("select value from app_secrets where name = $1", [name]);
  return stored[0]?.value ?? value;
}

export async function getSessionSecret(): Promise<string> {
  return getSecret("session_hmac");
}

export async function getLeadsPasscode(): Promise<{ passcode: string; localPreview: boolean }> {
  const configured = process.env.LEADS_PASSCODE?.trim() ?? "";
  if (configured !== "") {
    return { passcode: configured, localPreview: false };
  }
  if (published) {
    return { passcode: "", localPreview: false };
  }
  const passcode = await getSecret("local_leads_passcode");
  try {
    await writeFile(".local-leads-passcode", `${passcode}\n`, { mode: 0o600 });
  } catch {
    await mkdir(".", { recursive: true }).catch(() => undefined);
  }
  return { passcode, localPreview: true };
}

export async function passcodeConfigured(): Promise<boolean> {
  const { passcode } = await getLeadsPasscode();
  return passcode !== "";
}

export async function verifyPasscode(input: string): Promise<boolean> {
  const { passcode } = await getLeadsPasscode();
  if (passcode === "") return false;
  const left = createHmac("sha256", "acs-passcode").update(input).digest();
  const right = createHmac("sha256", "acs-passcode").update(passcode).digest();
  return timingSafeEqual(left, right);
}

function encodeSession(expiresAt: number, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt, v: 1 })).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function createSessionCookie(request: Request): Promise<string> {
  const secret = await getSessionSecret();
  const token = encodeSession(Date.now() + SESSION_TTL_MS, secret);
  const secure = isSecureRequest(request);
  const parts = [
    `${COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const secure = isSecureRequest(request);
  const parts = [`${COOKIE_NAME}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export async function isUnlocked(request: Request): Promise<boolean> {
  if (!(await passcodeConfigured())) return false;
  const cookie = readCookie(request, COOKIE_NAME);
  if (!cookie) return false;
  const [payload, sig] = cookie.split(".");
  if (!payload || !sig) return false;
  const secret = await getSessionSecret();
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number; v?: number };
    return data.v === 1 && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function isTrustedMutation(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}

function isSecureRequest(request: Request): boolean {
  if (request.url.startsWith("https://")) return true;
  return request.headers.get("x-forwarded-proto") === "https";
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

export async function requireOwner(request: Request): Promise<Response | null> {
  if (!(await isUnlocked(request))) {
    return Response.json(
      { error: "locked" },
      { status: 401, headers: { "cache-control": "private, no-store" } },
    );
  }
  return null;
}
