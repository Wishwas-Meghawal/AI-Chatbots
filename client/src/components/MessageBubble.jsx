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
  User,
  Bot,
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
    <div className="relative my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/90 text-slate-200">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900 border-b border-slate-800/80 text-xs text-slate-400">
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

export default function MessageBubble({ message, botSlug = '', onRetry }) {
  const isUser = message.role === 'user' || message.sender === 'user';
  const isRefused = message.status === 'refused';
  const isError = message.status === 'error';
  const isStreaming = message.isStreaming;

  const botIcon = getBotIcon(botSlug);

  // 1. Refused Message Style (Soft warning card with link to choose the right bot)
  if (isRefused) {
    return (
      <div className="flex items-start space-x-3 my-4 max-w-2xl">
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5 shadow-sm">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="flex-1 p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-amber-200 shadow-md">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
            <span>Topic Guard Refusal</span>
          </div>
          <p className="text-sm leading-relaxed text-amber-200/90 whitespace-pre-wrap">
            {message.content}
          </p>
          <div className="mt-3 pt-3 border-t border-amber-500/20 flex justify-end">
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-colors shadow-sm"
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
        <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 flex-shrink-0 mt-0.5">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="flex-1 p-4 rounded-2xl bg-red-950/20 border border-red-500/30 text-red-200 shadow-md">
          <p className="text-sm font-medium text-red-300">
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

  // 4. Assistant Message Bubble (Markdown + Code Blocks with Copy)
  return (
    <div className="flex items-start space-x-3 my-4 max-w-[95%] sm:max-w-[85%]">
      {/* Bot Icon */}
      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-lg flex-shrink-0 mt-1 shadow-sm">
        <span>{botIcon}</span>
      </div>

      {/* Bubble Container */}
      <div className="flex-1 p-4 rounded-2xl rounded-tl-sm bg-slate-900/80 border border-slate-800 text-slate-100 shadow-lg backdrop-blur-sm text-sm leading-relaxed overflow-hidden">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Render custom CodeBlock for code fences with copy button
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
                  className="px-1.5 py-0.5 rounded-md bg-slate-800 text-indigo-300 font-mono text-xs border border-slate-700/60"
                  {...props}
                >
                  {children}
                </code>
              );
            },
            // Clean paragraph spacing
            p({ children }) {
              return <p className="mb-2.5 last:mb-0">{children}</p>;
            },
            // Clean lists
            ul({ children }) {
              return <ul className="list-disc pl-5 mb-2.5 space-y-1">{children}</ul>;
            },
            ol({ children }) {
              return <ol className="list-decimal pl-5 mb-2.5 space-y-1">{children}</ol>;
            },
            // Clean links
            a({ href, children }) {
              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
                >
                  {children}
                </a>
              );
            },
            // Blockquote
            blockquote({ children }) {
              return (
                <blockquote className="border-l-4 border-indigo-500/50 pl-3 italic text-slate-300 my-2">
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
          <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse rounded-sm align-middle" />
        )}
      </div>
    </div>
  );
}
