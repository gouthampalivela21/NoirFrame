import { initializeApp, getApps, getApp } from "@firebase/app";
import { getAuth, GoogleAuthProvider } from "@firebase/auth";

// Safe environment resolver for Vite and SSR/Node runtimes
const getEnv = () => {
  if (typeof import.meta !== "undefined" && import.meta.env) {
    return import.meta.env;
  }
  if (typeof process !== "undefined" && process.env) {
    return process.env;
  }
  return {};
};

const env = getEnv();

// On the public site, serve Firebase's sign-in helper from the same hostname
// as the app. Safari blocks the cross-site storage handshake used by the
// default *.firebaseapp.com auth domain during redirect sign-in.
const productionSiteHosts = new Set(["noirframe.in", "www.noirframe.in"]);
const siteHost = typeof window !== "undefined" ? window.location.hostname : "";
const siteAuthDomain = productionSiteHosts.has(siteHost) ? siteHost : "";

// Production Firebase Configuration
// Environment variables are loaded securely via Vite (VITE_*)
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "",
  authDomain: siteAuthDomain || env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: env.VITE_FIREBASE_APP_ID || "",
};

// Initialize Firebase App singleton safely
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firebase Auth needs these values to complete the Google OAuth handshake.
// Expose a safe readiness check so the login screen can explain missing
// deployment configuration instead of showing Firebase's generic internal error.
export function getFirebaseAuthConfigIssue() {
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  const missing = required.filter((key) => !firebaseConfig[key]);
  return missing.length
    ? `Firebase sign-in is missing ${missing.join(", ")}. Set the VITE_FIREBASE_* variables in the deployment environment and redeploy.`
    : "";
}

// Strict Single-Owner Security Credentials
export const ADMIN_UID =
  env.VITE_ADMIN_UID ||
  env.NEXT_PUBLIC_ADMIN_UID ||
  "YOUR_EXACT_FIREBASE_UID";

const rawAdminEmails = env.VITE_ADMIN_EMAIL || env.FOUNDER_EMAIL || "";

export const ALLOWED_ADMIN_EMAILS = rawAdminEmails
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)
  .slice(0, 1);

export const ADMIN_EMAIL = ALLOWED_ADMIN_EMAILS[0] || "";

/**
 * Validates whether the given user object matches the designated single-owner admin.
 * Requires:
 * 1. user !== null
 * 2. user.emailVerified === true
 * 3. user.uid === ADMIN_UID (or user.email is in ALLOWED_ADMIN_EMAILS)
 */
export function isAuthorizedOwner(user) {
  if (!user) return false;

  // Strict email verification check
  const isEmailVerified = user.emailVerified === true;
  if (!isEmailVerified) return false;

  const matchesUid =
    Boolean(ADMIN_UID) &&
    ADMIN_UID !== "YOUR_EXACT_FIREBASE_UID" &&
    ADMIN_UID !== "<MY_ADMIN_UID>" &&
    user.uid === ADMIN_UID;

  const userEmail = String(user.email || "").toLowerCase().trim();
  const matchesEmail = ALLOWED_ADMIN_EMAILS.includes(userEmail);

  // If ADMIN_UID is explicitly configured with a real UID, check UID match
  if (ADMIN_UID && ADMIN_UID !== "YOUR_EXACT_FIREBASE_UID" && ADMIN_UID !== "<MY_ADMIN_UID>") {
    return matchesUid || matchesEmail;
  }

  return matchesEmail;
}
