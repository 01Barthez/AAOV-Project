import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MediaUploader } from './MediaUploader';
import { MediaPreview } from './MediaPreview';
import { cn } from '@/lib/utils';
import type { MediaAttachment } from '@/types';

interface MessageInputProps {
  onSend: (content: string, media?: MediaAttachment) => void;
  isLoading: boolean;
  userType: 'user1' | 'user2';
  placeholder?: string;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  isLoading,
  userType,
  placeholder = 'Tapez votre message...',
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaAttachment | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((message.trim() || selectedMedia) && !isLoading && !disabled) {
      onSend(message.trim(), selectedMedia || undefined);
      setMessage('');
      setSelectedMedia(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const borderColor = userType === 'user1' ? 'border-primary/30' : 'border-secondary/30';
  const focusBorder = userType === 'user1' ? 'focus-within:border-primary' : 'focus-within:border-secondary';

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-border/50 bg-card/50 space-y-3">
      {/* Media Preview */}
      {selectedMedia && (
        <div className="relative inline-block">
          <MediaPreview media={selectedMedia} compact />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
            onClick={() => setSelectedMedia(null)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Input Area */}
      <div className={cn(
        "flex items-end gap-2 p-2 rounded-xl border bg-muted/30 transition-colors",
        borderColor,
        focusBorder
      )}>
        {/* Media Upload Button */}
        <MediaUploader 
          onMediaSelect={setSelectedMedia}
          userType={userType}
        />

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className={cn(
            "flex-1 bg-transparent border-none resize-none outline-none text-sm",
            "placeholder:text-muted-foreground/50 min-h-[40px] max-h-[120px] py-2 px-2"
          )}
          rows={1}
        />

        {/* Send Button */}
        <Button
          type="submit"
          size="icon"
          variant={userType}
          disabled={(!message.trim() && !selectedMedia) || isLoading || disabled}
          className="shrink-0 transition-transform hover:scale-105 active:scale-95"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </form>
  );
};

export default MessageInput;