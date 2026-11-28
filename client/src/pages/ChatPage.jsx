import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { botService } from '../services/botService';
import { useChat } from '../hooks/useChat';
import { useSocket } from '../hooks/useSocket';
import ConversationSidebar from '../components/ConversationSidebar';
import ChatWindow from '../components/ChatWindow';

export default function ChatPage() {
  const { slug } = useParams();
  const [bot, setBot] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Socket connection state
  const { isConnected } = useSocket();

  // Chat orchestration hook
  const {
    conversations,
    currentConversation,
    messages,
    isTyping,
    isGenerating,
    chatError,
    selectConversation,
    startNewChat,
    sendMessage,
    retryLastMessage,
  } = useChat(slug);

  // Load bot details
  useEffect(() => {
    let mounted = true;
    const loadBot = async () => {
      try {
        const found = await botService.getBotBySlug(slug);
        if (mounted) setBot(found);
      } catch (e) {
        // Fallback display
      }
    };
    loadBot();
    return () => {
      mounted = false;
    };
  }, [slug]);

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-950 overflow-hidden">
      {/* 1. Left Conversation Sidebar (Desktop sticky / Mobile slide-in drawer) */}
      <ConversationSidebar
        conversations={conversations}
        activeId={currentConversation?._id}
        onSelect={selectConversation}
        onNewChat={startNewChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        botName={bot?.name || slug}
      />

      {/* 2. Main Chat Area */}
      <ChatWindow
        bot={bot}
        botSlug={slug}
        messages={messages}
        isTyping={isTyping}
        isGenerating={isGenerating}
        chatError={chatError}
        onSendMessage={sendMessage}
        onRetry={retryLastMessage}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        isConnected={isConnected}
      />
    </div>
  );
}
