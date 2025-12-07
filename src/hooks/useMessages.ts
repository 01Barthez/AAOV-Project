import { useState, useCallback, useRef, useEffect } from 'react';
import type { Message, SendMessageRequest, MediaAttachment } from '@/types';
import { mockApi } from '@/services/api/mockApi';

interface UseMessagesReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (request: SendMessageRequest, senderName: string, receiverName: string) => Promise<boolean>;
  refreshMessages: (user1Id: string, user2Id: string) => Promise<void>;
  clearError: () => void;
  clearAllMessages: () => Promise<void>;
}

export const useMessages = (): UseMessagesReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const sendMessage = useCallback(async (
    request: SendMessageRequest, 
    senderName: string, 
    receiverName: string
  ): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await mockApi.sendMessage(request, senderName, receiverName);
      
      if (response.success && response.data) {
        const newMessage: Message = {
          id: response.data.messageId,
          senderId: request.senderId,
          receiverId: request.receiverId,
          content: request.content,
          timestamp: new Date(),
          status: response.data.status,
          media: request.media,
          isBlurred: !!response.data.moderationResult,
          moderationResult: response.data.moderationResult,
        };
        
        setMessages(prev => [...prev, newMessage]);
        return true;
      } else {
        setError(response.error || 'Failed to send message');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshMessages = useCallback(async (user1Id: string, user2Id: string): Promise<void> => {
    try {
      const response = await mockApi.getConversation(user1Id, user2Id);
      if (response.success && response.data) {
        setMessages(response.data);
      }
    } catch (err) {
      console.error('Failed to refresh messages:', err);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearAllMessages = useCallback(async (): Promise<void> => {
    await mockApi.clearMessages();
    setMessages([]);
  }, []);

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    refreshMessages,
    clearError,
    clearAllMessages,
  };
};

export default useMessages;