import React, { useRef, useState } from 'react';
import { Image, Video, Mic, X, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { MediaAttachment, MediaType } from '@/types';

interface MediaUploaderProps {
  onMediaSelect: (media: MediaAttachment) => void;
  userType: 'user1' | 'user2';
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ onMediaSelect, userType }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const generateId = () => `media_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const url = URL.createObjectURL(file);
    let type: MediaType = 'image';
    let duration: number | undefined;

    if (file.type.startsWith('video/')) {
      type = 'video';
      // Get video duration
      const video = document.createElement('video');
      video.src = url;
      await new Promise<void>(resolve => {
        video.onloadedmetadata = () => {
          duration = video.duration;
          resolve();
        };
      });
    } else if (file.type.startsWith('audio/')) {
      type = 'audio';
      const audio = document.createElement('audio');
      audio.src = url;
      await new Promise<void>(resolve => {
        audio.onloadedmetadata = () => {
          duration = audio.duration;
          resolve();
        };
      });
    }

    const media: MediaAttachment = {
      id: generateId(),
      type,
      url,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      duration,
    };

    setIsUploading(false);
    onMediaSelect(media);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        
        const media: MediaAttachment = {
          id: generateId(),
          type: 'audio',
          url,
          fileName: `audio_${Date.now()}.webm`,
          fileSize: audioBlob.size,
          mimeType: 'audio/webm',
          duration: recordingTime,
        };

        onMediaSelect(media);
        setRecordingTime(0);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const accentColor = userType === 'user1' ? 'text-primary' : 'text-secondary';
  const accentBg = userType === 'user1' ? 'bg-primary/20 hover:bg-primary/30' : 'bg-secondary/20 hover:bg-secondary/30';

  if (isRecording) {
    return (
      <div className="flex items-center gap-3 p-2 rounded-lg bg-destructive/10 border border-destructive/30">
        <div className="w-3 h-3 rounded-full bg-destructive animate-pulse" />
        <span className="text-sm font-mono text-destructive">{formatTime(recordingTime)}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={stopRecording}
          className="ml-auto text-destructive hover:text-destructive hover:bg-destructive/20"
        >
          <X className="w-4 h-4 mr-1" />
          Arrêter
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*,audio/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {isUploading ? (
        <Button variant="ghost" size="icon" disabled>
          <Loader2 className="w-5 h-5 animate-spin" />
        </Button>
      ) : (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn("transition-colors", accentBg)}
            >
              <Upload className={cn("w-5 h-5", accentColor)} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2" side="top" align="start">
            <div className="grid gap-1">
              <Button
                variant="ghost"
                className="justify-start gap-3"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = 'image/*';
                    fileInputRef.current.click();
                  }
                }}
              >
                <Image className="w-4 h-4 text-success" />
                Image
              </Button>
              <Button
                variant="ghost"
                className="justify-start gap-3"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = 'video/*';
                    fileInputRef.current.click();
                  }
                }}
              >
                <Video className="w-4 h-4 text-primary" />
                Vidéo
              </Button>
              <Button
                variant="ghost"
                className="justify-start gap-3"
                onClick={startRecording}
              >
                <Mic className="w-4 h-4 text-secondary" />
                Audio
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

export default MediaUploader;