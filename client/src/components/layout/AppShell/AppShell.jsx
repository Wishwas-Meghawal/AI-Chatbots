import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";

const ROUTE_TITLES = [
  { match: /^\/$/, title: "Multi-Bot AI — Domain-Scoped Assistants" },
  { match: /^\/login/, title: "Sign In — Multi-Bot AI" },
  { match: /^\/signup|^\/register/, title: "Create Account — Multi-Bot AI" },
  { match: /^\/chat/, title: "Chat — Multi-Bot AI" },
  { match: /^\/bots\//, title: "Bot Profile — Multi-Bot AI" },
  { match: /^\/settings/, title: "Settings — Multi-Bot AI" },
  { match: /^\/admin/, title: "Admin Analytics — Multi-Bot AI" },
];

export function AppShell() {
  const location = useLocation();
  const mainRef = useRef(null);
  const isChatRoute = location.pathname.startsWith("/chat");

  useEffect(() => {
    const found = ROUTE_TITLES.find((r) => r.match.test(location.pathname));
    document.title = found ? found.title : "Page Not Found — Multi-Bot AI";
    // Move keyboard/screen-reader focus to main landmark on route transitions
    const heading = mainRef.current?.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabIndex", "-1");
      heading.focus({ preventScroll: true });
    } else {
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-tooltip focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-fg"
      >
        Skip to main content
      </a>

      {!isChatRoute && <Navbar />}

      <main ref={mainRef} id="main" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      {!isChatRoute && (
        <footer className="border-t border-border py-6 text-center text-xs text-fg-muted">
          <p>
            Multi-Bot AI Platform &bull; Domain-guarded conversational assistants
          </p>
        </footer>
      )}
    </div>
  );
}

export default AppShell;
