// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataForm } from "@/blocks";
import { api } from "@/api/client";

const { Button, Input, Label, Badge, Tabs, Empty } = UI;

const { Plus, Check, Trash, ArrowLeft, AlertCircle } = Icons;

const MAX_BOOKS_PER_SHELF = 10;
const DEFAULT_LIMIT = 50;
const SHELF = { id: "shf_4c81", name: "Fiction", created_at: "4 March 2026" };

const START_BOOKS = [
  {
    id: "bk_91",
    title: "Orbital",
    author: "Samantha Harvey",
    is_read: false,
    added: "16 Dec 2026",
  },
  {
    id: "bk_88",
    title: "The Bee Sting",
    author: "Paul Murray",
    is_read: true,
    added: "14 Dec 2026",
  },
  { id: "bk_84", title: "Piranesi", author: "Susanna Clarke", is_read: true, added: "9 Dec 2026" },
  { id: "bk_79", title: "Trust", author: "Hernan Diaz", is_read: false, added: "5 Dec 2026" },
  {
    id: "bk_72",
    title: "Small Things Like These",
    author: "Claire Keegan",
    is_read: true,
    added: "1 Dec 2026",
  },
  {
    id: "bk_66",
    title: "The Overstory",
    author: "Richard Powers",
    is_read: false,
    added: "24 Nov 2026",
  },
  {
    id: "bk_61",
    title: "Lincoln in the Bardo",
    author: "George Saunders",
    is_read: true,
    added: "18 Nov 2026",
  },
  {
    id: "bk_58",
    title: "A Ghost in the Throat",
    author: "Doireann Ni Ghriofa",
    is_read: false,
    added: "11 Nov 2026",
  },
];

const SPINE_HEIGHTS = [34, 26, 30, 22, 36, 28, 32, 24, 30, 26];

