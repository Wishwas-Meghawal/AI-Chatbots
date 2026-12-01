import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowRight, CheckCircle2, Layers, Lock, ShieldCheck } from "lucide-react";
import { useBots } from "@/hooks/useConversations";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/layout/EmptyState";
import { BotCard } from "@/components/chat/BotCard";
import { CardGrid } from "@/components/chat/CardGrid";

const steps = [
  {
    step: "01",
    title: "Pick a domain specialist",
    desc: "Choose Gym, Coding, Health, or Creative. Each assistant carries a distinct system prompt and topic perimeter.",
    icon: Layers,
  },
  {
    step: "02",
    title: "Pre-flight topic guardrail",
    desc: "Incoming prompts are checked against the bot's allowed topics and emergency rules before generation starts.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Streamed & scoped replies",
    desc: "On-topic questions stream token-by-token over Socket.io; off-topic requests are cleanly refused with a redirect.",
    icon: Lock,
  },
];

export default function Home() {
  const { data: bots = [], isLoading, error, refetch } = useBots();
  const prefersReduced = useReducedMotion();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-24 space-y-20">
      {/* Asymmetric Display Hero */}
      <section aria-labelledby="hero-heading" className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <Chip variant="accent">Domain-Guarded Multi-Bot System</Chip>

          <h1
            id="hero-heading"
            className="font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl lg:text-6xl"
          >
            Focused AI specialists that{" "}
            <span className="text-accent">stay in scope.</span>
          </h1>

          <p className="max-w-2xl text-base text-fg-muted sm:text-lg leading-relaxed">
            General assistants drift. Pick a dedicated specialist for strength training, production code, preventative health, or narrative craft—backed by strict topic classification and live WebSocket streaming.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg" rightIcon={<ArrowRight strokeWidth={1.5} />}>
              <Link to="/chat">Open Workspace</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <a href="#specialists">Browse specialists</a>
            </Button>
          </div>
        </div>

        {/* Minimal Guardrail Contract Card */}
        <aside
          aria-label="Guardrail summary"
          className="lg:col-span-4 rounded-lg border border-border bg-surface p-5 space-y-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
            Strict Scope Policy
          </p>
          <p className="text-sm text-fg leading-relaxed">
            Ask a Gym bot for Python code and it refuses politely instead of hallucinating. Every persona guards its boundary.
          </p>
          <div className="flex items-center gap-2 border-t border-border pt-3 text-xs text-fg-muted">
            <CheckCircle2 className="size-4 text-success shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Emergency symptoms automatically surface crisis hotlines.</span>
          </div>
        </aside>
      </section>

      {/* Specialists Grid */}
      <section id="specialists" aria-labelledby="specialists-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 id="specialists-heading" className="font-display text-2xl font-semibold tracking-tight text-fg">
              Available Specialists
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Select an assistant to open its scoped conversation workspace.
            </p>
          </div>
          {!isLoading && !error && (
            <Chip variant="neutral">{bots.length} active</Chip>
          )}
        </div>

        {error ? (
          <EmptyState
            icon={<AlertTriangle className="text-danger" strokeWidth={1.5} />}
            title="Unable to load specialists"
            description={error.message || "Could not reach the backend API."}
            actionLabel="Retry loading"
            onAction={() => refetch()}
          />
        ) : isLoading ? (
          <CardGrid columnsClassName="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <BotCard key={i} loading />
            ))}
          </CardGrid>
        ) : (
          <CardGrid
            items={bots}
            columnsClassName="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
            emptyTitle="No active bots configured"
            emptyDescription="Seed default bots on the server or enable a bot in Admin Analytics."
            renderItem={(bot, idx) => (
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? undefined
                    : { duration: 0.25, delay: idx * 0.06, ease: [0.2, 0.8, 0.2, 1] }
                }
                className="flex flex-col flex-1"
              >
                <BotCard bot={bot} className="flex-1" />
                <div className="mt-2 px-1">
                  <Link
                    to={`/bots/${bot.slug}`}
                    className="text-xs text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                  >
                    View topic scope & rules
                  </Link>
                </div>
              </motion.div>
            )}
          />
        )}
      </section>

      {/* How It Works */}
      <section aria-labelledby="how-heading" className="space-y-6">
        <div className="border-b border-border pb-4">
          <h2 id="how-heading" className="font-display text-2xl font-semibold tracking-tight text-fg">
            How it works
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map(({ step, title, desc, icon: StepIcon }) => (
            <div key={step} className="rounded-lg border border-border bg-surface p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-accent">{step}</span>
                <StepIcon className="size-5 text-fg-muted" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-fg">{title}</h3>
              <p className="text-sm text-fg-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
