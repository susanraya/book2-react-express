// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";

const { Button, Input, Label, Separator, Empty } = UI;

const { Plus, Check, X, ChevronRight, Trash, AlertCircle, CheckCircle } = Icons;

const MAX_NAME = 100;
const ACCOUNT_EMAIL = "susan.raya@quorq.ai";
const LAST_SYNC = "09:14";

const SPINE_HEIGHTS = [16, 22, 18, 26, 20, 24, 17, 25, 19, 23, 21, 27, 15, 22];

const INITIAL_SHELVES = [
  { id: "sh_9142", name: "To read in 2027", books: 8, created: "12 Dec 2026" },
  { id: "sh_9108", name: "Reference and manuals", books: 0, created: "15 Dec 2026" },
  { id: "sh_8871", name: "Borrowed from Mira", books: 3, created: "28 Nov 2026" },
  { id: "sh_8604", name: "Fiction", books: 23, created: "4 Nov 2026" },
  { id: "sh_8233", name: "Scandinavian crime", books: 14, created: "19 Aug 2026" },
  { id: "sh_7990", name: "Cookbooks", books: 5, created: "2 Sep 2026" },
  { id: "sh_7612", name: "Poetry, slowly", books: 11, created: "7 Jul 2026" },
];

const tint = (p) =>
  "color-mix(in srgb, " + brand.primaryColor + " " + p + "%, " + brand.backgroundColor + ")";

const bookCount = (n) => (n === 0 ? "No books yet" : n + (n === 1 ? " book" : " books"));

function Spines({ count }) {
  return (
    <span aria-hidden="true" className="hidden sm:flex items-end gap-[3px] h-7 w-[88px] shrink-0">
      {count === 0 ? (
        <span
          className="w-full"
          style={{ height: 1, backgroundColor: tint(22), marginBottom: 2 }}
        />
      ) : (
        Array.from({ length: Math.min(count, 14) }).map((_, i) => (
          <span
            key={i}
            style={{
              width: 3,
              height: SPINE_HEIGHTS[i % SPINE_HEIGHTS.length],
              borderRadius: 1,
              backgroundColor: i % 3 === 0 ? tint(78) : tint(42),
            }}
          />
        ))
      )}
    </span>
  );
}

