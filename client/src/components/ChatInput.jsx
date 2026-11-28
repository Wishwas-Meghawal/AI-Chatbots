import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Square } from 'lucide-react';

export default function ChatInput({
  onSend,
  onStop,
  disabled = false,
  isGenerating = false,
  placeholder = 'Type your question...',
}) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea height to fit content up to 160px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        160
      )}px`;
    }
  }, [text]);

  const handleKeyDown = (e) => {
    // Enter to send, Shift+Enter for newline
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (disabled || isGenerating || !text.trim()) return;
    onSend(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="relative border-t border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 p-3 sm:p-4 backdrop-blur-md transition-colors">
      {/* "Stop generating" button during streaming (Requirement 4) */}
      {isGenerating && (
        <div className="max-w-4xl mx-auto flex justify-center mb-2.5 animate-in fade-in zoom-in-95 duration-150">
          <button
            onClick={onStop}
            type="button"
            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-500/40 shadow-md transition-all active:scale-95"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Stop generating</span>
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto flex items-end space-x-2 bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-800 rounded-2xl p-2 shadow-inner focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
        {/* Multiline auto-resizing textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isGenerating}
          rows={1}
          placeholder={
            isGenerating
              ? 'Bot is generating response...'
              : disabled
              ? 'Please wait...'
              : placeholder
          }
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none max-h-40 leading-relaxed disabled:opacity-50"
        />

        {/* Send Action Button */}
        <button
          onClick={handleSend}
          disabled={disabled || isGenerating || !text.trim()}
          type="button"
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 active:scale-95 transition-all flex-shrink-0"
          title="Send message (Enter)"
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </div>

      <div className="max-w-4xl mx-auto flex justify-between items-center text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 px-2">
        <span>
          Press <kbd className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-400">Enter</kbd> to send, <kbd className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-400">Shift + Enter</kbd> for new line
        </span>
        <span>Topic Guard Active</span>
      </div>
    </div>
  );
}
