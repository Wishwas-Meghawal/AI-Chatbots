import { useState, useEffect, useCallback } from 'react';
import { botService } from '../services/botService';
import BotCard from '../components/BotCard';
import SkeletonCard from '../components/SkeletonCard';
import { Sparkles, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

export default function Home() {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await botService.getBots();
      // Handle both { success: true, data: [...] } and direct array
      const botList = Array.isArray(response)
        ? response
        : response?.data || response?.bots || [];
      setBots(botList);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Unable to load AI agents from the server.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBots();
  }, [fetchBots]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide uppercase mb-6 shadow-inner">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Intelligent Domain Specialists</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
          Talk with Specialized{' '}
          <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 dark:from-indigo-400 dark:via-violet-400 dark:to-pink-400 bg-clip-text text-transparent">
            AI Personas
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
          Choose a tailored bot with specialized system prompts, topic-guard enforcement,
          and domain expertise. From gym coaching to clean code generation and health guidance.
        </p>
      </div>

      {/* Bot Cards Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-4">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
            <Layers className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
            <h2 className="text-lg font-bold">Available Bots</h2>
            {!loading && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60">
                {bots.length}
              </span>
            )}
          </div>
        </div>

        {/* Error State with Retry Button */}
        {error && (
          <div className="p-8 rounded-2xl bg-red-950/20 border border-red-500/30 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-red-300">Connection Error</h3>
              <p className="mt-1 text-sm text-red-400/90">{error}</p>
            </div>
            <button
              onClick={fetchBots}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-all shadow-md shadow-red-600/20"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry loading</span>
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Bots Grid */}
        {!loading && !error && bots.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <BotCard key={bot._id || bot.slug} bot={bot} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bots.length === 0 && (
          <div className="text-center py-16 px-4 bg-slate-900/30 rounded-2xl border border-slate-800">
            <p className="text-slate-400 text-sm">No active bots found in database.</p>
            <p className="text-xs text-slate-500 mt-1">Make sure the backend is seeded and running.</p>
          </div>
        )}
      </div>
    </div>
  );
}
