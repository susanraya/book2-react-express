// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label } = UI;

const { Search, Check, X, AlertCircle, CheckCircle } = Icons;

const REGISTERED_EMAILS = ["susan.raya@quorq.ai", "mira.oyelaran@fastmail.com"];
const LAST_EMAIL = "susan.raya@quorq.ai";
const SIGNED_OUT_AT = "09:42";
const HAIRLINE = "rgba(23, 23, 23, 0.12)";
const TINT = "rgba(23, 23, 23, 0.04)";
const SPINES = [28, 40, 22, 34, 18, 44];

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState(LAST_EMAIL);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [formError, setFormError] = React.useState(null);
  const [status, setStatus] = React.useState("idle"); // idle | submitting | success
  const [notice, setNotice] = React.useState("signed-out");

  const alertRef = React.useRef(null);
  const timers = React.useRef([]);

  React.useEffect(() => {
    return () => timers.current.forEach((t) => clearTimeout(t));
  }, []);

  React.useEffect(() => {
    if (formError && alertRef.current) alertRef.current.focus();
  }, [formError]);

  const busy = status === "submitting";

  function validate() {
    const next = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "Enter the email you signed up with.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
      next.email = "That email is missing an @ or a domain.";
    if (!password) next.password = "Enter your password to continue.";
    else if (password.length < 8) next.password = "Passwords on book2 are at least 8 characters.";
    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const next = validate();
    setFieldErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;

    setNotice(null);
    setStatus("submitting");
    timers.current.push(
      setTimeout(() => {
        const known = REGISTERED_EMAILS.includes(email.trim().toLowerCase());
        if (!known) {
          setStatus("idle");
          setFormError("Invalid email or password. Check both and try again.");
          return;
        }
        setStatus("success");
        timers.current.push(setTimeout(() => navigate("shelves"), 900));
      }, 1100),
    );
  }

  const fieldStyle = {
    borderRadius: "6px",
    border: "1px solid " + HAIRLINE,
    backgroundColor: brand.backgroundColor,
    color: brand.primaryColor,
    fontSize: "16px",
    height: "44px",
  };

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
      }}
    >
      <style>{`
        .b2-focus:focus-visible { outline: 2px solid ${brand.primaryColor}; outline-offset: 2px; }
        .b2-enter { animation: b2In 300ms ease-in-out both; }
        @keyframes b2In { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .b2-bar { animation: b2Grow 900ms ease-in-out both; }
        @keyframes b2Grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .b2-spin { animation: b2Turn 900ms linear infinite; }
        @keyframes b2Turn { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .b2-enter, .b2-bar, .b2-spin { animation: none !important; }
        }
      `}</style>

      <header style={{ borderBottom: "1px solid " + HAIRLINE }}>
        <div className="mx-auto flex w-full max-w-[1024px] items-baseline gap-3 px-6 py-4">
          <span style={{ fontFamily: brand.fontHeading, fontSize: "24px", lineHeight: 1.1 }}>
            book2
          </span>
          <span style={{ fontSize: "13px", color: brand.neutralColor }}>
            a shelf for what you have read
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1024px] flex-1 px-6 py-10">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-6 flex items-end gap-1" aria-hidden="true">
            {SPINES.map((h, i) => (
              <span
                key={i}
                style={{
                  display: "block",
                  width: i % 3 === 1 ? "8px" : "5px",
                  height: h + "px",
                  backgroundColor: brand.primaryColor,
                  opacity: 0.15 + i * 0.12,
                  borderRadius: "1px",
                }}
              />
            ))}
          </div>

          <h1 style={{ fontFamily: brand.fontHeading, fontSize: "24px", lineHeight: 1.2 }}>
            Sign in to your shelves
          </h1>
          <p
            className="mt-2"
            style={{ fontSize: "16px", lineHeight: 1.5, color: brand.neutralColor }}
          >
            Your shelves and books are private to this account. Nobody else can open them.
          </p>

          {notice === "signed-out" && status !== "success" && (
            <div
              className="b2-enter mt-6 flex items-start gap-3 p-3"
              style={{ backgroundColor: TINT, borderRadius: "6px" }}
            >
              <CheckCircle aria-hidden="true" className="mt-[2px] h-4 w-4 shrink-0" />
              <p style={{ fontSize: "14px", lineHeight: 1.5 }}>
                You are signed out. The session on this browser ended at{" "}
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{SIGNED_OUT_AT}</span> and can
                no longer open your shelves.
              </p>
              <button
                type="button"
                className="b2-focus -m-2 ml-auto flex h-11 w-11 shrink-0 items-center justify-center"
                style={{ borderRadius: "6px" }}
                aria-label="Dismiss the sign-out message"
                onClick={() => setNotice(null)}
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}

          <div
            className="relative mt-6 overflow-hidden"
            style={{ border: "1px solid " + HAIRLINE, borderRadius: "6px" }}
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 h-full"
              style={{ width: "6px", backgroundColor: brand.primaryColor }}
            />

            {status === "success" ? (
              <div className="b2-enter p-6 pl-[30px]">
                <h2
                  className="flex items-center gap-2"
                  style={{ fontFamily: brand.fontHeading, fontSize: "21px" }}
                >
                  <Check aria-hidden="true" className="h-5 w-5" />
                  Signed in
                </h2>
                <p
                  className="mt-2"
                  style={{ fontSize: "14px", lineHeight: 1.5, color: brand.neutralColor }}
                >
                  Opening the shelves for {email.trim()}.
                </p>
                <div className="mt-4 h-[2px] w-full" style={{ backgroundColor: TINT }}>
                  <div
                    className="b2-bar h-full origin-left"
                    style={{ backgroundColor: brand.primaryColor }}
                  />
                </div>
              </div>
            ) : (
              <form className="p-6 pl-[30px]" onSubmit={handleSubmit} noValidate>
                <h2 className="sr-only">Email and password</h2>

                {formError && (
                  <div
                    ref={alertRef}
                    tabIndex={-1}
                    role="alert"
                    className="b2-enter b2-focus mb-4 flex items-start gap-3 p-3"
                    style={{
                      backgroundColor: TINT,
                      borderRadius: "6px",
                      border: "1px solid " + HAIRLINE,
                    }}
                  >
                    <AlertCircle aria-hidden="true" className="mt-[2px] h-4 w-4 shrink-0" />
                    <p style={{ fontSize: "14px", lineHeight: 1.5 }}>{formError}</p>
                  </div>
                )}

                <div className="mb-4">
                  <Label
                    htmlFor="signin-email"
                    style={{ fontSize: "13px", color: brand.neutralColor }}
                  >
                    Email
                  </Label>
                  <Input
                    id="signin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    className="b2-focus mt-2 w-full px-3"
                    style={{
                      ...fieldStyle,
                      borderColor: fieldErrors.email ? brand.primaryColor : HAIRLINE,
                    }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={fieldErrors.email ? "true" : undefined}
                    aria-describedby={fieldErrors.email ? "signin-email-error" : undefined}
                    disabled={busy}
                  />
                  {fieldErrors.email && (
                    <p
                      id="signin-email-error"
                      className="b2-enter mt-2 flex items-center gap-2"
                      style={{ fontSize: "13px" }}
                    >
                      <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="mb-6">
                  <Label
                    htmlFor="signin-password"
                    style={{ fontSize: "13px", color: brand.neutralColor }}
                  >
                    Password
                  </Label>
                  <div className="relative mt-2">
                    <Input
                      id="signin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="b2-focus w-full pl-3 pr-12"
                      style={{
                        ...fieldStyle,
                        borderColor: fieldErrors.password ? brand.primaryColor : HAIRLINE,
                      }}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-invalid={fieldErrors.password ? "true" : undefined}
                      aria-describedby={fieldErrors.password ? "signin-password-error" : undefined}
                      disabled={busy}
                    />
                    <button
                      type="button"
                      className="b2-focus absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
                      style={{ borderRadius: "6px", color: brand.neutralColor }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                      disabled={busy}
                    >
                      {showPassword ? (
                        <X aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Search aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p
                      id="signin-password-error"
                      className="b2-enter mt-2 flex items-center gap-2"
                      style={{ fontSize: "13px" }}
                    >
                      <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="b2-focus flex w-full items-center justify-center gap-2 transition-opacity"
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: "6px",
                    height: "44px",
                    fontSize: "16px",
                    opacity: busy ? 0.72 : 1,
                    transitionDuration: "200ms",
                    transitionTimingFunction: "ease-in-out",
                  }}
                  disabled={busy}
                  aria-busy={busy ? "true" : "false"}
                >
                  {busy && (
                    <svg viewBox="0 0 16 16" className="b2-spin h-4 w-4" aria-hidden="true">
                      <circle
                        cx="8"
                        cy="8"
                        r="6"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="2"
                      />
                      <path
                        d="M8 2a6 6 0 0 1 6 6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  )}
                  {busy ? "Checking your details" : "Sign in"}
                </Button>

                <p
                  className="mt-4"
                  style={{ fontSize: "13px", lineHeight: 1.5, color: brand.neutralColor }}
                >
                  There is no password reset yet. If you cannot get in, sign up again with a
                  different email.
                </p>
              </form>
            )}
          </div>

          <div className="mt-6" style={{ borderTop: "1px solid " + HAIRLINE }} />

          <p className="mt-4 flex flex-wrap items-center gap-2" style={{ fontSize: "14px" }}>
            <span style={{ color: brand.neutralColor }}>First time on book2?</span>
            <button
              type="button"
              className="b2-focus underline underline-offset-4"
              style={{ borderRadius: "4px", color: brand.primaryColor }}
              onClick={() => navigate("sign-up")}
            >
              Create an account
            </button>
          </p>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid " + HAIRLINE }}>
        <div
          className="mx-auto flex w-full max-w-[1024px] flex-col gap-2 px-6 py-6 sm:flex-row sm:items-center sm:justify-between"
          style={{ fontSize: "13px", color: brand.neutralColor }}
        >
          <p>book2, a bookshelf that only you can read.</p>
          <p style={{ fontVariantNumeric: "tabular-nums" }}>Shelves hold up to 50 books each.</p>
        </div>
      </footer>
    </div>
  );
}
