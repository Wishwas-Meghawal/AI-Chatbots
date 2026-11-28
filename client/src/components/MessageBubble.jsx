import { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  AlertTriangle,
  RotateCcw,
  Compass,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { getBotIcon } from '../utils/constants';

function CodeBlock({ language, value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback
    }
  };

  return (
    <div className="relative my-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-950 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider text-[11px] font-semibold text-indigo-400">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          type="button"
          className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content */}
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed selection:bg-indigo-500/30">
        <code>{value}</code>
      </pre>
    </div>
  );
}

export default function MessageBubble({
  message,
  botSlug = '',
  onRetry,
  onRate,
}) {
  const isUser = message.role === 'user' || message.sender === 'user';
  const isRefused = message.status === 'refused';
  const isError = message.status === 'error';
  const isStreaming = message.isStreaming;

  const botIcon = getBotIcon(botSlug);
  const rating = message.rating; // 'up' | 'down' | null

  const handleThumbClick = (newRating) => {
    if (typeof onRate !== 'function' || !message._id || message._id.startsWith('temp-')) {
      return;
    }
    // Toggle to null if already selected
    const nextVal = rating === newRating ? null : newRating;
    onRate(message._id, nextVal);
  };

  // 1. Refused Message Style (Soft warning card)
  if (isRefused) {
    return (
      <div className="flex items-start space-x-3 my-4 max-w-2xl">
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0 mt-0.5 shadow-sm">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="flex-1 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 shadow-md">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
            <span>Topic Guard Refusal</span>
          </div>
          <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-200/90 whitespace-pre-wrap">
            {message.content}
          </p>
          <div className="mt-3 pt-3 border-t border-amber-200 dark:border-amber-500/20 flex justify-end">
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-200 dark:bg-amber-500/20 hover:bg-amber-300 dark:hover:bg-amber-500/30 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 transition-colors shadow-sm"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Explore All Bots on Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Error Message Style (with Retry button)
  if (isError) {
    return (
      <div className="flex items-start space-x-3 my-4 max-w-2xl">
        <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 flex-shrink-0 mt-0.5">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="flex-1 p-4 rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-500/30 text-red-900 dark:text-red-200 shadow-md">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">
            {message.content || 'Failed to generate a reply. Please try again.'}
          </p>
          {typeof onRetry === 'function' && (
            <div className="mt-3">
              <button
                onClick={onRetry}
                type="button"
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-all shadow-sm"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. User Message Bubble
  if (isUser) {
    return (
      <div className="flex justify-end my-3">
        <div className="flex items-end space-x-2 max-w-[85%] sm:max-w-[75%]">
          <div className="p-3.5 sm:p-4 rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md text-sm leading-relaxed whitespace-pre-wrap selection:bg-white/20">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  // 4. Assistant Message Bubble with Markdown & Thumbs Rating (Requirement 2)
  return (
    <div className="flex items-start space-x-3 my-4 max-w-[95%] sm:max-w-[85%] group">
      {/* Bot Icon */}
      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-lg flex-shrink-0 mt-1 shadow-sm">
        <span>{botIcon}</span>
      </div>

      {/* Bubble Container */}
      <div className="flex-1 flex flex-col space-y-1.5 overflow-hidden">
        <div className="p-4 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm dark:shadow-lg text-sm leading-relaxed overflow-hidden transition-colors">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                const codeString = String(children).replace(/\n$/, '');

                if (!inline && match) {
                  return <CodeBlock language={match[1]} value={codeString} />;
                }
                if (!inline && codeString.includes('\n')) {
                  return <CodeBlock language="text" value={codeString} />;
                }
                return (
                  <code
                    className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 font-mono text-xs border border-slate-200 dark:border-slate-700/60"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              p({ children }) {
                return <p className="mb-2.5 last:mb-0">{children}</p>;
              },
              ul({ children }) {
                return <ul className="list-disc pl-5 mb-2.5 space-y-1">{children}</ul>;
              },
              ol({ children }) {
                return <ol className="list-decimal pl-5 mb-2.5 space-y-1">{children}</ol>;
              },
              a({ href, children }) {
                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline underline-offset-2"
                  >
                    {children}
                  </a>
                );
              },
              blockquote({ children }) {
                return (
                  <blockquote className="border-l-4 border-indigo-500/50 pl-3 italic text-slate-600 dark:text-slate-300 my-2">
                    {children}
                  </blockquote>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>

          {/* Live streaming cursor */}
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-indigo-500 dark:bg-indigo-400 animate-pulse rounded-sm align-middle" />
          )}
        </div>

        {/* Thumbs Up / Down Rating Bar (Requirement 2) */}
        {!isStreaming && message._id && !message._id.startsWith('temp-') && (
          <div className="flex items-center space-x-1 pl-1 text-xs">
            <button
              onClick={() => handleThumbClick('up')}
              type="button"
              className={`p-1.5 rounded-lg border transition-all ${
                rating === 'up'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Thumbs up (Good response)"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleThumbClick('down')}
              type="button"
              className={`p-1.5 rounded-lg border transition-all ${
                rating === 'down'
                  ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Thumbs down (Needs improvement)"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
            {rating && (
              <span className="text-[10px] text-slate-400 pl-1">
                {rating === 'up' ? 'Feedback saved: helpful' : 'Feedback saved: unhelpful'}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
