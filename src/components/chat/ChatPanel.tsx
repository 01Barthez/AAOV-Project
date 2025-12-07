import React, { useRef, useEffect } from 'react';
import { User, Wifi, WifiOff } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import type { Message, UserInfo, MediaAttachment } from '@/types';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  user: UserInfo;
  otherUser: UserInfo;
  messages: Message[];
  onSendMessage: (content: string, media?: MediaAttachment) => void;
  isLoading: boolean;
  userType: 'user1' | 'user2';
  isConnected?: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  user,
  otherUser,
  messages,
  onSendMessage,
  isLoading,
  userType,
  isConnected = true,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const headerBg = userType === 'user1' 
    ? 'bg-gradient-to-r from-primary/20 to-primary/5' 
    : 'bg-gradient-to-r from-secondary/20 to-secondary/5';

  const accentColor = userType === 'user1' ? 'text-primary' : 'text-secondary';
  const glassClass = userType === 'user1' ? 'glass-user1' : 'glass-user2';

  return (
    <div className={cn(
      "flex flex-col h-full rounded-xl overflow-hidden",
      glassClass
    )}>
      {/* Header */}
      <div className={cn("p-4 border-b border-border/50 shrink-0", headerBg)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              userType === 'user1' ? 'bg-primary/20' : 'bg-secondary/20'
            )}>
              <User className={cn("w-5 h-5", accentColor)} />
            </div>
            <div>
              <h3 className={cn("font-semibold", accentColor)}>
                {user.username || 'Utilisateur'}
              </h3>
              <p className="text-xs text-muted-foreground">
                → {otherUser.username || 'Destinataire'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isConnected ? (
              <Wifi className="w-4 h-4 text-success" />
            ) : (
              <WifiOff className="w-4 h-4 text-destructive" />
            )}
            <span className={cn(
              "text-xs px-2 py-1 rounded-full",
              isConnected ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'
            )}>
              {isConnected ? 'Connecté' : 'Déconnecté'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages - Fixed height with scroll */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <p className="text-sm">Aucun message</p>
              <p className="text-xs mt-1">Envoyez un message pour commencer</p>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwnMessage={msg.senderId === user.id}
                userType={userType}
              />
            ))
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input - Fixed at bottom */}
      <div className="shrink-0">
        <MessageInput
          onSend={onSendMessage}
          isLoading={isLoading}
          userType={userType}
          placeholder={`Envoyer à ${otherUser.username || 'destinataire'}...`}
          disabled={!isConnected}
        />
      </div>
    </div>
  );
};

export default ChatPanel;