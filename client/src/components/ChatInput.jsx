import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function ChatInput({
  onSend,
  disabled = false,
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
    if (disabled || !text.trim()) return;
    onSend(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="relative border-t border-slate-800/80 bg-slate-950/80 p-3 sm:p-4 backdrop-blur-md">
      <div className="max-w-4xl mx-auto flex items-end space-x-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2 shadow-inner focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
        {/* Multiline auto-resizing textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
          placeholder={
            disabled ? 'Please wait for the bot to finish...' : placeholder
          }
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none max-h-40 leading-relaxed disabled:opacity-50"
        />

        {/* Send Action Button */}
        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          type="button"
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 active:scale-95 transition-all flex-shrink-0"
          title="Send message (Enter)"
        >
          {disabled ? (
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </div>

      <div className="max-w-4xl mx-auto flex justify-between items-center text-[11px] text-slate-500 mt-1.5 px-2">
        <span>Press <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">Enter</kbd> to send, <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">Shift + Enter</kbd> for new line</span>
        <span>Topic Guard Active</span>
      </div>
    </div>
  );
}
