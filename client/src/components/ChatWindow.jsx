import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import TypingDots from './TypingDots';
import ChatInput from './ChatInput';
import { getBotIcon, getBotTopicHint, getBotSuggestedQuestions } from '../utils/constants';
import {
  Menu,
  AlertCircle,
  RotateCcw,
  Radio,
  HelpCircle,
  Clock,
} from 'lucide-react';

export default function ChatWindow({
  bot,
  botSlug,
  messages = [],
  isLoadingMessages = false,
  isTyping = false,
  isGenerating = false,
  chatError = null,
  onSendMessage,
  onStopGenerating,
  onRateMessage,
  onRetry,
  onToggleSidebar,
  isConnected = false,
}) {
  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message whenever messages change or streaming tokens arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, chatError]);

  const botName = bot?.name || (botSlug ? botSlug.replace(/-/g, ' ').toUpperCase() : 'AI Assistant');
  const botIcon = getBotIcon(botSlug);
  const topicHint = getBotTopicHint(botSlug);
  const suggestedQuestions = getBotSuggestedQuestions(botSlug, bot?.suggestedQuestions);

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden transition-colors">
      {/* 1. Header */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10 flex-shrink-0 transition-colors">
        <div className="flex items-center space-x-3 truncate">
          {/* Mobile Sidebar Toggle Button */}
          <button
            onClick={onToggleSidebar}
            type="button"
            className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            title="Open chat history"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Bot Avatar Icon */}
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-2xl flex-shrink-0 shadow-inner">
            <span>{botIcon}</span>
          </div>

          {/* Name & Topic Hint */}
          <div className="truncate">
            <div className="flex items-center space-x-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {botName}
              </h2>
              {/* Live WebSocket indicator */}
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
                title={isConnected ? 'Real-time WebSocket Connected' : 'Connecting to real-time engine...'}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-sm sm:max-w-xl">
              <span className="text-indigo-600 dark:text-indigo-400 font-medium">Topic guard:</span> I only talk about {topicHint}.
            </p>
          </div>
        </div>

        {/* Status Pill */}
        <div className="hidden sm:flex items-center space-x-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <Radio className={`w-3 h-3 ${isConnected ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span>{isConnected ? 'Real-time Live' : 'Reconnecting'}</span>
        </div>
      </header>

      {/* 2. Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Loading Skeletons for messages (Requirement 5) */}
        {isLoadingMessages && (
          <div className="space-y-4 max-w-2xl mx-auto py-4">
            <div className="flex justify-end">
              <div className="w-2/3 h-14 rounded-2xl bg-slate-200 dark:bg-slate-900/60 animate-pulse" />
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-900/60 animate-pulse flex-shrink-0" />
              <div className="w-4/5 h-24 rounded-2xl bg-slate-200 dark:bg-slate-900/60 animate-pulse" />
            </div>
          </div>
        )}

        {/* Empty Chat State with Clickable Chips (Requirement 4 & 5) */}
        {!isLoadingMessages && isEmpty && (
          <div className="max-w-2xl mx-auto my-auto py-10 sm:py-16 text-center space-y-6 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-4xl mx-auto shadow-inner">
              <span>{botIcon}</span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                How can {botName} assist you today?
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Specialized in {topicHint}. Choose a suggested question below or type your own.
              </p>
            </div>

            {/* Clickable Suggested Questions Chips */}
            <div className="pt-2">
              <div className="flex items-center justify-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span>Suggested Questions</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto">
                {suggestedQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(question)}
                    disabled={isGenerating}
                    type="button"
                    className="text-left px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-slate-100 dark:bg-slate-900/90 hover:bg-indigo-50 dark:hover:bg-indigo-600/20 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <span>{question}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Message Bubbles */}
        {!isLoadingMessages &&
          !isEmpty &&
          messages.map((msg, index) => (
            <MessageBubble
              key={msg._id || index}
              message={msg}
              botSlug={botSlug}
              onRetry={onRetry}
              onRate={onRateMessage}
            />
          ))}

        {/* Typing Dots */}
        {isTyping && (
          <div className="flex items-start space-x-3 my-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-lg flex-shrink-0">
              <span>{botIcon}</span>
            </div>
            <TypingDots />
          </div>
        )}

        {/* Friendly Chat Error or Daily Quota Alert */}
        {chatError && chatError.code === 'DAILY_LIMIT_EXCEEDED' ? (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 flex items-start space-x-3 max-w-2xl mx-auto my-4 shadow-lg animate-in fade-in duration-200">
            <Clock className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Daily Message Limit Reached
              </h4>
              <p className="mt-1 text-sm text-amber-800 dark:text-amber-200/90 leading-relaxed">
                {chatError.message ||
                  'You have reached your daily message quota for today. Your limit will automatically reset in 24 hours at midnight.'}
              </p>
            </div>
          </div>
        ) : chatError ? (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-500/40 text-red-900 dark:text-red-200 flex items-start justify-between gap-4 max-w-2xl mx-auto my-4 shadow-lg animate-in fade-in duration-200">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  Generation Error ({chatError.code || 'ERROR'})
                </h4>
                <p className="mt-1 text-sm text-red-700 dark:text-red-200/90">
                  {chatError.message || 'An error occurred while communicating with the AI agent.'}
                </p>
              </div>
            </div>
            {typeof onRetry === 'function' && (
              <button
                onClick={onRetry}
                type="button"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-all shadow-md shadow-red-600/20 flex-shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : null}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Bottom Input with Stop Generating Support */}
      <ChatInput
        onSend={onSendMessage}
        onStop={onStopGenerating}
        disabled={isGenerating}
        isGenerating={isGenerating}
        placeholder={`Ask ${botName} about ${topicHint.split(',')[0]}...`}
      />
    </div>
  );
}
