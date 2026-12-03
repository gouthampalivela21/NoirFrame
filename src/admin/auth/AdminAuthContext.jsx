import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
} from "@firebase/auth";
import { auth, googleProvider, isAuthorizedOwner, ADMIN_EMAIL, ADMIN_UID, getFirebaseAuthConfigIssue } from "../../lib/firebase.js";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const describeAuthError = (error) => {
    const configIssue = getFirebaseAuthConfigIssue();
    if (configIssue) return configIssue;
    switch (error?.code) {
      case "auth/unauthorized-domain":
        return `This website (${typeof window !== "undefined" ? window.location.hostname : "this hostname"}) is not authorized for Google sign-in. Add this exact hostname to Firebase Authentication → Settings → Authorized domains, then try again.`;
      case "auth/operation-not-allowed":
        return "Google sign-in is disabled for this Firebase project. Enable Google under Firebase Authentication → Sign-in method.";
      case "auth/popup-blocked":
        return "Your browser blocked the sign-in window. Please allow pop-ups and try again.";
      case "auth/popup-closed-by-user":
        return "The Google sign-in window was closed before sign-in finished. Please try again.";
      case "auth/internal-error":
        return "Google sign-in returned without a saved session. Check the Firebase callback domain and Google redirect URI for this website.";
      default:
        return error?.message || "Google authentication failed. Please try again.";
    }
  };

  // Listen to Firebase Auth state with immediate single-owner verification
  useEffect(() => {
    const handleAuthError = (error) => {
      console.error("[Studio Auth Error]", error);
      setUser(null);
      setIsOwner(false);
      setAuthError(
        error?.code === "auth/invalid-api-key"
          ? "Studio sign-in is unavailable because the deployed Firebase API key is invalid. Update VITE_FIREBASE_API_KEY in Vercel and redeploy."
          : describeAuthError(error)
      );
      setLoading(false);
    };

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(
        auth,
        async (currentUser) => {
          setLoading(true);

          try {
            if (!currentUser) {
              setUser(null);
              setIsOwner(false);
              setLoading(false);
              return;
            }

            if (!currentUser.emailVerified) {
              await signOut(auth);
              setUser(null);
              setIsOwner(false);
              setAuthError(
                "Access Denied: Your admin email has not been verified. Please verify your email before accessing Studio OS."
              );
              setLoading(false);
              return;
            }

            const authorized = isAuthorizedOwner(currentUser);
            if (!authorized) {
              await signOut(auth);
              setUser(null);
              setIsOwner(false);
              setAuthError(
                `Access Denied: Account (${currentUser.email || currentUser.uid}) is not authorized as the Studio OS administrator.`
              );
              setLoading(false);
              return;
            }

            setUser(currentUser);
            setIsOwner(true);
            setAuthError("");
            setLoading(false);
          } catch (error) {
            handleAuthError(error);
          }
        },
        handleAuthError
      );
    } catch (error) {
      handleAuthError(error);
    }

    // Resolve redirect callbacks explicitly so Safari and other browsers that
    // block third-party storage surface callback failures instead of silently
    // returning to the signed-out screen.
    getRedirectResult(auth).catch(handleAuthError);

    return () => unsubscribe();
  }, []);

  // Single-Owner Google OAuth Login
  const loginWithGoogle = useCallback(async () => {
    try {
      setAuthError("");
      setLoading(true);

      let credential;
      try {
        credential = await signInWithPopup(auth, googleProvider);
      } catch (popupError) {
        // Safari and privacy-focused browsers can fail Firebase's popup
        // handshake. A full-page redirect uses the same provider and keeps
        // the existing single-owner authorization check intact.
        if ([
          "auth/internal-error",
          "auth/popup-blocked",
          "auth/operation-not-supported-in-this-environment",
        ].includes(popupError?.code)) {
          await signInWithRedirect(auth, googleProvider);
          return null;
        }
        throw popupError;
      }
      const signedInUser = credential.user;

      if (!signedInUser.emailVerified) {
        await signOut(auth);
        throw new Error("Access Denied: Unverified Google email address.");
      }

      if (!isAuthorizedOwner(signedInUser)) {
        await signOut(auth);
        throw new Error(
          `Access Denied: Google account (${signedInUser.email}) is not the authorized owner.`
        );
      }

      setUser(signedInUser);
      setIsOwner(true);
      return signedInUser;
    } catch (err) {
      setAuthError(describeAuthError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Sign out cleanly
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setIsOwner(false);
      setAuthError("");
    } catch (err) {
      console.error("[Logout Error]:", err);
    }
  }, []);

  const value = {
    user,
    isOwner,
    loading,
    authError,
    setAuthError,
    loginWithGoogle,
    logout,
    adminEmail: ADMIN_EMAIL,
    adminUid: ADMIN_UID,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
