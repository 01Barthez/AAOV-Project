import React, { useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize2, Download, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { MediaAttachment } from '@/types';

interface MediaPreviewProps {
  media: MediaAttachment;
  isBlurred?: boolean;
  compact?: boolean;
}

export const MediaPreview: React.FC<MediaPreviewProps> = ({ 
  media, 
  isBlurred = false,
  compact = false 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showBlurred, setShowBlurred] = useState(isBlurred);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (media.type === 'audio' && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
    if (media.type === 'video' && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) audioRef.current.muted = !isMuted;
    if (videoRef.current) videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (media.type === 'image') {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <div className={cn(
            "relative cursor-pointer group rounded-lg overflow-hidden",
            compact ? "max-w-[200px]" : "max-w-[300px]"
          )}>
            <img
              src={media.url}
              alt={media.fileName}
              className={cn(
                "w-full h-auto rounded-lg transition-all duration-300",
                showBlurred && "blur-xl"
              )}
            />
            {showBlurred && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBlurred(false);
                  }}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Afficher
                </Button>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
              <span className="text-xs text-foreground truncate">{media.fileName}</span>
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-4xl p-0 bg-background/95 backdrop-blur-xl">
          <div className="relative">
            <img
              src={media.url}
              alt={media.fileName}
              className={cn(
                "w-full h-auto max-h-[80vh] object-contain",
                showBlurred && "blur-xl"
              )}
            />
            {showBlurred && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowBlurred(false)}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Afficher le contenu
                </Button>
              </div>
            )}
            <div className="absolute bottom-4 right-4 flex gap-2">
              {!showBlurred && isBlurred && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowBlurred(true)}
                >
                  <EyeOff className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                asChild
              >
                <a href={media.url} download={media.fileName}>
                  <Download className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (media.type === 'video') {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <div className={cn(
            "relative cursor-pointer group rounded-lg overflow-hidden bg-muted",
            compact ? "max-w-[200px]" : "max-w-[300px]"
          )}>
            <video
              ref={videoRef}
              src={media.url}
              className={cn(
                "w-full h-auto rounded-lg",
                showBlurred && "blur-xl"
              )}
              poster={media.thumbnail}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              {showBlurred ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBlurred(false);
                  }}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Afficher
                </Button>
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 text-primary-foreground ml-0.5" />
                </div>
              )}
            </div>
            <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-background/80 rounded text-xs">
              {formatDuration(media.duration)}
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-4xl p-0 bg-background/95 backdrop-blur-xl">
          <div className="relative">
            <video
              src={media.url}
              controls
              autoPlay
              className={cn(
                "w-full h-auto max-h-[80vh]",
                showBlurred && "blur-xl"
              )}
            />
            {showBlurred && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowBlurred(false)}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Afficher le contenu
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (media.type === 'audio') {
    return (
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50",
        compact ? "max-w-[200px]" : "max-w-[280px]"
      )}>
        <audio
          ref={audioRef}
          src={media.url}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={togglePlay}
          className="shrink-0 w-10 h-10 rounded-full bg-primary/20 hover:bg-primary/30"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 text-primary" />
          ) : (
            <Play className="w-5 h-5 text-primary ml-0.5" />
          )}
        </Button>
        <div className="flex-1 min-w-0">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: isPlaying ? '60%' : '0%' }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-muted-foreground">
              {formatDuration(media.duration)}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatFileSize(media.fileSize)}
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleMute}
          className="shrink-0"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-muted-foreground" />
          ) : (
            <Volume2 className="w-4 h-4 text-muted-foreground" />
          )}
        </Button>
      </div>
    );
  }

  return null;
};

export default MediaPreview;