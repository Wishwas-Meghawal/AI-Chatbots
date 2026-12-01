import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Clock,
  Info,
  PanelRight,
  Radio,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { getBotMeta, getBotSuggestedQuestions, normalizeBotSlug } from "@/lib/constants";
import { useAuth } from "@/hooks/useAuth";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useBots, useConversationMessages, useConversations } from "@/hooks/useConversations";
import { useSendMessage } from "@/hooks/useSendMessage";
import { useChatContext } from "@/context/ChatContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { IconButton } from "@/components/ui/IconButton";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { EmptyState } from "@/components/layout/EmptyState";
import { BotIcon } from "@/components/chat/BotIcon";
import { MessageList } from "@/components/chat/MessageList";
import { ChatComposer } from "@/components/chat/ChatComposer";

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

export default function Chat() {
  const { conversationId: param } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTabletOrSmaller = useMediaQuery("(max-width: 1023px)");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeConvId, setActiveConvId] = useState(null);

  const paramIsId = OBJECT_ID_RE.test(param || "");
  const defaultSlug = user?.preferences?.defaultBot || "gym-bot";
  const [activeBotSlug, setActiveBotSlug] = useState(
    !param || paramIsId ? defaultSlug : normalizeBotSlug(param)
  );

  // Sync route parameter changes cleanly
  useEffect(() => {
    if (param && !OBJECT_ID_RE.test(param)) {
      setActiveBotSlug(normalizeBotSlug(param));
      setActiveConvId(null);
    } else if (param && OBJECT_ID_RE.test(param)) {
      setActiveConvId(param);
    }
  }, [param]);

  // Collapse sidebar into icon rail automatically on tablet screens
  useEffect(() => {
    setSidebarCollapsed(isTabletOrSmaller);
  }, [isTabletOrSmaller]);

  const { data: bots = [] } = useBots();
  const activeBot = useMemo(
    () =>
      bots.find((b) => normalizeBotSlug(b.slug) === normalizeBotSlug(activeBotSlug)) || {
        slug: activeBotSlug,
        name: activeBotSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      },
    [bots, activeBotSlug]
  );

  const {
    conversations,
    isLoading: isLoadingConversations,
    createConversation,
    renameConversation,
    deleteConversation,
  } = useConversations(activeBotSlug);

  // Auto-select latest conversation for this bot when none is pinned in URL
  useEffect(() => {
    if (paramIsId) return;
    if (conversations.length > 0 && !activeConvId) {
      setActiveConvId(conversations[0]._id);
    }
  }, [conversations, activeConvId, paramIsId]);

  const { data: fetchedMessages = [], isLoading: isLoadingMessages } =
    useConversationMessages(activeConvId);

  const { dispatch, messages } = useChatContext();

  useEffect(() => {
    dispatch({ type: "SET_ACTIVE", payload: activeConvId });
  }, [activeConvId, dispatch]);

  useEffect(() => {
    dispatch({ type: "SET_MESSAGES", payload: fetchedMessages });
  }, [fetchedMessages, dispatch]);

  const handleConversationCreated = useCallback((created) => {
    if (created?._id) {
      setActiveConvId(created._id);
    }
  }, []);

  const {
    sendMessage,
    stopGenerating,
    rateMessage,
    retryLastMessage,
    isTyping,
    isGenerating,
    chatError,
    isConnected,
  } = useSendMessage({
    botSlug: activeBotSlug,
    conversationId: activeConvId,
    onConversationCreated: handleConversationCreated,
  });

  const handleSelectConversation = useCallback((id) => {
    setActiveConvId(id);
    setDrawerOpen(false);
  }, []);

  const handleNewChat = useCallback(async () => {
    const created = await createConversation({ slug: activeBotSlug });
    if (created?._id) {
      setActiveConvId(created._id);
      setDrawerOpen(false);
    }
  }, [createConversation, activeBotSlug]);

  const handleDeleteConversation = useCallback(
    async (id) => {
      await deleteConversation(id);
      if (activeConvId === id) {
        const next = conversations.find((c) => c._id !== id);
        setActiveConvId(next ? next._id : null);
      }
    },
    [deleteConversation, activeConvId, conversations]
  );

  const handleBotSwitch = useCallback(
    (nextSlug) => {
      setActiveConvId(null);
      setActiveBotSlug(nextSlug);
      navigate(`/chat/${nextSlug}`);
    },
    [navigate]
  );

  const botMeta = getBotMeta(activeBotSlug);
  const suggestions = getBotSuggestedQuestions(activeBotSlug, activeBot?.suggestedQuestions);

  const sidebarElement = (
    <Sidebar
      conversations={conversations}
      activeId={activeConvId}
      bots={bots}
      activeBotSlug={activeBotSlug}
      onBotChange={handleBotSwitch}
      onSelect={handleSelectConversation}
      onNewChat={handleNewChat}
      onRename={renameConversation}
      onDelete={handleDeleteConversation}
      isLoading={isLoadingConversations}
      collapsed={sidebarCollapsed}
      onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
    />
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <Navbar showMenuButton onMenuClick={() => setDrawerOpen(true)} />

      {/* Mobile slide-over conversation drawer */}
      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        side="left"
        title="Conversations"
      >
        <Sidebar
          conversations={conversations}
          activeId={activeConvId}
          bots={bots}
          activeBotSlug={activeBotSlug}
          onBotChange={handleBotSwitch}
          onSelect={handleSelectConversation}
          onNewChat={handleNewChat}
          onRename={renameConversation}
          onDelete={handleDeleteConversation}
          isLoading={isLoadingConversations}
          className="w-full border-r-0"
        />
      </Drawer>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop & tablet sidebar */}
        <div className="hidden md:flex">{sidebarElement}</div>

        {/* Main Chat Panel */}
        <section aria-label="Chat" className="flex min-w-0 flex-1 flex-col bg-bg">
          {/* Sub-header with active bot identity and topic scope */}
          <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/60 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar
                size="sm"
                tone={botMeta.accent}
                icon={<BotIcon slug={activeBotSlug} />}
                name={activeBot.name}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate font-display text-base font-semibold text-fg">
                    {activeBot.name}
                  </h1>
                  <Chip variant="status" tone={isConnected ? "success" : "warning"}>
                    <Radio className="size-3" strokeWidth={1.5} aria-hidden="true" />
                    <span className="hidden sm:inline">{isConnected ? "Live" : "Offline"}</span>
                  </Chip>
                </div>
                <p className="truncate text-xs text-fg-muted">
                  Scope: {botMeta.topicHint}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <IconButton
                label={detailsOpen ? "Hide specialist details" : "Show specialist details"}
                icon={<PanelRight strokeWidth={1.5} />}
                size="sm"
                className="hidden lg:inline-flex"
                onClick={() => setDetailsOpen((o) => !o)}
              />
            </div>
          </header>

          {/* Connection alert when socket is offline */}
          {!isConnected && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 border-b border-warning/30 bg-warning/10 px-4 py-1.5 text-xs text-warning"
            >
              <Info className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Real-time socket reconnecting. Messages resume once connected.</span>
            </div>
          )}

          {/* Chat log or Starter EmptyState */}
          {!isLoadingMessages && messages.length === 0 ? (
            <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-8">
              <EmptyState
                className="max-w-xl border-border bg-surface"
                icon={<BotIcon slug={activeBotSlug} />}
                title={`Start a conversation with ${activeBot.name}`}
                description={`Topic guardrails are active. Ask questions related to ${botMeta.topicHint}.`}
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-left">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => sendMessage(q)}
                      className={cn(
                        "rounded-md border border-border bg-surface-2 px-3 py-2.5 text-xs text-fg",
                        "transition-colors duration-150 hover:border-border-strong hover:bg-surface-3",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        "disabled:opacity-50"
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </EmptyState>
            </div>
          ) : (
            <MessageList
              messages={messages}
              isLoading={isLoadingMessages}
              isTyping={isTyping}
              isStreaming={isGenerating}
              botSlug={activeBotSlug}
              botName={activeBot.name}
              suggestedQuestions={suggestions}
              onPickSuggestion={sendMessage}
              onRate={rateMessage}
              onRetry={retryLastMessage}
            />
          )}

          {/* Daily limit / error alert above composer */}
          {chatError && (
            <div className="mx-auto w-full max-w-3xl px-4 pb-2 sm:px-6">
              <div
                role="alert"
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border p-3 text-xs",
                  chatError.code === "DAILY_LIMIT_EXCEEDED"
                    ? "border-warning/40 bg-warning/10 text-warning"
                    : "border-danger/40 bg-danger/10 text-danger"
                )}
              >
                <div className="flex items-start gap-2">
                  {chatError.code === "DAILY_LIMIT_EXCEEDED" ? (
                    <Clock className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  )}
                  <span>{chatError.message}</span>
                </div>
                {chatError.code !== "DAILY_LIMIT_EXCEEDED" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RotateCcw strokeWidth={1.5} />}
                    onClick={retryLastMessage}
                  >
                    Retry
                  </Button>
                )}
              </div>
            </div>
          )}

          <ChatComposer
            onSend={sendMessage}
            onStop={stopGenerating}
            isStreaming={isGenerating}
            disabled={!isConnected && !isGenerating}
            placeholder={`Ask ${activeBot.name} about ${botMeta.accent}...`}
          />
        </section>

        {/* Optional Desktop Details Panel (320px) */}
        {detailsOpen && (
          <aside
            aria-label="Specialist scope details"
            className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-surface p-5 lg:block space-y-6"
          >
            <div className="space-y-2">
              <h2 className="font-display text-base font-semibold text-fg">
                Topic Guardrails
              </h2>
              <p className="text-xs text-fg-muted leading-relaxed">
                {activeBot.description || botMeta.tagline}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
                Allowed Topics
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(activeBot.allowedTopics?.length ? activeBot.allowedTopics : [botMeta.accent])
                  .slice(0, 8)
                  .map((t) => (
                    <Chip key={t} variant="bot" tone={botMeta.accent}>
                      {t}
                    </Chip>
                  ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-fg-subtle">
                <ShieldAlert className="size-3.5 text-warning" strokeWidth={1.5} aria-hidden="true" />
                <span>What you cannot ask</span>
              </div>
              <ul className="space-y-1.5 text-xs text-fg-muted list-disc pl-4">
                {botMeta.cannotAsk.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border pt-4">
              <Button asChild variant="secondary" size="sm" fullWidth>
                <Link to={`/bots/${activeBot.slug}`}>Open full profile</Link>
              </Button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
