import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { BOT_TONE_CLASSES, getBotMeta } from "@/lib/constants";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { Skeleton } from "@/components/ui/Skeleton";
import { BotIcon } from "@/components/chat/BotIcon";

/**
 * Distinct domain-specialist card with stretched-link click target and zero nested interactive controls.
 * @param {{ bot: { _id?: string, id?: string, slug: string, name: string, description?: string, category?: string, allowedTopics?: string[] }, onSelect?: (bot: any) => void, selected?: boolean, loading?: boolean, className?: string }} props
 */
export function BotCard({ bot, onSelect, selected = false, loading = false, className }) {
  if (loading || !bot) {
    return (
      <div className={cn("flex flex-col justify-between rounded-lg border border-border bg-surface p-6", className)}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="size-10 rounded-lg" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-12 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
        <Skeleton className="mt-6 h-10 w-full rounded-lg" />
      </div>
    );
  }

  const meta = getBotMeta(bot.slug);
  const tone = BOT_TONE_CLASSES[meta.accent] || BOT_TONE_CLASSES.coding;
  const topics = (bot.allowedTopics?.length ? bot.allowedTopics : [bot.category || "Specialist"]).slice(0, 3);

  const WrapperTag = typeof onSelect === "function" ? "button" : Link;
  const actionProps =
    typeof onSelect === "function"
      ? { type: "button", onClick: () => onSelect(bot) }
      : { to: `/chat/${bot.slug}` };

  return (
    <article
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-lg border bg-surface p-6",
        "transition-[transform,border-color,background-color] duration-200 ease-out motion-reduce:transition-none",
        "hover:-translate-y-0.5 hover:bg-surface-2/70 motion-reduce:hover:translate-y-0",
        selected ? `${tone.border} ring-1 ${tone.ring}` : "border-border hover:border-border-strong",
        className
      )}
    >
      {/* Top bot-specific accent hairline */}
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", tone.bar)} />

      <div>
        <div className="flex items-start justify-between gap-3">
          <Avatar
            size="md"
            tone={meta.accent}
            icon={<BotIcon slug={bot.slug} />}
            name={bot.name}
          />
          <Chip variant="bot" tone={meta.accent}>
            {bot.category || meta.accent}
          </Chip>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-fg">
          <WrapperTag
            {...actionProps}
            className="text-left focus:outline-none after:absolute after:inset-0 focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-accent focus-visible:after:ring-inset"
          >
            {bot.name}
          </WrapperTag>
        </h3>

        <p className="mt-2 text-sm text-fg-muted leading-relaxed">
          {bot.description || meta.tagline}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Allowed topics">
          {topics.map((topic) => (
            <Chip key={topic} variant="neutral">
              {topic}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-fg">
        <span>Start chat</span>
        <span
          aria-hidden="true"
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-surface-2 text-fg-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:border-border-strong group-hover:text-accent motion-reduce:group-hover:translate-x-0"
        >
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </span>
      </div>
    </article>
  );
}

export default BotCard;
