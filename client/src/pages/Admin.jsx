import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import {
  Users,
  MessageSquare,
  MessagesSquare,
  ShieldAlert,
  Bot,
  CheckCircle2,
  XCircle,
  Edit3,
  Save,
  RotateCcw,
  TrendingUp,
  AlertCircle,
  Loader2,
  Power,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Form state for editing bot
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    systemPrompt: '',
    refusalMessage: '',
    isActive: true,
  });

  // Fetch admin stats & bots list
  const fetchAdminData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [statsRes, botsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/bots'),
      ]);

      const statsData = statsRes.data?.data;
      const botsList = botsRes.data?.data || [];

      setStats(statsData);
      setBots(botsList);

      // If no bot selected yet, select the first one
      if (botsList.length > 0 && !selectedBot) {
        selectBotForEdit(botsList[0]);
      }
    } catch (err) {
      console.error('[Admin] Failed to load data:', err);
      setErrorMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to load administrative analytics. Please ensure you have admin privileges.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  // Select a bot to populate the editor form
  const selectBotForEdit = (bot) => {
    setSelectedBot(bot);
    setFormData({
      name: bot.name || '',
      description: bot.description || '',
      systemPrompt: bot.systemPrompt || '',
      refusalMessage: bot.refusalMessage || '',
      isActive: bot.isActive !== undefined ? bot.isActive : true,
    });
    setSaveSuccess(null);
  };

  // Submit bot updates (PATCH /api/admin/bots/:id)
  const handleSaveBot = async (e) => {
    e.preventDefault();
    if (!selectedBot) return;

    setIsSaving(true);
    setSaveSuccess(null);
    setErrorMessage(null);

    try {
      const res = await api.patch(`/admin/bots/${selectedBot._id}`, formData);
      const updatedBot = res.data?.data;

      setSaveSuccess(`"${updatedBot.name}" was successfully updated.`);

      // Refresh list and stats
      const updatedList = bots.map((b) => (b._id === updatedBot._id ? updatedBot : b));
      setBots(updatedList);
      setSelectedBot(updatedBot);

      // Reload stats in background
      const statsRes = await api.get('/admin/stats');
      if (statsRes.data?.data) {
        setStats(statsRes.data.data);
      }
    } catch (err) {
      console.error('[Admin] Failed to update bot:', err);
      setErrorMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to update bot settings.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Quick toggle active state
  const handleToggleActive = async (bot) => {
    try {
      const newStatus = !bot.isActive;
      const res = await api.patch(`/admin/bots/${bot._id}`, { isActive: newStatus });
      const updated = res.data?.data;

      setBots((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
      if (selectedBot?._id === updated._id) {
        setSelectedBot(updated);
        setFormData((prev) => ({ ...prev, isActive: newStatus }));
      }
      setSaveSuccess(`"${bot.name}" is now ${newStatus ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to toggle bot status.');
    }
  };

  if (isLoading && !stats) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading Admin Analytics & Bot Controls...
        </p>
      </div>
    );
  }

  // Prepare chart data for messages per bot
  const botChartData = (stats?.bots || []).map((b) => ({
    name: b.name.replace(' & Fitness Coach', '').replace(' Expert', '').replace(' & Wellness Advisor', ''),
    Messages: b.totalMessages,
    Refused: b.refusedCount,
    Answered: b.answeredCount,
  }));

  // Prepare 7-day activity data
  const activity7DaysData = (stats?.messagesInLast7Days || []).map((d) => ({
    day: d.day,
    Messages: d.count,
  }));

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Platform Administration
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time analytics, per-bot engagement metrics, and system prompt controls.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={isLoading}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all shadow-sm"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Global Alerts */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/40 text-red-800 dark:text-red-200 flex items-start space-x-3 shadow-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm font-medium">{errorMessage}</div>
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 flex items-start space-x-3 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm font-medium">{saveSuccess}</div>
        </div>
      )}

      {/* 1. Stat Cards Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Users
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalUsers ?? 0}
            </h3>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Registered accounts</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Conversations
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalConversations ?? 0}
            </h3>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">Active user sessions</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 border border-violet-100 dark:border-violet-800/40 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Messages
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalMessages ?? 0}
            </h3>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Platform lifetime volume</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <MessagesSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Topic Refusals
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalRefused ?? 0}
            </h3>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Guard blocked queries</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-800/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* 2. Charts Section (recharts) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart A: Messages per Bot */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Messages per Bot
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparison of answered vs refused messages
              </p>
            </div>
            <Bot className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={botChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Answered" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Refused" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Messages in the Last 7 Days */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Activity in Last 7 Days
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily chat volume trend
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity7DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="Messages" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* 3. Bot Performance Table */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Bot Performance Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aggregated engagement and ratings per persona
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {stats?.bots?.length || 0} Bots Configured
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 sm:px-6">Bot Persona</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Conversations</th>
                <th className="py-3.5 px-4">Messages</th>
                <th className="py-3.5 px-4">Refused</th>
                <th className="py-3.5 px-4">Positive Rating</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {(stats?.bots || []).map((bot) => {
                const isSelected = selectedBot?._id === bot.id || selectedBot?._id === bot.botId;
                return (
                  <tr
                    key={bot.botId || bot.id}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                      isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                    }`}
                  >
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                          {bot.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {bot.name}
                          </div>
                          <div className="text-xs text-slate-400">/{bot.slug} &bull; {bot.category}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleActive(bot)}
                        className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                          bot.isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}
                        title={bot.isActive ? 'Click to disable' : 'Click to enable'}
                      >
                        <Power className="w-3 h-3" />
                        <span>{bot.isActive ? 'Active' : 'Disabled'}</span>
                      </button>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {bot.totalConversations}
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {bot.totalMessages}
                    </td>

                    <td className="py-4 px-4">
                      <span className={`font-semibold ${bot.refusedCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                        {bot.refusedCount}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {bot.averageRating}
                        </div>
                        {bot.ratings?.totalRated > 0 && (
                          <span className="text-[11px] text-slate-400">
                            ({bot.ratings.up} 👍 / {bot.ratings.down} 👎)
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right">
                      <button
                        onClick={() => selectBotForEdit(bot)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/20 transition-all"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Bot Editor Form */}
      {selectedBot && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-indigo-500" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Edit Bot: {selectedBot.name}
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Modify system prompt instructions, public description, or toggle availability.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-medium text-slate-500">Status:</span>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
                className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  formData.isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-600/30'
                }`}
              >
                {formData.isActive ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Bot Active</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3 h-3" />
                    <span>Bot Disabled</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveBot} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Bot Display Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Short tagline shown on home page card..."
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  System Prompt (AI Persona Context)
                </label>
                <span className="text-[11px] text-slate-400">
                  {formData.systemPrompt.length} characters
                </span>
              </div>
              <textarea
                value={formData.systemPrompt}
                onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
                rows={6}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                required
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Loaded directly by the AI provider to define the bot's tone, rules, and boundaries.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Refusal Message (Triggered by Topic Guard)
              </label>
              <textarea
                value={formData.refusalMessage}
                onChange={(e) => setFormData({ ...formData, refusalMessage: e.target.value })}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                placeholder="Message displayed when queries fall outside allowed scope..."
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => selectBotForEdit(selectedBot)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? 'Saving Changes...' : 'Save Bot Settings'}</span>
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
