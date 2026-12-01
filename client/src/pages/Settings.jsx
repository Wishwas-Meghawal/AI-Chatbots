import { useState } from "react";
import { Save } from "lucide-react";
import authApi from "@/services/authApi";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useBots } from "@/hooks/useConversations";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Chip } from "@/components/ui/Chip";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/layout/PageHeader";

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { data: bots = [] } = useBots();
  const { toast } = useToast();

  const [defaultBot, setDefaultBot] = useState(
    user?.preferences?.defaultBot || "gym-bot"
  );
  const [saving, setSaving] = useState(false);

  const botOptions =
    bots.length > 0
      ? bots.map((b) => ({ value: b.slug, label: b.name }))
      : [
          { value: "gym-bot", label: "Gym & Fitness Coach" },
          { value: "coding-bot", label: "Coding Expert" },
          { value: "health-bot", label: "Health & Wellness Advisor" },
        ];

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        theme: isDark ? "dark" : "light",
        defaultBot,
      };
      await authApi.updatePreferences(payload);
      updateUser({ preferences: payload });
      toast({
        variant: "success",
        title: "Preferences saved",
        description: "Theme and default specialist settings updated.",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Could not save preferences",
        description: err.message || "Try again shortly.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Settings" },
        ]}
        title="Settings"
        description="Manage your workspace appearance, default assistant, and account profile."
      />

      {/* Profile Overview */}
      <section aria-labelledby="profile-heading" className="rounded-lg border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="profile-heading" className="font-display text-lg font-semibold text-fg">
            Account Profile
          </h2>
          <Chip variant="accent">{user?.role || "user"}</Chip>
        </div>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-subtle">Name</dt>
            <dd className="mt-1 font-medium text-fg">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-subtle">Email</dt>
            <dd className="mt-1 font-medium text-fg">{user?.email}</dd>
          </div>
        </dl>
      </section>

      {/* Preferences Form */}
      <form
        onSubmit={handleSave}
        className="rounded-lg border border-border bg-surface p-6 space-y-6"
      >
        <h2 className="font-display text-lg font-semibold text-fg">Workspace Preferences</h2>

        <Switch
          label="Dark appearance"
          description="High-contrast dark surfaces calibrated for long reading sessions."
          checked={isDark}
          onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        />

        <Select
          label="Default specialist"
          options={botOptions}
          value={defaultBot}
          onChange={setDefaultBot}
          placeholder="Choose a default bot"
        />

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit" loading={saving} leftIcon={<Save strokeWidth={1.5} />}>
            Save preferences
          </Button>
        </div>
      </form>
    </div>
  );
}
