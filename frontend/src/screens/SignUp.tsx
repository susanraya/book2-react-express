// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Input, Label } = UI;

const { Check, ChevronRight, AlertCircle, CheckCircle } = Icons;

const PRODUCT = "book2 react express";

// Book spines standing on a shelf: the signature mark of this app.
const SPINES = [
  { h: 70, w: 7, tint: 88 },
  { h: 86, w: 4, tint: 46 },
  { h: 58, w: 9, tint: 70 },
  { h: 92, w: 5, tint: 22 },
  { h: 76, w: 6, tint: 60 },
  { h: 64, w: 4, tint: 34 },
  { h: 88, w: 8, tint: 82 },
  { h: 54, w: 5, tint: 50 },
];

const PROMISES = [
  {
    title: "Shelves, not folders",
    body: "Call one 'Winter reading' and fill it with up to 50 books.",
  },
  {
    title: "Read, or not read yet",
    body: "One tap marks a book read. One more takes it back.",
  },
  {
    title: "Yours alone",
    body: "Shelves are tied to your account. Nobody else can open them.",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Screen() {
  const navigate = useNavigate();
  const INK = brand.primaryColor;
  const MUTED = brand.neutralColor;
  const BG = brand.backgroundColor;
  const HAIRLINE = `color-mix(in srgb, ${MUTED} 32%, ${BG})`;
  const SURFACE = `color-mix(in srgb, ${MUTED} 7%, ${BG})`;

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [takenEmail, setTakenEmail] = React.useState(null);
  const [formError, setFormError] = React.useState(null);
  const [status, setStatus] = React.useState("idle"); // idle | submitting | done
  const emailRef = React.useRef(null);
  const passwordRef = React.useRef(null);
  const mountedRef = React.useRef(true);

  React.useEffect(
    () => () => {
      mountedRef.current = false;
    },
    [],
  );

  const busy = status === "submitting";

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const trimmed = email.trim().toLowerCase();
    const next = {};
    if (!trimmed) {
      next.email = "Enter the email you want to sign in with.";
    } else if (!EMAIL_RE.test(trimmed)) {
      next.email = "This needs an @ and a domain, like you@fastmail.com.";
    }
    if (!password) {
      next.password = "Choose a password to keep your shelves private.";
    }

    setTakenEmail(null);
    setFormError(null);
    setErrors(next);

    if (Object.keys(next).length > 0) {
      if (next.email && emailRef.current) emailRef.current.focus();
      else if (next.password && passwordRef.current) passwordRef.current.focus();
      return;
    }

    setStatus("submitting");

    const { data, error } = await api.POST("/auth/signup", {
      body: { email: trimmed, password },
    });

    if (!mountedRef.current) return;

    if (error) {
      setStatus("idle");
      if (error.code === "EMAIL_ALREADY_REGISTERED") {
        setTakenEmail(trimmed);
        if (emailRef.current) emailRef.current.focus();
      } else {
        setFormError(error.message || "Check the email and password and try again.");
      }
      return;
    }

    setSessionToken(data.token);
    setStatus("done");
  }

  const longEnough = password.length >= 8;

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: BG, color: INK, fontFamily: brand.fontBody }}
    >
      <style>{`
        .b2-focus:focus-visible {
          outline: 2px solid ${INK};
          outline-offset: 2px;
          border-radius: 6px;
        }
        .b2-enter { animation: b2-rise 300ms ease-in-out both; }
        @keyframes b2-rise {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        .b2-spin { animation: b2-turn 900ms linear infinite; }
        @keyframes b2-turn { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .b2-enter, .b2-spin { animation: none !important; }
        }
      `}</style>

      {/* Top bar */}
      <header style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="mx-auto flex w-full max-w-[1024px] items-center justify-between gap-4 px-6 py-4">
          <span
            className="truncate"
            style={{ fontFamily: brand.fontHeading, fontSize: "21px", lineHeight: 1.2 }}
          >
            {PRODUCT}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline" style={{ fontSize: "13px", color: MUTED }}>
              Already have shelves?
            </span>
            <button
              type="button"
              onClick={() => navigate("sign-in")}
              className="b2-focus inline-flex h-11 items-center rounded-full px-4 transition-colors duration-200 ease-in-out"
              style={{ fontSize: "14px", border: `1px solid ${HAIRLINE}`, color: INK }}
            >
              Sign in
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1024px] px-6 pb-10 pt-10">
        <div className="mx-auto w-full max-w-[520px]">
          {/* Signature: spines standing on a shelf */}
          <div aria-hidden="true">
            <div className="flex h-10 items-end gap-1">
              {SPINES.map((spine, i) => (
                <span
                  key={i}
                  style={{
                    height: spine.h + "%",
                    width: spine.w + "px",
                    borderRadius: "4px 4px 0 0",
                    backgroundColor: `color-mix(in srgb, ${INK} ${spine.tint}%, ${BG})`,
                  }}
                />
              ))}
            </div>
            <div style={{ borderTop: `1px solid ${INK}` }} />
          </div>

          <h1
            className="mt-6"
            style={{ fontFamily: brand.fontHeading, fontSize: "24px", lineHeight: 1.25 }}
          >
            Start a bookshelf that is only yours
          </h1>
          <p
            className="mt-3 max-w-[46ch]"
            style={{ fontSize: "16px", lineHeight: 1.55, color: MUTED }}
          >
            An email and a password is all it takes. You are signed in the moment the account is
            made, and your first shelf is one step after that.
          </p>

          {status === "done" ? (
            <section
              aria-live="polite"
              className="b2-enter mt-6 p-6"
              style={{
                border: `1px solid ${HAIRLINE}`,
                borderRadius: "6px",
                backgroundColor: SURFACE,
              }}
            >
              <h2
                className="flex items-center gap-2"
                style={{ fontFamily: brand.fontHeading, fontSize: "21px" }}
              >
                <CheckCircle className="h-5 w-5" aria-hidden="true" />
                Account made
              </h2>
              <p className="mt-3" style={{ fontSize: "14px", lineHeight: 1.55, color: MUTED }}>
                You are signed in as{" "}
                <span style={{ color: INK, fontVariantNumeric: "tabular-nums" }}>
                  {email.trim()}
                </span>
                . Your password is stored hashed, never as text.
              </p>
              <button
                type="button"
                onClick={() => navigate("shelves")}
                className="b2-focus mt-6 inline-flex h-11 w-full items-center justify-center gap-2 transition-opacity duration-200 ease-in-out hover:opacity-90"
                style={{ backgroundColor: INK, color: BG, borderRadius: "6px", fontSize: "14px" }}
              >
                Open my shelves
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </section>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="mt-6 p-6"
              style={{ border: `1px solid ${HAIRLINE}`, borderRadius: "6px" }}
            >
              <h2 className="sr-only">Create your account</h2>

              {takenEmail && (
                <div
                  role="alert"
                  className="b2-enter mb-4 flex gap-3 p-4"
                  style={{
                    border: `1px solid ${INK}`,
                    borderRadius: "6px",
                    backgroundColor: SURFACE,
                  }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p style={{ fontSize: "14px", lineHeight: 1.5 }}>
                      {takenEmail} is already registered.
                    </p>
                    <p className="mt-1" style={{ fontSize: "13px", lineHeight: 1.5, color: MUTED }}>
                      Sign in with that email, or use another one here. Nothing you typed was lost.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("sign-in")}
                      className="b2-focus mt-3 inline-flex h-11 items-center rounded-full px-4 transition-colors duration-200 ease-in-out"
                      style={{ border: `1px solid ${HAIRLINE}`, fontSize: "13px", color: INK }}
                    >
                      Go to sign in
                    </button>
                  </div>
                </div>
              )}

              {formError && !takenEmail && (
                <div
                  role="alert"
                  className="b2-enter mb-4 flex gap-3 p-4"
                  style={{
                    border: `1px solid ${INK}`,
                    borderRadius: "6px",
                    backgroundColor: SURFACE,
                  }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p style={{ fontSize: "14px", lineHeight: 1.5 }}>{formError}</p>
                </div>
              )}

              <div>
                <Label htmlFor="signup-email" style={{ fontSize: "13px" }}>
                  Email
                </Label>
                <Input
                  id="signup-email"
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled={busy}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? "true" : undefined}
                  aria-describedby={errors.email ? "signup-email-error" : undefined}
                  className="b2-focus mt-2 w-full"
                  style={{
                    fontSize: "16px",
                    borderRadius: "6px",
                    borderColor: errors.email ? INK : HAIRLINE,
                  }}
                />
                {errors.email && (
                  <p
                    id="signup-email-error"
                    role="alert"
                    className="mt-2"
                    style={{ fontSize: "13px", color: INK }}
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <Label htmlFor="signup-password" style={{ fontSize: "13px" }}>
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="b2-focus px-1 py-1"
                    style={{ fontSize: "13px", color: MUTED }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <Input
                  id="signup-password"
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  disabled={busy}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={errors.password ? "true" : undefined}
                  aria-describedby={
                    errors.password ? "signup-password-error" : "signup-password-hint"
                  }
                  className="b2-focus mt-2 w-full"
                  style={{
                    fontSize: "16px",
                    borderRadius: "6px",
                    borderColor: errors.password ? INK : HAIRLINE,
                  }}
                />
                {errors.password ? (
                  <p
                    id="signup-password-error"
                    role="alert"
                    className="mt-2"
                    style={{ fontSize: "13px", color: INK }}
                  >
                    {errors.password}
                  </p>
                ) : (
                  <p
                    id="signup-password-hint"
                    className="mt-2 flex items-center gap-1.5"
                    style={{
                      fontSize: "13px",
                      color: longEnough ? INK : MUTED,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {longEnough && <Check className="h-4 w-4" aria-hidden="true" />}
                    {longEnough
                      ? "Long enough: " + password.length + " characters."
                      : "8 characters or more."}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={busy}
                aria-busy={busy ? "true" : "false"}
                className="b2-focus mt-6 inline-flex h-11 w-full items-center justify-center gap-2 transition-opacity duration-200 ease-in-out hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: INK, color: BG, borderRadius: "6px", fontSize: "14px" }}
              >
                {busy && (
                  <span
                    className="b2-spin inline-block h-4 w-4 rounded-full"
                    style={{
                      border: `2px solid color-mix(in srgb, ${BG} 40%, transparent)`,
                      borderTopColor: BG,
                    }}
                    aria-hidden="true"
                  />
                )}
                {busy ? "Making your account" : "Create account"}
              </button>

              <p className="mt-4" style={{ fontSize: "13px", lineHeight: 1.5, color: MUTED }}>
                Free to use. No card is asked for, now or later.
              </p>
            </form>
          )}

          <h2 className="sr-only">What an account gives you</h2>
          <ul className="mt-10" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
            {PROMISES.map((item) => (
              <li
                key={item.title}
                className="py-4"
                style={{ borderBottom: `1px solid ${HAIRLINE}` }}
              >
                <p style={{ fontFamily: brand.fontHeading, fontSize: "18px", lineHeight: 1.3 }}>
                  {item.title}
                </p>
                <p className="mt-1" style={{ fontSize: "14px", lineHeight: 1.55, color: MUTED }}>
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <footer style={{ borderTop: `1px solid ${HAIRLINE}` }}>
        <div className="mx-auto flex w-full max-w-[1024px] flex-col gap-2 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p style={{ fontSize: "13px", color: MUTED }}>
            {PRODUCT}. Email and password only, no cover uploads, no mail.
          </p>
          <button
            type="button"
            onClick={() => navigate("sign-in")}
            className="b2-focus self-start px-1 py-2 underline underline-offset-4 sm:self-auto"
            style={{ fontSize: "13px", color: INK }}
          >
            Sign in to an existing account
          </button>
        </div>
      </footer>
    </div>
  );
}
