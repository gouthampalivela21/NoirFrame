import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from "@firebase/auth";
import {
  auth,
  isAuthorizedOwner,
  ADMIN_EMAIL,
  ADMIN_UID,
  getFirebaseAuthConfigIssue,
} from "../../lib/firebase.js";

const AdminAuthContext = createContext(null);

function describeAuthError(error) {
  const configIssue = getFirebaseAuthConfigIssue();
  if (configIssue) return configIssue;

  switch (error?.code) {
    case "auth/unauthorized-domain":
      return `This website (${typeof window !== "undefined" ? window.location.hostname : "this hostname"}) is not authorized for sign-in. Add this exact hostname to Firebase Authentication → Settings → Authorized domains, then try again.`;
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is disabled for this Firebase project. Enable Email/Password under Firebase Authentication → Sign-in method.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password is incorrect.";
    case "auth/user-disabled":
      return "This admin account is disabled. Contact the project owner.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Wait a little and try again.";
    default:
      return error?.message || "Email sign-in failed. Please try again.";
  }
}

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const verificationFlowRef = useRef(false);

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
              if (!verificationFlowRef.current) {
                await signOut(auth);
              }
              setUser(null);
              setIsOwner(false);
              setAuthError(
                "Access denied: verify this admin email address before signing in."
              );
              setLoading(false);
              return;
            }

            if (!isAuthorizedOwner(currentUser)) {
              await signOut(auth);
              setUser(null);
              setIsOwner(false);
              setAuthError(
                `Access denied: ${currentUser.email || currentUser.uid} is not an authorized Studio OS administrator.`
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

    return () => unsubscribe();
  }, []);

  const loginWithEmail = useCallback(async (email, password) => {
    try {
      setAuthError("");
      setLoading(true);

      const credential = await signInWithEmailAndPassword(
        auth,
        String(email || "").trim().toLowerCase(),
        password
      );
      const signedInUser = credential.user;

      if (!signedInUser.emailVerified) {
        await signOut(auth);
        throw new Error("Access denied: verify this admin email address before signing in.");
      }

      if (!isAuthorizedOwner(signedInUser)) {
        await signOut(auth);
        throw new Error(
          `Access denied: ${signedInUser.email} is not an authorized Studio OS administrator.`
        );
      }

      setUser(signedInUser);
      setIsOwner(true);
      return signedInUser;
    } catch (error) {
      const message = error?.code ? describeAuthError(error) : error.message;
      setAuthError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const resendAdminVerificationEmail = useCallback(async (email, password) => {
    verificationFlowRef.current = true;

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        String(email || "").trim().toLowerCase(),
        password
      );
      const pendingUser = credential.user;

      if (pendingUser.emailVerified) {
        throw new Error("This email is already verified. Try signing in.");
      }

      await sendEmailVerification(pendingUser);
      await signOut(auth);
      return `Verification email sent to ${pendingUser.email}. Check your inbox and Spam folder.`;
    } catch (error) {
      await signOut(auth).catch(() => {});
      const message = error?.code ? describeAuthError(error) : error.message;
      throw new Error(message || "Could not send the verification email. Please try again.");
    } finally {
      verificationFlowRef.current = false;
    }
  }, []);

  const updateAdminProfile = useCallback(async ({ displayName, photoURL }) => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("Your admin session has expired. Sign in again to edit your profile.");

    const cleanName = String(displayName || "").trim();
    if (!cleanName) throw new Error("Enter a name for the admin profile.");

    const cleanPhotoURL = String(photoURL || "").trim();
    if (cleanPhotoURL && !/^https:\/\//i.test(cleanPhotoURL)) {
      throw new Error("Profile photo URL must start with https://.");
    }

    await updateProfile(currentUser, {
      displayName: cleanName,
      photoURL: cleanPhotoURL || null,
    });

    // Keep the Firebase User instance itself intact while refreshing the
    // context's display fields for the dashboard header and profile menu.
    setUser({ ...currentUser, displayName: cleanName, photoURL: cleanPhotoURL || null });
    return { displayName: cleanName, photoURL: cleanPhotoURL || null };
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setIsOwner(false);
      setAuthError("");
    } catch (error) {
      console.error("[Logout Error]:", error);
    }
  }, []);

  const value = {
    user,
    isOwner,
    loading,
    authError,
    setAuthError,
    loginWithEmail,
    resendAdminVerificationEmail,
    updateAdminProfile,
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
