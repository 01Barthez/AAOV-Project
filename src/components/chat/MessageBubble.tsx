import React, { useState } from 'react';
import { Check, CheckCheck, Clock, AlertCircle, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { MediaPreview } from './MediaPreview';
import type { Message, MessageStatus } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  userType: 'user1' | 'user2';
}

const StatusIcon: React.FC<{ status: MessageStatus }> = ({ status }) => {
  const icons = {
    pending: <Clock className="w-3 h-3 text-muted-foreground" />,
    sent: <Check className="w-3 h-3 text-muted-foreground" />,
    delivered: <CheckCheck className="w-3 h-3 text-muted-foreground" />,
    read: <CheckCheck className="w-3 h-3 text-primary" />,
    failed: <AlertCircle className="w-3 h-3 text-destructive" />,
  };
  return icons[status] || null;
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwnMessage,
  userType,
}) => {
  const [showModerationInfo, setShowModerationInfo] = useState(false);

  const bubbleStyles = {
    user1: isOwnMessage 
      ? 'bg-primary text-primary-foreground rounded-br-sm' 
      : 'bg-muted text-foreground rounded-bl-sm',
    user2: isOwnMessage 
      ? 'bg-secondary text-secondary-foreground rounded-br-sm' 
      : 'bg-muted text-foreground rounded-bl-sm',
  };

  const hasModeration = message.moderationResult && !message.moderationResult.isApproved;

  return (
    <div
      className={cn(
        "flex animate-slide-up",
        isOwnMessage ? "justify-end" : "justify-start"
      )}
    >
      <div className="max-w-[80%] space-y-2">
        {/* Moderation Warning */}
        {hasModeration && isOwnMessage && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm">
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-destructive">Contenu modéré</p>
              <p className="text-muted-foreground text-xs">
                {message.moderationResult?.explanation}
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowModerationInfo(!showModerationInfo)}
                className="text-xs h-7 px-2 -ml-2"
              >
                {showModerationInfo ? (
                  <>
                    <EyeOff className="w-3 h-3 mr-1" />
                    Masquer les détails
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3 mr-1" />
                    Voir les détails
                  </>
                )}
              </Button>
              {showModerationInfo && message.moderationResult && (
                <div className="mt-2 space-y-2 text-xs border-t border-destructive/20 pt-2">
                  <div>
                    <span className="font-medium">Avertissement légal :</span>
                    <p className="text-muted-foreground mt-0.5">{message.moderationResult.legalWarning}</p>
                  </div>
                  <div>
                    <span className="font-medium">Sanctions possibles :</span>
                    <ul className="list-disc list-inside text-muted-foreground mt-0.5">
                      {message.moderationResult.sanctions?.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={cn(
            "px-4 py-2.5 rounded-2xl shadow-md",
            bubbleStyles[userType],
            message.isBlurred && "border border-destructive/30"
          )}
        >
          {/* Media Content */}
          {message.media && (
            <div className="mb-2">
              <MediaPreview 
                media={message.media} 
                isBlurred={message.isBlurred}
                compact
              />
            </div>
          )}

          {/* Text Content */}
          {message.content && (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}

          {/* Timestamp & Status */}
          <div className={cn(
            "flex items-center gap-1.5 mt-1",
            isOwnMessage ? "justify-end" : "justify-start"
          )}>
            {message.isBlurred && (
              <Tooltip>
                <TooltipTrigger>
                  <AlertTriangle className="w-3 h-3 text-destructive" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Contenu modéré par le système</p>
                </TooltipContent>
              </Tooltip>
            )}
            <span className="text-[10px] opacity-70">
              {format(new Date(message.timestamp), 'HH:mm')}
            </span>
            {isOwnMessage && <StatusIcon status={message.status} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;