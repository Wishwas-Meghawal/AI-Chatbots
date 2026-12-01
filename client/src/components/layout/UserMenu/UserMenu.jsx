import { useNavigate } from "react-router-dom";
import { LogOut, Moon, Settings, ShieldCheck, Sun } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/Menu";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export function UserMenu({ user }) {
  const { logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <Menu>
      <MenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${user?.name || "user"}`}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1 text-left transition-colors duration-150 hover:border-border-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.98]"
        >
          <Avatar src={user?.avatar} name={user?.name || "User"} size="xs" status="online" />
          <span className="hidden max-w-[110px] truncate text-sm font-medium text-fg sm:inline">
            {user?.name}
          </span>
        </button>
      </MenuTrigger>

      <MenuContent align="end">
        <MenuLabel>
          <div className="font-medium text-fg">{user?.name}</div>
          <div className="truncate text-xs text-fg-muted">{user?.email}</div>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem
          icon={<Settings strokeWidth={1.5} />}
          onSelect={() => navigate("/settings")}
        >
          Settings
        </MenuItem>
        {user?.role === "admin" && (
          <MenuItem
            icon={<ShieldCheck strokeWidth={1.5} />}
            onSelect={() => navigate("/admin/analytics")}
          >
            Admin Analytics
          </MenuItem>
        )}
        <MenuItem
          icon={isDark ? <Sun strokeWidth={1.5} /> : <Moon strokeWidth={1.5} />}
          onSelect={toggleTheme}
        >
          {isDark ? "Light theme" : "Dark theme"}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          danger
          icon={<LogOut strokeWidth={1.5} />}
          onSelect={handleLogout}
        >
          Log out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export default UserMenu;
