"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiClientError } from "../../lib/api.ts";

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialMode = params.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        const res = await api.signup({
          email: email.trim(),
          password,
          fullName: fullName.trim() || undefined,
        });
        if (res.emailConfirmationRequired) {
          setInfo(
            `Account created for ${res.user.email}. Please check your inbox and confirm your email, then log in.`,
          );
          setMode("login");
          return;
        }
        router.push("/onboarding");
        router.refresh();
      } else {
        await api.login({ email: email.trim(), password });
        // Route straight to onboarding if profile is incomplete, else dashboard.
        try {
          const { profile } = await api.getProfile();
          router.push(profile?.onboardingCompleted ? "/dashboard" : "/onboarding");
        } catch {
          router.push("/dashboard");
        }
        router.refresh();
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detail = err.details?.[0]?.message;
        setError(detail ? `${err.message}: ${detail}` : err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-narrow">
      <div className="card">
        <span className="eyebrow">{mode === "signup" ? "Create account" : "Welcome back"}</span>
        <h1 className="page-title">
          {mode === "signup" ? "Start planning your goals" : "Log in to Waypoint"}
        </h1>
        <p className="muted" style={{ marginBottom: "1.4rem" }}>
          {mode === "signup"
            ? "Your financial profile and goals are private and isolated to your account."
            : "Pick up where you left off with your goals, plans, and history."}
        </p>

        <div className="row" style={{ marginBottom: "1.25rem" }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === "login" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === "signup" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
          >
            Create account
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-success">{info}</div>}

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="fullName">Your name</label>
              <input
                id="fullName"
                className="input"
                type="text"
                placeholder="e.g. Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              required
              minLength={mode === "signup" ? 8 : 1}
              placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.4rem" }} disabled={loading}>
            {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>

        <hr className="divider" />
        <p className="muted" style={{ margin: 0, textAlign: "center" }}>
          Just exploring?{" "}
          <Link href="/demo" style={{ color: "var(--primary)", fontWeight: 650 }}>
            Open the login-free demo →
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<main className="container-narrow"><p className="muted">Loading…</p></main>}>
      <AuthFormInner />
    </Suspense>
  );
}
