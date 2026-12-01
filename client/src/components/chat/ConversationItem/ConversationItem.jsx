import { memo, useEffect, useRef, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatRelativeTime } from "@/lib/format";
import { getBotMeta, BOT_TONE_CLASSES } from "@/lib/constants";
import { IconButton } from "@/components/ui/IconButton";

export const ConversationItem = memo(function ConversationItem({
  conversation,
  active = false,
  onSelect,
  onRename,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conversation.title || "New conversation");
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
    }
  }, [editing]);

  const slug = conversation.bot?.slug || conversation.botType || "";
  const meta = getBotMeta(slug);
  const tone = BOT_TONE_CLASSES[meta.accent] || BOT_TONE_CLASSES.coding;
  const title = conversation.title?.trim() || "New conversation";
  const time = formatRelativeTime(conversation.lastMessageAt || conversation.createdAt);

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== title) {
      onRename?.(conversation._id, trimmed);
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1 rounded-md border border-accent bg-surface-2 p-1.5">
        <input
          ref={inputRef}
          type="text"
          aria-label="Rename conversation"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") setEditing(false);
          }}
          className="min-w-0 flex-1 bg-transparent px-1.5 text-xs text-fg focus:outline-none"
        />
        <IconButton
          label="Save title"
          icon={<Check strokeWidth={1.75} />}
          size="sm"
          tooltip={false}
          onClick={commitRename}
        />
        <IconButton
          label="Cancel rename"
          icon={<X strokeWidth={1.75} />}
          size="sm"
          tooltip={false}
          onClick={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex items-center gap-2 rounded-md border px-2.5 py-2 transition-colors duration-150",
        active
          ? "border-border-strong bg-surface-2 text-fg"
          : "border-transparent text-fg-muted hover:bg-surface-2/60 hover:text-fg"
      )}
    >
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", tone.bar)} />

      <button
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={() => onSelect?.(conversation._id)}
        className="min-w-0 flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
      >
        <p className="truncate text-sm font-medium text-fg">{title}</p>
        <p className="truncate text-xs text-fg-subtle">{time}</p>
      </button>

      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
        {typeof onRename === "function" && (
          <IconButton
            label={`Rename ${title}`}
            icon={<Pencil strokeWidth={1.5} />}
            size="sm"
            tooltip={false}
            onClick={(e) => {
              e.stopPropagation();
              setDraft(title);
              setEditing(true);
            }}
          />
        )}
        {typeof onDelete === "function" && (
          <IconButton
            label={`Delete ${title}`}
            icon={<Trash2 strokeWidth={1.5} />}
            variant="danger"
            size="sm"
            tooltip={false}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(conversation);
            }}
          />
        )}
      </div>
    </div>
  );
});

export default ConversationItem;
