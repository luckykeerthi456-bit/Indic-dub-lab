import "server-only";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { AppError } from "@/lib/http";

function getAdminAuth() {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new AppError("Firebase project configuration is missing on the server.", 503, "AUTH_SERVER_NOT_CONFIGURED");
  }
  try {
    // Token signature verification uses Google's published Firebase signing
    // keys and the project ID; no service-account key is needed here.
    const appName = "firebase-auth-verifier";
    const app =
      getApps().find((existingApp) => existingApp.name === appName) ??
      initializeApp({ projectId }, appName);
    return getAuth(app);
  } catch {
    throw new AppError("Server credentials for Firebase token verification are not configured.", 503, "AUTH_SERVER_NOT_CONFIGURED");
  }
}

export async function requireAuthenticatedUid(request: Request): Promise<string> {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new AppError("Sign-in is required.", 401, "AUTH_REQUIRED");
  try {
    const claims = await getAdminAuth().verifyIdToken(token);
    return claims.uid;
  } catch (error) {
    if (error instanceof AppError) throw error;
    // Log only Firebase's error code (never the bearer token) so Cloud Run
    // logs can distinguish an expired token from a project/config mismatch.
    const code =
      typeof error === "object" && error !== null && "code" in error &&
      typeof error.code === "string"
        ? error.code
        : "unknown";
    const message = error instanceof Error ? error.message : "Unknown token verification error.";
    const safeMessage = message
      .replace(/\b[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g, "[redacted-token]")
      .slice(0, 500);
    console.error("Firebase ID token verification failed", { code, message: safeMessage });
    throw new AppError("Your sign-in has expired. Sign in again.", 401, "INVALID_AUTH_TOKEN");
  }
}
