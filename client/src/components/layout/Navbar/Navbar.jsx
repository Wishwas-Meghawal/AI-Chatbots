import { Link, NavLink } from "react-router-dom";
import { Menu, Terminal } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { UserMenu } from "@/components/layout/UserMenu";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/cn";

const baseLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/chat", label: "Chat" },
  { to: "/settings", label: "Settings" },
];

export function Navbar({ onMenuClick, showMenuButton = false }) {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated";
  const isAdmin = user?.role === "admin";

  const navLinks = isAdmin
    ? [...baseLinks, { to: "/admin/analytics", label: "Analytics" }]
    : baseLinks;

  return (
    <header className="sticky top-0 z-sticky border-b border-border bg-bg/90 backdrop-blur-sm">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        {showMenuButton && (
          <IconButton
            label="Open navigation menu"
            icon={<Menu strokeWidth={1.5} />}
            className="md:hidden"
            onClick={onMenuClick}
          />
        )}

        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-md font-display text-lg font-semibold tracking-tight text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <span className="flex size-8 items-center justify-center rounded-md border border-border-strong bg-surface-2 text-accent">
            <Terminal className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span>Multi-Bot</span>
        </Link>

        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {navLinks.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    isActive
                      ? "bg-surface-2 text-fg"
                      : "text-fg-muted hover:bg-surface-2/60 hover:text-fg"
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <UserMenu user={user} />
          ) : (
            <Button asChild size="sm">
              <Link to="/login">Log in</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
