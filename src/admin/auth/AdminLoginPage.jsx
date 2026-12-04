import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthContext.jsx";
import { Lock, ShieldAlert, ArrowLeft, Loader2, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const {
    loginWithEmail,
    resendAdminVerificationEmail,
    authError,
    setAuthError,
    adminEmail,
  } = useAdminAuth();
  const [email, setEmail] = useState(adminEmail || "");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState("");
  const [localError, setLocalError] = useState("");

  const handleEmailSignIn = async (event) => {
    event.preventDefault();
    setLocalError("");
    setVerificationNotice("");
    setAuthError("");

    try {
      setIsSubmitting(true);
      await loginWithEmail(email, password);
    } catch (error) {
      setLocalError(error.message || "Email sign-in failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setLocalError("");
    setVerificationNotice("");
    setAuthError("");

    try {
      setIsResendingVerification(true);
      const message = await resendAdminVerificationEmail(email, password);
      setVerificationNotice(message);
    } catch (error) {
      setLocalError(error.message || "Could not send the verification email.");
    } finally {
      setIsResendingVerification(false);
    }
  };

  const activeError = localError || authError;
  const canResendVerification = /verify this admin email/i.test(activeError);
  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    border: "1px solid #D8D1C8",
    borderRadius: "8px",
    background: "#FFFEFC",
    color: "#1A1918",
    fontSize: "14px",
  };
  const labelStyle = {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    color: "#514D47",
    marginBottom: "7px",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F6F3EE",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #E5DFD6",
          borderRadius: "14px",
          padding: "48px 36px",
          boxShadow: "0 20px 48px rgba(0,0,0,0.06)",
          color: "#1A1918",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: "32px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 14px",
              borderRadius: "20px",
              backgroundColor: "#F3EFEA",
              border: "1px solid #E5DFD6",
              fontSize: "11px",
              fontWeight: "600",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#6E6A63",
              marginBottom: "20px",
            }}
          >
            <Lock size={12} style={{ color: "#1A1918" }} />
            Single-Owner Secure Access
          </div>

          <h1
            style={{
              fontSize: "24px",
              fontWeight: "700",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              margin: "0 0 8px 0",
              color: "#1A1918",
            }}
          >
            Studio Access
          </h1>
          <p style={{ fontSize: "13px", color: "#6E6A63", margin: 0 }}>
            Phantom Labs &mdash; Visual Stories, Framed Differently
          </p>
        </div>

        {activeError && (
          <div
            role="alert"
            style={{
              backgroundColor: "#FFF5F5",
              border: "1px solid #F5C6CB",
              borderRadius: "8px",
              padding: "12px 14px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              textAlign: "left",
            }}
          >
            <ShieldAlert size={16} style={{ color: "#D93829", flexShrink: 0, marginTop: "2px" }} />
            <span style={{ fontSize: "12.5px", color: "#C92A2A", lineHeight: 1.45 }}>
              {activeError}
            </span>
          </div>
        )}

        <form onSubmit={handleEmailSignIn} style={{ textAlign: "left" }}>
          <label htmlFor="admin-email" style={labelStyle}>
            Email address
          </label>
          <input
            id="admin-email"
            type="email"
            name="email"
            autoComplete="username"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            style={{ ...inputStyle, marginBottom: "16px" }}
          />

          <label htmlFor="admin-password" style={labelStyle}>
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            style={{ ...inputStyle, marginBottom: "20px" }}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              padding: "14px 20px",
              backgroundColor: "#1A1918",
              border: "none",
              borderRadius: "9px",
              color: "#FAF8F5",
              fontSize: "14px",
              fontWeight: "600",
              letterSpacing: "0.02em",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              transition: "all 0.15s ease",
              boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
              opacity: isSubmitting ? 0.75 : 1,
            }}
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
            {isSubmitting ? "Signing in…" : "Sign in securely"}
          </button>
        </form>

        {canResendVerification && (
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={isResendingVerification || isSubmitting}
            style={{
              width: "100%",
              marginTop: "12px",
              padding: "11px 14px",
              backgroundColor: "#FFFFFF",
              border: "1px solid #D8D1C8",
              borderRadius: "8px",
              color: "#1A1918",
              fontSize: "13px",
              fontWeight: "600",
              cursor: isResendingVerification || isSubmitting ? "not-allowed" : "pointer",
              opacity: isResendingVerification ? 0.7 : 1,
            }}
          >
            {isResendingVerification ? "Sending verification email…" : "Resend verification email"}
          </button>
        )}

        {verificationNotice && (
          <div
            role="status"
            style={{
              marginTop: "14px",
              padding: "12px 14px",
              backgroundColor: "#F1FAF2",
              border: "1px solid #B9E3C0",
              borderRadius: "8px",
              color: "#216E39",
              fontSize: "12.5px",
              lineHeight: 1.45,
              textAlign: "left",
            }}
          >
            {verificationNotice}
          </div>
        )}

        <div style={{ marginTop: "28px" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#6E6A63",
              fontSize: "12.5px",
              textDecoration: "none",
              transition: "color 0.15s ease",
            }}
            onMouseEnter={(event) => (event.currentTarget.style.color = "#1A1918")}
            onMouseLeave={(event) => (event.currentTarget.style.color = "#6E6A63")}
          >
            <ArrowLeft size={13} />
            Return to public website
          </Link>
        </div>

        <div
          style={{
            marginTop: "32px",
            paddingTop: "20px",
            borderTop: "1px solid #E8E2D9",
            textAlign: "center",
            fontSize: "11px",
            color: "#8A847C",
            lineHeight: 1.5,
          }}
        >
          Single-owner access restricted to authorized admin accounts.
          <br />
          Only existing authorized accounts can sign in.
        </div>
      </div>
    </div>
  );
}
