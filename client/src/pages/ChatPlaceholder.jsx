import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { botService } from '../services/botService';
import { useAuth } from '../hooks/useAuth';
import { getBotIcon } from '../utils/constants';
import { Bot, ArrowLeft, MessageSquare, ShieldCheck, Zap, Sparkles } from 'lucide-react';

export default function ChatPlaceholder() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [bot, setBot] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadBot = async () => {
      try {
        const found = await botService.getBotBySlug(slug);
        if (mounted) setBot(found);
      } catch (e) {
        // Fallback display if fetch fails
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadBot();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const botName = bot?.name || (slug ? slug.replace(/-/g, ' ').toUpperCase() : 'AI Assistant');
  const botIcon = getBotIcon(slug);
  const category = bot?.category || 'Specialized Bot';
  const description = bot?.description || 'Custom configured agent with guardrails and domain expertise.';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all bots</span>
      </Link>

      {/* Bot Header Card */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-4xl shadow-inner">
            <span>{botIcon}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{botName}</h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                {category}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-2xl">{description}</p>
          </div>
        </div>

        {/* Day 7 Placeholder Notice */}
        <div className="mt-8 pt-8 border-t border-slate-800/80 space-y-6">
          <div className="p-6 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-3">
            <div className="flex items-center space-x-2 text-indigo-400">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-wider">
                Day 7 Placeholder: Chat Interface Preview
              </h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              You are authenticated as <strong className="text-white">{user?.name}</strong> (
              <span className="text-slate-400">{user?.email}</span>). Full interactive real-time
              chat streaming with Socket.io will be integrated in <strong>Day 8 & Day 9</strong> according
              to the multi-day plan.
            </p>
          </div>

          {/* Planned Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-200">Topic Guard Protection</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Guards ensure queries stay relevant to {botName}’s domain or respond with a tailored refusal.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 flex items-start space-x-3">
              <Zap className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-200">Real-time Token Streaming</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Socket.io events (chat:message, chat:stream, chat:done) will deliver token-by-token streaming.
                </p>
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="flex justify-end pt-2">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/60 transition-all"
            >
              Explore Other Personas
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
