import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "alple_admin_session";
const SESSION_PAYLOAD = "alple-admin-v1";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "alple2026";
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyPassword(input: string): boolean {
  if (!input) return false;
  const expected = sha256(getAdminPassword());
  const actual = sha256(input);
  return crypto.timingSafeEqual(expected, actual);
}

export function createSessionToken(): string {
  const secret = sha256(`session-secret:${getAdminPassword()}`);
  const sig = crypto
    .createHmac("sha256", secret)
    .update(SESSION_PAYLOAD)
    .digest("hex");
  return `${SESSION_PAYLOAD}.${sig}`;
}

export function verifySessionToken(token?: string): boolean {
  if (!token) return false;
  const expected = createSessionToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminRequest(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
