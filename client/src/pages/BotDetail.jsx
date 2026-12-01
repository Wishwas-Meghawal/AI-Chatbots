import { Link, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { useBots } from "@/hooks/useConversations";
import { BOT_TONE_CLASSES, getBotMeta, getBotSuggestedQuestions, normalizeBotSlug } from "@/lib/constants";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { BotIcon } from "@/components/chat/BotIcon";

export default function BotDetail() {
  const { botId } = useParams();
  const { data: bots = [], isLoading } = useBots();

  const normalized = normalizeBotSlug(botId);
  const bot = bots.find((b) => normalizeBotSlug(b.slug) === normalized || b.slug === botId);
  const meta = getBotMeta(bot?.slug || botId);
  const tone = BOT_TONE_CLASSES[meta.accent] || BOT_TONE_CLASSES.coding;
  const suggestions = getBotSuggestedQuestions(bot?.slug || botId);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  if (!bot && normalized === "default") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4 py-12">
        <EmptyState
          title="Specialist not found"
          description="The requested bot profile does not exist or is currently disabled."
          action={
            <Button asChild size="sm">
              <Link to="/">Browse specialists</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const displayName = bot?.name || normalized.replace(/-/g, " ").toUpperCase();
  const displayDesc = bot?.description || meta.tagline;
  const allowedTopics = bot?.allowedTopics?.length ? bot.allowedTopics : [meta.accent];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: displayName },
        ]}
        title={displayName}
        description={displayDesc}
        actions={
          <Button asChild rightIcon={<ArrowRight strokeWidth={1.5} />}>
            <Link to={`/chat/${bot?.slug || botId}`}>Start chat</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Allowed Scope */}
        <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Avatar size="md" tone={meta.accent} icon={<BotIcon slug={bot?.slug || botId} />} name={displayName} />
            <div>
              <h2 className="font-display text-lg font-semibold text-fg">In-Scope Topics</h2>
              <p className="text-xs text-fg-muted">Questions inside these areas are answered in depth.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {allowedTopics.map((topic) => (
              <Chip key={topic} variant="bot" tone={meta.accent} icon={<CheckCircle2 strokeWidth={1.5} />}>
                {topic}
              </Chip>
            ))}
          </div>
        </section>

        {/* Disallowed Scope */}
        <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-warning">
            <ShieldAlert className="size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-fg">What you cannot ask here</h2>
          </div>
          <p className="text-xs text-fg-muted leading-relaxed">
            Our topic guard rejects unrelated queries before inference to prevent hallucinations and domain drift.
          </p>
          <ul className="space-y-2 text-sm text-fg-muted list-disc pl-5">
            {meta.cannotAsk.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {bot?.refusalMessage && (
            <div className={cn("rounded-md border p-3 text-xs text-fg-muted", tone.border, tone.bgSoft)}>
              <strong className="text-fg">Refusal notice:</strong> {bot.refusalMessage}
            </div>
          )}
        </section>
      </div>

      {/* Starter prompts */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-fg">Starter Prompts</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {suggestions.map((q) => (
            <Link
              key={q}
              to={`/chat/${bot?.slug || botId}`}
              className="rounded-md border border-border bg-surface-2 px-4 py-3 text-sm text-fg transition-colors hover:border-border-strong hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {q}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
