import { Plus, MessageSquare, X, Calendar, Clock } from 'lucide-react';

function formatTimestamp(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function ConversationSidebar({
  conversations = [],
  activeId = null,
  onSelect,
  onNewChat,
  isOpen = false,
  onClose,
  botName = 'Bot',
}) {
  const content = (
    <div className="flex flex-col h-full bg-slate-950/95 border-r border-slate-800/90 text-slate-200 w-72 flex-shrink-0">
      {/* Sidebar Header & New Chat Button */}
      <div className="p-4 border-b border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Chat History</span>
          </div>
          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => {
            onNewChat();
            if (onClose) onClose();
          }}
          type="button"
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white shadow-md shadow-indigo-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40 text-indigo-400" />
            <p>No conversations yet for {botName}.</p>
            <p className="mt-1 text-[11px] text-slate-600">Start a chat or ask a question!</p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv._id === activeId;
            const title =
              conv.title && conv.title.trim() !== ''
                ? conv.title
                : 'New Conversation';
            const timeLabel = formatTimestamp(conv.lastMessageAt || conv.createdAt);

            return (
              <button
                key={conv._id}
                onClick={() => {
                  onSelect(conv._id);
                  if (onClose) onClose();
                }}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex flex-col space-y-1 group ${
                  isActive
                    ? 'bg-indigo-600/15 border border-indigo-500/40 text-white'
                    : 'hover:bg-slate-900 border border-transparent text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center space-x-2 truncate pr-2">
                    <MessageSquare
                      className={`w-3.5 h-3.5 flex-shrink-0 ${
                        isActive
                          ? 'text-indigo-400'
                          : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    />
                    <span className="truncate">{title}</span>
                  </div>
                  {timeLabel && (
                    <span className="text-[10px] text-slate-500 flex-shrink-0">
                      {timeLabel}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-900 text-center text-[11px] text-slate-500">
        <span>Filtered for {botName}</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Always visible on md and up) */}
      <aside className="hidden md:block h-[calc(100vh-4rem)] sticky top-16">
        {content}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Overlay Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onClose}
          />
          {/* Drawer Body */}
          <div className="relative z-10 w-72 h-full shadow-2xl animate-in slide-in-from-left duration-250">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
