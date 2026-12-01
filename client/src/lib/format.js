/**
 * Formats an ISO timestamp for sidebar grouping & message headers.
 * @param {string|Date} input
 * @returns {string}
 */
export function formatRelativeTime(input) {
  if (!input) return "";
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

/**
 * Returns day bucket label ("Today", "Yesterday", "Previous 7 Days", "Older")
 * @param {string|Date} input
 * @returns {string}
 */
export function getDayGroupLabel(input) {
  if (!input) return "Today";
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "Today";

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfTarget = new Date(date);
  startOfTarget.setHours(0, 0, 0, 0);

  const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Older";
}

/**
 * Extracts up to 2 uppercase initials from a name string.
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
