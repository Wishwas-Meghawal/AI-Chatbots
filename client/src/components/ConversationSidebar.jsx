import { useState } from 'react';
import {
  Plus,
  MessageSquare,
  X,
  Clock,
  Pencil,
  Trash2,
  Check,
  AlertTriangle,
} from 'lucide-react';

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
  onRename,
  onDelete,
  isLoading = false,
  isOpen = false,
  onClose,
  botName = 'Bot',
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // stores conversation object for confirm modal

  const startRename = (conv, e) => {
    e.stopPropagation();
    setEditingId(conv._id);
    setEditTitle(conv.title || 'New Conversation');
  };

  const saveRename = (convId, e) => {
    if (e) e.stopPropagation();
    if (editTitle.trim() && onRename) {
      onRename(convId, editTitle.trim());
    }
    setEditingId(null);
  };

  const cancelRename = (e) => {
    if (e) e.stopPropagation();
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (deleteTarget && onDelete) {
      onDelete(deleteTarget._id);
    }
    setDeleteTarget(null);
  };

  const content = (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/90 text-slate-800 dark:text-slate-200 w-72 flex-shrink-0 transition-colors">
      {/* Sidebar Header & New Chat Button */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Chat History</span>
          </div>
          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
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

      {/* Conversations List with Skeleton Loaders (Requirement 5) */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="p-2 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-slate-200 dark:bg-slate-900/60 animate-pulse"
              />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40 text-indigo-400" />
            <p>No conversations yet for {botName}.</p>
            <p className="mt-1 text-[11px] text-slate-600">Start a chat or ask a question!</p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv._id === activeId;
            const isEditing = editingId === conv._id;
            const title =
              conv.title && conv.title.trim() !== ''
                ? conv.title
                : 'New Conversation';
            const timeLabel = formatTimestamp(conv.lastMessageAt || conv.createdAt);

            return (
              <div
                key={conv._id}
                onClick={() => {
                  if (!isEditing) {
                    onSelect(conv._id);
                    if (onClose) onClose();
                  }
                }}
                className={`w-full text-left p-2.5 rounded-xl transition-all duration-200 flex flex-col space-y-1 group relative cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/40 text-indigo-950 dark:text-white shadow-sm'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {/* Inline Editing Mode (Requirement 1) */}
                {isEditing ? (
                  <div
                    className="flex items-center space-x-1.5 py-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      autoFocus
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveRename(conv._id, e);
                        if (e.key === 'Escape') cancelRename(e);
                      }}
                      className="flex-1 px-2 py-1 text-xs bg-white dark:bg-slate-900 border border-indigo-500 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                    <button
                      onClick={(e) => saveRename(conv._id, e)}
                      type="button"
                      className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      title="Save"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={cancelRename}
                      type="button"
                      className="p-1 rounded-md text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                      title="Cancel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs font-medium pr-12">
                      <div className="flex items-center space-x-2 truncate">
                        <MessageSquare
                          className={`w-3.5 h-3.5 flex-shrink-0 ${
                            isActive
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                          }`}
                        />
                        <span className="truncate">{title}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 pl-5">
                      <span>{timeLabel}</span>
                    </div>

                    {/* Actions on Hover: Rename & Delete (Requirement 1) */}
                    <div className="absolute right-2 top-2.5 hidden group-hover:flex items-center space-x-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
                      <button
                        onClick={(e) => startRename(conv, e)}
                        type="button"
                        className="p-1 rounded text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                        title="Rename conversation"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(conv);
                        }}
                        type="button"
                        className="p-1 rounded text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                        title="Delete conversation"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-900 text-center text-[11px] text-slate-500">
        <span>Filtered for {botName}</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block h-[calc(100vh-4rem)] sticky top-16">
        {content}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onClose}
          />
          <div className="relative z-10 w-72 h-full shadow-2xl animate-in slide-in-from-left duration-250">
            {content}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Requirement 1) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-red-500">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Delete Conversation?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                "{deleteTarget.title || 'New Conversation'}"
              </strong>
              ? All messages in this conversation will be permanently removed.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                type="button"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                type="button"
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
