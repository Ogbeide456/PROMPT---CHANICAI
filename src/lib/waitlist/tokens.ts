import crypto from "node:crypto";

export function generateRawToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashToken(rawToken: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
}

export function hashIdentifier(rawValue: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(rawValue).digest("hex").slice(0, 32);
}

export function addHoursIso(hours: number, from = new Date()): string {
  return new Date(from.getTime() + hours * 60 * 60 * 1000).toISOString();
}