export default function Screen() {
  const navigate = useNavigate();
  const FG = brand.primaryColor;
  const MUTED = brand.neutralColor;
  const BG = brand.backgroundColor;
  const LINE = "rgba(0, 0, 0, 0.12)";
  const WASH = "rgba(0, 0, 0, 0.04)";
  const R = brand.radius;
  const ring = { "--tw-ring-color": FG };
  const focus = "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  const [books, setBooks] = React.useState(START_BOOKS);
  const [tab, setTab] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("loading");
  const [confirmId, setConfirmId] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [synced, setSynced] = React.useState("today at 09:42");
  const [attempts, setAttempts] = React.useState(0);
  const [newId, setNewId] = React.useState(null);
  const [addError, setAddError] = React.useState("");
  const [serverFull, setServerFull] = React.useState(false);
  const timer = React.useRef(null);
  const formRef = React.useRef(null);

  React.useEffect(() => {
    const t = setTimeout(() => setStatus("ready"), 650);
    return () => {
      clearTimeout(t);
      clearTimeout(timer.current);
    };
  }, []);

  const refresh = () => {
    const n = attempts + 1;
    setAttempts(n);
    setStatus("loading");
    setMessage("");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (n % 2 === 1) setStatus("error");
      else {
        setStatus("ready");
        setSynced("just now");
        setMessage("Shelf updated.");
      }
    }, 650);
  };

  const full = books.length >= MAX_BOOKS_PER_SHELF || serverFull;
  const readCount = books.filter((b) => b.is_read).length;

  // AC-024, AC-025, AC-026: the book is only added once POST /shelves/:shelfId/books
  // confirms it. A missing title or author never reaches the server (DataForm's own
  // validation stops it and names both fields as required); a full shelf (409) and any
  // other failure are reported instead of being added locally.
  const addBook = async (values) => {
    const title = String(values.title || "").trim();
    const author = String(values.author || "").trim();
    setAddError("");
    if (!title || !author) {
      setAddError("Title and author are both required.");
      return;
    }
    const { data, error, response } = await api.POST(`/shelves/${SHELF.id}/books` as never, {
      body: { title, author },
    });
    if (error) {
      if (response && response.status === 409) {
        setServerFull(true);
        setAddError("This shelf is full. Delete a book to make room, or start another shelf.");
      } else {
        setAddError(error.message || "Title and author are both required.");
      }
      return;
    }
    setBooks([
      {
        id: data.id,
        title: data.title,
        author: data.author,
        is_read: data.read,
        added: "Just now",
      },
      ...books,
    ]);
    setNewId(data.id);
    setTab("all");
    setQuery("");
    setMessage("Added " + data.title + " to " + SHELF.name + ".");
  };

  const toggle = (b) => {
    setBooks(books.map((x) => (x.id === b.id ? { ...x, is_read: !x.is_read } : x)));
    setMessage(b.title + " is now marked " + (b.is_read ? "not read" : "read") + ".");
  };

  const remove = (b) => {
    setBooks(books.filter((x) => x.id !== b.id));
    setConfirmId(null);
    setMessage("Deleted " + b.title + " from " + SHELF.name + ".");
  };

  const q = query.trim().toLowerCase();
  const visible = books.filter((b) => {
    const byTab = tab === "all" || (tab === "read") === b.is_read;
    const byText = !q || (b.title + " " + b.author).toLowerCase().includes(q);
    return byTab && byText;
  });

  const tabs = [
    { key: "all", label: "All " + books.length },
    { key: "read", label: "Read " + readCount },
    { key: "unread", label: "Not read " + (books.length - readCount) },
  ];

  const focusForm = () => {
    const el = formRef.current && formRef.current.querySelector("input, textarea");
    if (el) el.focus();
  };

  return (
    <div
      className="min-h-full"
      style={{ backgroundColor: BG, color: FG, fontFamily: brand.fontBody }}
    >
      <style>{`
        @keyframes b2RowIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        @keyframes b2Fade { from { opacity: 0; } to { opacity: 1; } }
        .b2-row-in { animation: b2RowIn 300ms ease-in-out; }
        .b2-fade { animation: b2Fade 220ms ease-in-out; }
        @media (prefers-reduced-motion: reduce) {
          .b2-row-in, .b2-fade, .animate-pulse { animation: none !important; }
          .b2-anim { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto w-full px-6 py-10" style={{ maxWidth: 1024 }}>
        <Button
          variant="ghost"
          onClick={() => navigate("shelves")}
          className={"min-h-[44px] -ml-2 inline-flex items-center gap-2 " + focus}
          style={{ ...ring, fontSize: 14, color: MUTED }}
        >
          <ArrowLeft size={14} aria-hidden="true" /> All shelves
        </Button>

        <header className="mt-4">
          <h1 style={{ fontFamily: brand.fontHeading, fontSize: 24, lineHeight: 1.2 }}>
            {SHELF.name}
          </h1>
          <p className="mt-1" style={{ fontSize: 14, color: MUTED }}>
            Your shelf, created {SHELF.created_at}. Newest books first.
          </p>

          <div
            className="mt-6 flex flex-col gap-4 border p-6 sm:flex-row sm:items-end sm:justify-between"
            style={{ borderColor: LINE, borderRadius: R }}
          >
            <div>
              <div aria-hidden="true" className="flex items-end gap-1" style={{ height: 36 }}>
                {SPINE_HEIGHTS.map((h, i) => {
                  const used = i < Math.min(books.length, MAX_BOOKS_PER_SHELF);
                  return (
                    <span
                      key={i}
                      className="b2-anim transition-all duration-200 ease-in-out"
                      style={{
                        width: 8,
                        height: used ? h : 12,
                        borderRadius: 2,
                        backgroundColor: used ? FG : "transparent",
                        border: used ? "none" : "1px solid " + LINE,
                      }}
                    />
                  );
                })}
              </div>
              <p className="mt-3" style={{ fontSize: 14, fontVariantNumeric: "tabular-nums" }}>
                {books.length} of {MAX_BOOKS_PER_SHELF} slots used.{" "}
                <span style={{ color: MUTED }}>
                  {readCount} read, {books.length - readCount} not read.
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p style={{ fontSize: 13, color: MUTED }}>Loaded {synced}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={refresh}
                disabled={status === "loading"}
                className={"min-h-[44px] " + focus}
                style={{ ...ring, borderRadius: R }}
              >
                {status === "loading" ? "Refreshing" : "Refresh"}
              </Button>
            </div>
          </div>
        </header>

        <section className="mt-10" aria-labelledby="add-book-heading" ref={formRef}>
          <h2 id="add-book-heading" style={{ fontFamily: brand.fontHeading, fontSize: 21 }}>
            Add a book
          </h2>
          {full ? (
            <div
              role="status"
              className="b2-fade mt-4 flex items-start gap-3 border p-6"
              style={{ borderColor: FG, borderRadius: R, backgroundColor: WASH }}
            >
              <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <div>
                <p style={{ fontSize: 16 }}>This shelf is full.</p>
                <p className="mt-1" style={{ fontSize: 14, color: MUTED }}>
                  {SHELF.name} holds {MAX_BOOKS_PER_SHELF} of {MAX_BOOKS_PER_SHELF} books, the limit
                  this server sets with MAX_BOOKS_PER_SHELF. Delete a book below to make room, or
                  start another shelf.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate("shelves")}
                  className={"mt-4 min-h-[44px] " + focus}
                  style={{ ...ring, borderRadius: R }}
                >
                  Go to my shelves
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 border p-6" style={{ borderColor: LINE, borderRadius: R }}>
              {addError ? (
                <p role="alert" className="mb-4" style={{ fontSize: 14, color: FG }}>
                  {addError}
                </p>
              ) : null}
              <DataForm
                fields={[
                  {
                    key: "title",
                    label: "Title",
                    required: true,
                    placeholder: "The Rings of Saturn",
                  },
                  { key: "author", label: "Author", required: true, placeholder: "W. G. Sebald" },
                ]}
                submitLabel="Add to shelf"
                onSubmit={addBook}
              />
              <p className="mt-4" style={{ fontSize: 13, color: MUTED }}>
                Title and author are both required. This server allows {MAX_BOOKS_PER_SHELF} books
                per shelf (MAX_BOOKS_PER_SHELF); the default is {DEFAULT_LIMIT}.
              </p>
            </div>
          )}
        </section>

        <section className="mt-10" aria-labelledby="books-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="books-heading" style={{ fontFamily: brand.fontHeading, fontSize: 21 }}>
              Books on this shelf
            </h2>
            <div className="w-full sm:w-64">
              <Label htmlFor="find-book" style={{ fontSize: 13, color: MUTED }}>
                Find a book
              </Label>
              <Input
                id="find-book"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title or author"
                className={"mt-1 w-full " + focus}
                style={{ ...ring, borderRadius: R, fontSize: 14 }}
              />
            </div>
          </div>

          <div className="mt-4">
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="b2-fade mt-4 min-h-[20px]"
            style={{ fontSize: 13, color: MUTED }}
          >
            {message}
          </p>

          <div className="mt-2 border" style={{ borderColor: LINE, borderRadius: R }}>
            {status === "loading" ? (
              <ul className="divide-y px-6" style={{ borderColor: LINE }}>
                {[0, 1, 2, 3].map((i) => (
                  <li key={i} className="flex animate-pulse items-start gap-4 py-4">
                    <span
                      style={{ width: 8, height: 40, borderRadius: 2, backgroundColor: WASH }}
                    />
                    <div className="flex-1 space-y-2">
                      <div
                        className="h-4 w-48"
                        style={{ backgroundColor: WASH, borderRadius: 4 }}
                      />
                      <div
                        className="h-3 w-32"
                        style={{ backgroundColor: WASH, borderRadius: 4 }}
                      />
                    </div>
                  </li>
                ))}
                <li className="py-4" style={{ fontSize: 13, color: MUTED }}>
                  Reading this shelf from your library.
                </li>
              </ul>
            ) : null}

            {status === "error" ? (
              <div className="b2-fade flex items-start gap-3 p-6">
                <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                <div>
                  <p style={{ fontSize: 16 }}>The shelf did not answer.</p>
                  <p className="mt-1" style={{ fontSize: 14, color: MUTED }}>
                    The request for {SHELF.name} timed out, so nothing was changed. The{" "}
                    {books.length} books you see elsewhere are the copy loaded {synced}.
                  </p>
                  <Button
                    onClick={refresh}
                    className={"mt-4 min-h-[44px] " + focus}
                    style={{ ...ring, backgroundColor: FG, color: BG, borderRadius: R }}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            ) : null}

            {status === "ready" && books.length === 0 ? (
              <div className="p-6">
                <Empty
                  title={SHELF.name + " has no books yet"}
                  description="Add the first one with its title and author. Every book starts as not read, and you can change that any time."
                  action={
                    <Button
                      onClick={focusForm}
                      className={"min-h-[44px] " + focus}
                      style={{ ...ring, backgroundColor: FG, color: BG, borderRadius: R }}
                    >
                      <Plus size={14} aria-hidden="true" /> Add the first book
                    </Button>
                  }
                />
              </div>
            ) : null}

            {status === "ready" && books.length > 0 && visible.length === 0 ? (
              <div className="p-6">
                <Empty
                  title="Nothing on this shelf matches"
                  description={
                    q
                      ? 'No book here has "' +
                        query.trim() +
                        '" in its title or author. Try a shorter word, or show all books.'
                      : "You have no books with that read status on this shelf yet."
                  }
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery("");
                        setTab("all");
                      }}
                      className={"min-h-[44px] " + focus}
                      style={{ ...ring, borderRadius: R }}
                    >
                      Show all {books.length} books
                    </Button>
                  }
                />
              </div>
            ) : null}

            {status === "ready" && visible.length > 0 ? (
              <ul className="divide-y px-6" style={{ borderColor: LINE }}>
                {visible.map((b) => (
                  <li
                    key={b.id}
                    className={b.id === newId ? "b2-row-in py-4" : "py-4"}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setConfirmId(null);
                    }}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <span
                          aria-hidden="true"
                          className="b2-anim mt-1 shrink-0 transition-all duration-200 ease-in-out"
                          style={{
                            width: 8,
                            height: 40,
                            borderRadius: 2,
                            backgroundColor: b.is_read ? FG : "transparent",
                            border: b.is_read ? "none" : "1px solid " + LINE,
                          }}
                        />
                        <div className="min-w-0">
                          <h3 className="font-medium" style={{ fontSize: 16 }}>
                            {b.title}
                          </h3>
                          <p style={{ fontSize: 14, color: MUTED }}>{b.author}</p>
                          <p
                            className="mt-1"
                            style={{
                              fontSize: 13,
                              color: MUTED,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            Added {b.added}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pl-12 sm:pl-0">
                        {b.is_read ? (
                          <Badge
                            className="rounded-full"
                            style={{ backgroundColor: FG, color: BG, fontSize: 13 }}
                          >
                            <Check size={12} aria-hidden="true" /> Read
                          </Badge>
                        ) : (
                          <Badge
                            className="rounded-full"
                            style={{
                              backgroundColor: "transparent",
                              color: MUTED,
                              border: "1px solid " + LINE,
                              fontSize: 13,
                            }}
                          >
                            Not read
                          </Badge>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => toggle(b)}
                          className={"min-h-[44px] " + focus}
                          style={{ ...ring, borderRadius: R }}
                        >
                          {b.is_read ? "Mark as not read" : "Mark as read"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={"Delete " + b.title}
                          onClick={() => setConfirmId(b.id)}
                          className={"min-h-[44px] min-w-[44px] " + focus}
                          style={{ ...ring, borderRadius: R, color: MUTED }}
                        >
                          <Trash size={16} aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    {confirmId === b.id ? (
                      <div
                        role="alertdialog"
                        aria-label={"Confirm deleting " + b.title}
                        className="b2-fade mt-3 flex flex-wrap items-center justify-between gap-3 p-3 sm:ml-12"
                        style={{ backgroundColor: WASH, borderRadius: R }}
                      >
                        <p style={{ fontSize: 14 }}>
                          Delete {b.title} from {SHELF.name}? The book is gone for good.
                        </p>
                        <span className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            autoFocus
                            onClick={() => setConfirmId(null)}
                            className={"min-h-[44px] " + focus}
                            style={{ ...ring, borderRadius: R }}
                          >
                            Keep book
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => remove(b)}
                            className={"min-h-[44px] " + focus}
                            style={{ ...ring, backgroundColor: FG, color: BG, borderRadius: R }}
                          >
                            Delete book
                          </Button>
                        </span>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>

        <footer className="mt-10 border-t pt-6" style={{ borderColor: LINE }}>
          <p style={{ fontSize: 13, color: MUTED }}>
            book2 react express. Only you can open {SHELF.name}. A shelf or book that belongs to
            someone else comes back as not found.
          </p>
        </footer>
      </div>
    </div>
  );
}
