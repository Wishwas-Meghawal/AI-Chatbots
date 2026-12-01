import { useEffect, useMemo, useRef, useState } from "react";
import { MessageSquare, PanelLeftClose, PanelLeftOpen, Plus, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { getDayGroupLabel } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ConversationItem } from "@/components/chat/ConversationItem";

/**
 * Conversation history sidebar with bot switcher, "/" search shortcut, day grouping, and icon-rail collapse.
 */
export function Sidebar({
  conversations = [],
  activeId = null,
  bots = [],
  activeBotSlug = "",
  onBotChange,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  isLoading = false,
  collapsed = false,
  onToggleCollapse,
  className,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const searchInputRef = useRef(null);

  // Pressing "/" outside text inputs focuses conversation search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const botOptions = useMemo(
    () => bots.map((b) => ({ value: b.slug, label: b.name })),
    [bots]
  );

  const groupedConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? conversations.filter((c) => (c.title || "New conversation").toLowerCase().includes(q))
      : conversations;

    const groups = new Map();
    for (const conv of filtered) {
      const group = getDayGroupLabel(conv.lastMessageAt || conv.createdAt);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(conv);
    }
    return Array.from(groups.entries());
  }, [conversations, searchQuery]);

  if (collapsed) {
    return (
      <aside
        aria-label="Conversations"
        className={cn(
          "flex w-16 shrink-0 flex-col items-center gap-3 border-r border-border bg-surface py-3",
          className
        )}
      >
        <IconButton
          label="Expand sidebar"
          icon={<PanelLeftOpen strokeWidth={1.5} />}
          onClick={onToggleCollapse}
        />
        <IconButton
          label="New chat"
          icon={<Plus strokeWidth={1.75} />}
          variant="primary"
          onClick={onNewChat}
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Conversations"
      className={cn(
        "flex h-full w-72 shrink-0 flex-col border-r border-border bg-surface",
        className
      )}
    >
      <div className="space-y-3 border-b border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="primary"
            size="sm"
            fullWidth
            leftIcon={<Plus strokeWidth={1.75} />}
            onClick={onNewChat}
          >
            New chat
          </Button>
          {typeof onToggleCollapse === "function" && (
            <IconButton
              label="Collapse sidebar"
              icon={<PanelLeftClose strokeWidth={1.5} />}
              size="sm"
              className="hidden md:inline-flex"
              onClick={onToggleCollapse}
            />
          )}
        </div>

        {botOptions.length > 0 && typeof onBotChange === "function" && (
          <Select
            options={botOptions}
            value={activeBotSlug}
            onChange={onBotChange}
            placeholder="Switch bot..."
          />
        )}

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-fg-subtle" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats ( / )"
            aria-label="Search conversations"
            className="h-8 w-full rounded-md border border-border bg-surface-2 pl-8 pr-2.5 text-xs text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {isLoading ? (
          <div className="space-y-2 p-1">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : groupedConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center text-xs text-fg-muted">
            <MessageSquare className="mb-2 size-5 text-fg-subtle" strokeWidth={1.5} aria-hidden="true" />
            <p>{searchQuery ? "No matching chats." : "No conversations yet."}</p>
          </div>
        ) : (
          groupedConversations.map(([label, items]) => (
            <section key={label} aria-label={label} className="space-y-1">
              <h3 className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
                {label}
              </h3>
              {items.map((conv) => (
                <ConversationItem
                  key={conv._id}
                  conversation={conv}
                  active={conv._id === activeId}
                  onSelect={onSelect}
                  onRename={onRename}
                  onDelete={(target) => setDeleteTarget(target)}
                />
              ))}
            </section>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete conversation?"
        description={`"${deleteTarget?.title || "New conversation"}" and all of its messages will be permanently deleted.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            onDelete?.(deleteTarget._id);
          }
          setDeleteTarget(null);
        }}
      />
    </aside>
  );
}

export default Sidebar;