export default function Screen() {
  const navigate = useNavigate();
  const [shelves, setShelves] = React.useState(INITIAL_SHELVES);
  const [name, setName] = React.useState("");
  const [nameError, setNameError] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("ready");
  const [sync, setSync] = React.useState("stale");
  const [note, setNote] = React.useState(null);
  const [confirmId, setConfirmId] = React.useState(null);
  const [addedId, setAddedId] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);
  const nameRef = React.useRef(null);

  React.useEffect(() => {
    if (status !== "loading") return undefined;
    const t = setTimeout(() => {
      setStatus("ready");
      setSync("ok");
      setNote("Shelves are up to date as of just now.");
    }, 800);
    return () => clearTimeout(t);
  }, [status]);

  const q = query.trim().toLowerCase();
  const filtered = q ? shelves.filter((s) => s.name.toLowerCase().includes(q)) : shelves;

  const createShelf = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const value = name.trim();
    if (!value) {
      setNameError("A name is required.");
      if (nameRef.current) nameRef.current.focus();
      return;
    }
    if (value.length > MAX_NAME) {
      setNameError("Keep the name to 100 characters. This one is " + value.length + ".");
      if (nameRef.current) nameRef.current.focus();
      return;
    }

    setSubmitting(true);
    const { data, error, response } = await api.POST("/shelves", { body: { name: value } });
    setSubmitting(false);

    if (error) {
      if (response && response.status === 409) {
        setNameError("“" + value + "” is taken. You already have a shelf with that name.");
      } else {
        setNameError(error.message || "The shelf could not be created. Try again.");
      }
      if (nameRef.current) nameRef.current.focus();
      return;
    }

    const shelf = {
      id: data.id,
      name: data.name,
      books: 0,
      created: "Today",
    };
    setShelves([shelf, ...shelves]);
    setAddedId(shelf.id);
    setName("");
    setNameError("");
    setQuery("");
    setNote("“" + value + "” is on your shelves. Open it to add the first book.");
  };

  const deleteShelf = (shelf) => {
    setShelves(shelves.filter((s) => s.id !== shelf.id));
    setConfirmId(null);
    setNote(
      shelf.books === 0
        ? "Deleted “" + shelf.name + "”. It held no books."
        : "Deleted “" + shelf.name + "” and the " + shelf.books + " books on it.",
    );
  };

  // AC-006, AC-007, NFR-003: revoke the token server-side so it can no longer reach this
  // user's data, then clear it locally and return to Sign In regardless of whether the
  // call reached the server, so the local session always ends on sign-out.
  const signOut = async () => {
    try {
      await api.POST("/auth/signout");
    } catch {
      // The sign-out call may not reach the server; the session still ends locally below.
    } finally {
      clearSessionToken();
      navigate("sign-in");
    }
  };

  const muted = brand.neutralColor;
  const hair = tint(12);
  const panel = {
    border: "1px solid " + hair,
    borderRadius: "6px",
    backgroundColor: tint(3),
  };

  return (
    <div
      data-shelves
      className="mx-auto w-full max-w-[1024px] px-6 pb-10 pt-6"
      style={{
        fontFamily: brand.fontBody,
        color: brand.primaryColor,
        backgroundColor: brand.backgroundColor,
        "--fg": brand.primaryColor,
      }}
    >
      <style>{`
[data-shelves] .fr:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; border-radius: 6px; }
[data-shelves] .rowx { transition: background-color 200ms ease-in-out; }
[data-shelves] .rowx:hover { background-color: color-mix(in srgb, var(--fg) 4%, transparent); }
@keyframes shelfIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
[data-shelves] .shelf-in { animation: shelfIn 300ms ease-in-out; }
[data-shelves] .note-in { animation: fadeIn 200ms ease-in-out; }
@media (prefers-reduced-motion: reduce) {
  [data-shelves] *, [data-shelves] *::before { animation: none !important; transition: none !important; }
}
      `}</style>

      <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h1 className="text-[24px] leading-tight" style={{ fontFamily: brand.fontHeading }}>
            My shelves
          </h1>
          <p className="mt-1 text-[14px]" style={{ color: muted }}>
            Signed in as {ACCOUNT_EMAIL}. Only you can see these shelves.
          </p>
        </div>
        <Button
          variant="ghost"
          className="fr"
          onClick={signOut}
          style={{ border: "1px solid " + hair, borderRadius: "6px", minHeight: 44 }}
        >
          Sign out
        </Button>
      </header>

      {sync === "stale" ? (
        <div
          className="note-in mb-6 flex flex-wrap items-center gap-3 px-4 py-3"
          style={panel}
          role="status"
        >
          <AlertCircle size={16} aria-hidden="true" />
          <p className="flex-1 text-[14px] leading-6">
            Showing the shelves saved at {LAST_SYNC}. The last check could not reach the server, so
            anything you changed on another device may be missing.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="fr"
            disabled={status === "loading"}
            onClick={() => setStatus("loading")}
            style={{ borderRadius: "6px", minHeight: 44 }}
          >
            {status === "loading" ? "Checking…" : "Check again"}
          </Button>
        </div>
      ) : null}

      <section aria-labelledby="new-shelf-heading" className="mb-10 p-6" style={panel}>
        <h2
          id="new-shelf-heading"
          className="text-[21px]"
          style={{ fontFamily: brand.fontHeading }}
        >
          Name a new shelf
        </h2>
        <p className="mt-1 text-[14px] leading-6" style={{ color: muted }}>
          Group books however suits you: by genre, by year, or by who lent them to you.
        </p>

        <form
          onSubmit={createShelf}
          noValidate
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
        >
          <div className="flex-1">
            <Label htmlFor="shelf-name" className="text-[13px]">
              Shelf name
            </Label>
            <p id="shelf-name-help" className="mt-1 text-[13px]" style={{ color: muted }}>
              Up to 100 characters, and different from your other shelves.
            </p>
            <Input
              id="shelf-name"
              name="name"
              ref={nameRef}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError("");
              }}
              aria-invalid={nameError ? "true" : undefined}
              aria-describedby={nameError ? "shelf-name-help shelf-name-error" : "shelf-name-help"}
              className="fr mt-2 w-full text-[16px]"
              style={{
                borderRadius: "6px",
                border: "1px solid " + (nameError ? tint(60) : hair),
                backgroundColor: brand.backgroundColor,
                minHeight: 44,
              }}
            />
            <div className="mt-2 flex items-start justify-between gap-4">
              <div className="min-h-[20px] flex-1">
                {nameError ? (
                  <p
                    id="shelf-name-error"
                    className="note-in flex items-start gap-2 text-[13px] leading-5"
                  >
                    <AlertCircle size={14} aria-hidden="true" className="mt-[2px] shrink-0" />
                    <span>{nameError}</span>
                  </p>
                ) : null}
              </div>
              <span
                className="text-[13px]"
                style={{
                  color: name.length > MAX_NAME ? brand.primaryColor : muted,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {name.length}/{MAX_NAME}
              </span>
            </div>
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="fr sm:mt-[52px]"
            style={{
              backgroundColor: brand.primaryColor,
              color: brand.backgroundColor,
              borderRadius: "6px",
              minHeight: 44,
              paddingLeft: 24,
              paddingRight: 24,
            }}
          >
            <Plus size={16} aria-hidden="true" />
            {submitting ? "Creating…" : "Create shelf"}
          </Button>
        </form>
      </section>

      <section aria-labelledby="shelves-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="shelves-heading"
              className="text-[21px]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Your shelves
            </h2>
            <p
              className="mt-1 text-[13px]"
              style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
            >
              {q
                ? filtered.length + " of " + shelves.length + " shelves match"
                : shelves.length +
                  (shelves.length === 1 ? " shelf, newest first" : " shelves, newest first")}
            </p>
          </div>
          {shelves.length > 2 ? (
            <div className="w-full sm:w-[260px]">
              <Label htmlFor="shelf-search" className="text-[13px]">
                Find a shelf
              </Label>
              <Input
                id="shelf-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="fr mt-1 w-full text-[16px]"
                style={{
                  borderRadius: "6px",
                  border: "1px solid " + hair,
                  backgroundColor: brand.backgroundColor,
                  minHeight: 44,
                }}
              />
            </div>
          ) : null}
        </div>

        {note ? (
          <div
            className="note-in mt-4 flex items-start gap-3 px-4 py-3"
            style={{ border: "1px solid " + hair, borderRadius: "6px" }}
            role="status"
            aria-live="polite"
          >
            <CheckCircle size={16} aria-hidden="true" className="mt-[2px]" />
            <p className="flex-1 text-[14px] leading-6">{note}</p>
            <button
              type="button"
              className="fr p-1"
              aria-label="Dismiss this message"
              onClick={() => setNote(null)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="mt-4" style={{ borderTop: "1px solid " + hair }}>
          {status === "loading" ? (
            <ul className="divide-y" style={{ borderColor: hair }}>
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-center gap-4 px-4 py-4">
                  <span
                    className="hidden h-7 w-[88px] animate-pulse sm:block"
                    style={{ backgroundColor: tint(8) }}
                  />
                  <span className="flex-1">
                    <span
                      className="block h-4 w-48 animate-pulse"
                      style={{ backgroundColor: tint(10) }}
                    />
                    <span
                      className="mt-2 block h-3 w-32 animate-pulse"
                      style={{ backgroundColor: tint(6) }}
                    />
                  </span>
                  <span className="h-3 w-16 animate-pulse" style={{ backgroundColor: tint(6) }} />
                </li>
              ))}
            </ul>
          ) : shelves.length === 0 ? (
            <div className="py-10">
              <Empty
                title="Nothing on the shelves yet"
                description="Your bookshelf starts with one shelf. Name it above, then add books to it one at a time."
                action={
                  <Button
                    className="fr"
                    onClick={() => nameRef.current && nameRef.current.focus()}
                    style={{
                      backgroundColor: brand.primaryColor,
                      color: brand.backgroundColor,
                      borderRadius: "6px",
                      minHeight: 44,
                    }}
                  >
                    Name your first shelf
                  </Button>
                }
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10">
              <Empty
                title={"No shelf called “" + query.trim() + "”"}
                description={
                  "Check the spelling, or clear the search to see all " +
                  shelves.length +
                  " shelves."
                }
                action={
                  <Button
                    variant="secondary"
                    className="fr"
                    onClick={() => setQuery("")}
                    style={{ borderRadius: "6px", minHeight: 44 }}
                  >
                    Clear search
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: hair }}>
              {filtered.map((shelf) => (
                <li
                  key={shelf.id}
                  className={shelf.id === addedId ? "shelf-in" : undefined}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && confirmId === shelf.id) setConfirmId(null);
                  }}
                >
                  <div className="rowx flex items-center gap-4 px-4 py-4">
                    <button
                      type="button"
                      className="fr flex flex-1 items-center gap-4 text-left"
                      onClick={() => navigate("shelf-detail")}
                      style={{ minHeight: 44 }}
                    >
                      <Spines count={shelf.books} />
                      <span className="min-w-0">
                        <span
                          className="block truncate text-[21px] leading-7"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          {shelf.name}
                        </span>
                        <span className="mt-[2px] block text-[13px]" style={{ color: muted }}>
                          Created {shelf.created}
                        </span>
                      </span>
                    </button>
                    <span
                      className="hidden text-[14px] sm:block"
                      style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                    >
                      {bookCount(shelf.books)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="fr"
                      onClick={() => setConfirmId(shelf.id)}
                      aria-label={"Delete the shelf " + shelf.name}
                      style={{ borderRadius: "6px", minHeight: 44 }}
                    >
                      <Trash size={14} aria-hidden="true" />
                      <span className="hidden sm:inline">Delete</span>
                    </Button>
                    <ChevronRight
                      size={16}
                      aria-hidden="true"
                      style={{ color: muted }}
                      className="hidden md:block"
                    />
                  </div>

                  {confirmId === shelf.id ? (
                    <div
                      role="alertdialog"
                      aria-label={"Confirm deleting " + shelf.name}
                      className="note-in mx-4 mb-4 flex flex-wrap items-center gap-3 px-4 py-3"
                      style={panel}
                    >
                      <p className="flex-1 text-[14px] leading-6">
                        Delete “{shelf.name}”
                        {shelf.books > 0
                          ? " and the " + shelf.books + " books on it? The books go with the shelf."
                          : "? It holds no books."}{" "}
                        This cannot be undone.
                      </p>
                      <span className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="fr"
                          ref={(el) => el && el.focus()}
                          onClick={() => setConfirmId(null)}
                          style={{ borderRadius: "6px", minHeight: 44 }}
                        >
                          Keep shelf
                        </Button>
                        <Button
                          size="sm"
                          className="fr"
                          onClick={() => deleteShelf(shelf)}
                          style={{
                            backgroundColor: brand.primaryColor,
                            color: brand.backgroundColor,
                            borderRadius: "6px",
                            minHeight: 44,
                          }}
                        >
                          Delete shelf
                        </Button>
                      </span>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <footer className="mt-10">
        <Separator />
        <p className="pt-4 text-[13px] leading-6" style={{ color: muted }}>
          book2 react express. Shelves and books belong to your account alone, and the app is free
          to use with no billing.
        </p>
      </footer>
    </div>
  );
}
