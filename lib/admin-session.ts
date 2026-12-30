import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const adminCookieName = "birthday_admin";
const sessionDurationSeconds = 60 * 60 * 8;

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : undefined;
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && getSessionSecret());
}

export function verifyAdminPassword(password: string) {
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredPassword || !isAdminConfigured()) {
    return false;
  }

  const submittedHash = createHash("sha256").update(password).digest();
  const configuredHash = createHash("sha256").update(configuredPassword).digest();
  return timingSafeEqual(submittedHash, configuredHash);
}

export function createAdminSession() {
  const secret = getSessionSecret();

  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
  }

  const expiresAt = String(Date.now() + sessionDurationSeconds * 1000);
  const signature = createHmac("sha256", secret).update(expiresAt).digest("base64url");
  return `${expiresAt}.${signature}`;
}

export function isValidAdminSession(token: string | undefined) {
  const secret = getSessionSecret();

  if (!secret || !token) {
    return false;
  }

  const separator = token.indexOf(".");
  if (separator < 1) {
    return false;
  }

  const expiresAt = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= Date.now()) {
    return false;
  }

  const expectedSignature = createHmac("sha256", secret).update(expiresAt).digest();
  const receivedSignature = Buffer.from(signature, "base64url");

  return (
    receivedSignature.length === expectedSignature.length &&
    timingSafeEqual(receivedSignature, expectedSignature)
  );
}

export const adminSessionDurationSeconds = sessionDurationSeconds;
