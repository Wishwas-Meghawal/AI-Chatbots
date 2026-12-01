import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, MessagesSquare, Save, ShieldAlert, Users } from "lucide-react";
import chatApi from "@/services/chatApi";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { DataTable } from "@/components/ui/DataTable";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { Switch } from "@/components/ui/Switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/layout/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";

// Dynamic import keeps Recharts out of the initial client bundle
const BotVolumeChart = lazy(async () => {
  const recharts = await import("recharts");
  const { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } =
    recharts;

  return {
    default: function ChartInner({ data }) {
      return (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="bot" stroke="#9099AD" fontSize={12} />
              <YAxis stroke="#9099AD" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1E232D",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "8px",
                  color: "#E9ECF2",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="count" name="Messages" fill="#C6F432" radius={[4, 4, 0, 0]} />
              <Bar dataKey="refused" name="Guard Refusals" fill="#F5A524" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    },
  };
});

export default function AdminAnalytics() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    data: stats,
    isLoading: loadingStats,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => chatApi.getAdminStats(),
  });

  const { data: adminBots = [] } = useQuery({
    queryKey: ["admin", "bots"],
    queryFn: () => chatApi.getAdminBots(),
  });

  const [selectedBotId, setSelectedBotId] = useState(null);
  const [formState, setFormState] = useState({
    name: "",
    description: "",
    systemPrompt: "",
    refusalMessage: "",
    isActive: true,
  });
  const [savingBot, setSavingBot] = useState(false);

  const selectedBot =
    adminBots.find((b) => b._id === selectedBotId) || adminBots[0] || null;

  useEffect(() => {
    if (!selectedBot) return;
    setSelectedBotId(selectedBot._id);
    setFormState({
      name: selectedBot.name || "",
      description: selectedBot.description || "",
      systemPrompt: selectedBot.systemPrompt || "",
      refusalMessage: selectedBot.refusalMessage || "",
      isActive: selectedBot.isActive !== false,
    });
  }, [selectedBot?._id]);

  const handleSaveBot = async (e) => {
    e.preventDefault();
    if (!selectedBot) return;
    setSavingBot(true);
    try {
      await chatApi.updateAdminBot(selectedBot._id, formState);
      toast({
        variant: "success",
        title: "Specialist updated",
        description: `${formState.name} configuration saved and active immediately.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["bots"] });
    } catch (err) {
      toast({
        variant: "error",
        title: "Update failed",
        description: err.message || "Could not update bot settings.",
      });
    } finally {
      setSavingBot(false);
    }
  };

  if (statsError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          icon={<ShieldAlert className="text-danger" strokeWidth={1.5} />}
          title="Failed to load analytics"
          description={statsError.message}
          actionLabel="Retry"
          onAction={() => refetchStats()}
        />
      </div>
    );
  }

  const botRows = stats?.bots || [];
  const tableColumns = [
    { key: "name", label: "Specialist" },
    { key: "totalConversations", label: "Conversations" },
    { key: "totalMessages", label: "Messages" },
    { key: "refusedCount", label: "Refused" },
    { key: "averageRating", label: "Positive Rating" },
    {
      key: "isActive",
      label: "Status",
      sortable: false,
      render: (r) => (
        <Chip variant="status" tone={r.isActive ? "success" : "warning"}>
          {r.isActive ? "Active" : "Disabled"}
        </Chip>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Admin Analytics" },
        ]}
        title="Admin Analytics & Registry"
        description="Monitor platform engagement, guardrail refusals, message ratings, and live specialist prompts."
      />

      {/* Metric StatCards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Users"
          value={loadingStats ? "—" : stats?.totalUsers ?? 0}
          icon={<Users strokeWidth={1.5} />}
        />
        <StatCard
          label="Conversations"
          value={loadingStats ? "—" : stats?.totalConversations ?? 0}
          icon={<MessagesSquare strokeWidth={1.5} />}
        />
        <StatCard
          label="Total Messages"
          value={loadingStats ? "—" : stats?.totalMessages ?? 0}
          icon={<Bot strokeWidth={1.5} />}
        />
        <StatCard
          label="Guard Refusals"
          value={loadingStats ? "—" : stats?.totalRefused ?? 0}
          icon={<ShieldAlert strokeWidth={1.5} />}
        />
      </div>

      <Tabs defaultValue="analytics">
        <TabsList>
          <TabsTrigger value="analytics">Analytics & Table</TabsTrigger>
          <TabsTrigger value="bots">Bot Registry Editor</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-6">
          <figure className="rounded-lg border border-border bg-surface p-6 space-y-4">
            <figcaption className="font-display text-lg font-semibold text-fg">
              Messages & Guard Refusals per Specialist
            </figcaption>
            {loadingStats ? (
              <Skeleton className="h-72 w-full" />
            ) : (
              <Suspense fallback={<Skeleton className="h-72 w-full" />}>
                <BotVolumeChart data={stats?.messagesPerBot || []} />
              </Suspense>
            )}
          </figure>

          <DataTable
            caption="Per-specialist volume, guard refusals, and positive rating percentages"
            columns={tableColumns}
            data={botRows}
            loading={loadingStats}
          />
        </TabsContent>

        <TabsContent value="bots">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              {adminBots.map((bot) => (
                <button
                  key={bot._id}
                  type="button"
                  onClick={() => {
                    setSelectedBotId(bot._id);
                    setFormState({
                      name: bot.name || "",
                      description: bot.description || "",
                      systemPrompt: bot.systemPrompt || "",
                      refusalMessage: bot.refusalMessage || "",
                      isActive: bot.isActive !== false,
                    });
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedBot?._id === bot._id
                      ? "border-accent bg-surface-2 text-fg"
                      : "border-border bg-surface text-fg-muted hover:bg-surface-2"
                  }`}
                >
                  <div>
                    <p className="font-medium text-fg">{bot.name}</p>
                    <p className="text-xs text-fg-subtle">{bot.slug}</p>
                  </div>
                  <Chip variant="status" tone={bot.isActive ? "success" : "warning"}>
                    {bot.isActive ? "On" : "Off"}
                  </Chip>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSaveBot}
              className="rounded-lg border border-border bg-surface p-6 space-y-5 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <h2 className="font-display text-lg font-semibold text-fg">
                  Edit {selectedBot?.name || "Specialist"}
                </h2>
                <Switch
                  label="Specialist enabled"
                  checked={formState.isActive}
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, isActive: checked }))
                  }
                />
              </div>

              <TextField
                label="Display name"
                value={formState.name}
                onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                required
              />

              <TextField
                label="Short tagline / description"
                value={formState.description}
                onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="system-prompt-editor"
                  className="text-xs font-medium uppercase tracking-wider text-fg-muted"
                >
                  System Prompt
                </label>
                <div className="rounded-lg border border-border bg-bg p-3">
                  <Textarea
                    id="system-prompt-editor"
                    minRows={4}
                    maxRows={10}
                    value={formState.systemPrompt}
                    onChange={(e) => setFormState((p) => ({ ...p, systemPrompt: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="refusal-message-editor"
                  className="text-xs font-medium uppercase tracking-wider text-fg-muted"
                >
                  Off-Topic Refusal Message
                </label>
                <div className="rounded-lg border border-border bg-bg p-3">
                  <Textarea
                    id="refusal-message-editor"
                    minRows={2}
                    maxRows={6}
                    value={formState.refusalMessage}
                    onChange={(e) => setFormState((p) => ({ ...p, refusalMessage: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-border pt-4">
                <Button type="submit" loading={savingBot} leftIcon={<Save strokeWidth={1.5} />}>
                  Save configuration
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
