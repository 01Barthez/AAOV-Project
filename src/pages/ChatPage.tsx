import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, RefreshCw } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { Button } from '@/components/ui/button';
import { useMessages } from '@/hooks/useMessages';
import { toast } from '@/hooks/use-toast';
import type { SessionConfig, MediaAttachment } from '@/types';

interface ChatPageProps {
  config: SessionConfig | null;
}

export const ChatPage: React.FC<ChatPageProps> = ({ config }) => {
  const navigate = useNavigate();
  const { messages, isLoading, error, sendMessage, clearAllMessages, refreshMessages } = useMessages();
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    if (!config) {
      navigate('/');
    }
  }, [config, navigate]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur d'envoi",
        description: error,
        variant: "destructive",
      });
    }
  }, [error]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.95) {
        setIsConnected(prev => !prev);
        setTimeout(() => setIsConnected(true), 2000);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!config) {
    return null;
  }

  const handleSendFromUser1 = async (content: string, media?: MediaAttachment) => {
    await sendMessage(
      { senderId: config.user1.id, receiverId: config.user2.id, content, media },
      config.user1.username,
      config.user2.username
    );
  };

  const handleSendFromUser2 = async (content: string, media?: MediaAttachment) => {
    await sendMessage(
      { senderId: config.user2.id, receiverId: config.user1.id, content, media },
      config.user2.username,
      config.user1.username
    );
  };

  const handleClearMessages = async () => {
    await clearAllMessages();
    toast({ title: "Messages supprimés", description: "Tous les messages ont été effacés" });
  };

  const handleRefresh = async () => {
    await refreshMessages(config.user1.id, config.user2.id);
    toast({ title: "Actualisé", description: "Les messages ont été rechargés" });
  };

  const user1Messages = messages.filter(
    m => m.senderId === config.user1.id || m.receiverId === config.user1.id
  );
  const user2Messages = messages.filter(
    m => m.senderId === config.user2.id || m.receiverId === config.user2.id
  );

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <Header 
        title="API Chat Tester" 
        subtitle={`${config.organization.name} - Session active`}
        showBack
        onBack={() => navigate('/')}
      />

      <div className="container mx-auto px-6 py-3 flex items-center justify-between border-b border-border/30 shrink-0">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-mono bg-muted/50 px-2 py-1 rounded">
            {messages.length} message{messages.length !== 1 ? 's' : ''}
          </span>
          <span>•</span>
          <span>{config.organization.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleRefresh} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Actualiser
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearMessages}
            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
            Effacer tout
          </Button>
        </div>
      </div>
      
      <main className="flex-1 container mx-auto px-6 py-6 min-h-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          <ChatPanel
            user={config.user1}
            otherUser={config.user2}
            messages={user1Messages}
            onSendMessage={handleSendFromUser1}
            isLoading={isLoading}
            userType="user1"
            isConnected={isConnected}
          />
          <ChatPanel
            user={config.user2}
            otherUser={config.user1}
            messages={user2Messages}
            onSendMessage={handleSendFromUser2}
            isLoading={isLoading}
            userType="user2"
            isConnected={isConnected}
          />
        </div>
      </main>
    </div>
  );
};

export default ChatPage;