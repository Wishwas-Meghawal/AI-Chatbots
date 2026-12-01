import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <IconButton
      label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      icon={isDark ? <Sun strokeWidth={1.5} /> : <Moon strokeWidth={1.5} />}
      variant="ghost"
      size="md"
      onClick={toggleTheme}
      className={className}
    />
  );
}

export default ThemeToggle;
