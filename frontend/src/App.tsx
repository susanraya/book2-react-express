import React from "react";
import { Location, NavLink, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import SignUp from "@/screens/SignUp";
import Shelves from "@/screens/Shelves";
import ShelfDetail from "@/screens/ShelfDetail";
import { checkSession, isPublicRoute, type SessionStatus } from "@/lib/auth";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"book2 react express"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/shelves" className={navLinkClass}>
            {"My Shelves"}
          </NavLink>
          <NavLink to="/shelf-detail" className={navLinkClass}>
            {"Shelf"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

// AC-008, AC-009: a signed-out visitor is restricted to Sign In and Sign Up. Any other
// route is only reachable once the session held by /auth/me is confirmed; until then (or
// if it fails) nothing behind the guard renders, so no shelf or book data is shown.
function RequireSession({ children }: { children: React.ReactElement }) {
  const location: Location = useLocation();
  const [status, setStatus] = React.useState<SessionStatus>("checking");

  React.useEffect(() => {
    let cancelled = false;
    setStatus("checking");
    checkSession().then((signedIn) => {
      if (!cancelled) setStatus(signedIn ? "signed-in" : "signed-out");
    });
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  if (status === "checking") return null;
  if (status === "signed-out") return <Navigate to="/sign-in" replace />;
  return children;
}

export default function App() {
  const location = useLocation();

  if (!isPublicRoute(location.pathname)) {
    return (
      <RequireSession>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/shelves" element={<Shelves />} />
            <Route path="/shelf-detail" element={<ShelfDetail />} />
          </Route>
          <Route path="*" element={<Navigate to="/sign-in" replace />} />
        </Routes>
      </RequireSession>
    );
  }

  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />
    </Routes>
  );
}
