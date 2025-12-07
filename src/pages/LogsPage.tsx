import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Filter, CheckCircle, AlertTriangle, XCircle, Image, Video, Mic } from 'lucide-react';
import { mockApi } from '@/services/api/mockApi';
import type { MessageLog } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export const LogsPage: React.FC = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'approved' | 'flagged'>('all');

  useEffect(() => {
    mockApi.getMessageLogs().then(res => res.data && setLogs(res.data));
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.content.toLowerCase().includes(search.toLowerCase()) ||
                         log.senderName.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || log.status === filter;
    return matchesSearch && matchesFilter;
  });

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'approved') return <CheckCircle className="w-4 h-4 text-success" />;
    if (status === 'flagged') return <AlertTriangle className="w-4 h-4 text-destructive" />;
    return <XCircle className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header title="Logs des Messages" subtitle="Historique complet" showBack onBack={() => navigate('/chat')} />
      
      <main className="container mx-auto px-6 py-6">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
          <div className="flex gap-2">
            {['all', 'approved', 'flagged'].map(f => (
              <Badge key={f} variant={filter === f ? 'default' : 'outline'} className="cursor-pointer" onClick={() => setFilter(f as any)}>
                {f === 'all' ? 'Tous' : f === 'approved' ? 'Approuvés' : 'Signalés'}
              </Badge>
            ))}
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="space-y-3">
            {filteredLogs.map(log => (
              <div key={log.id} className={cn("p-4 rounded-lg border", log.status === 'flagged' ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-card')}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <StatusIcon status={log.status} />
                    <div>
                      <p className="font-medium">{log.senderName} → {log.receiverName}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss')}</p>
                    </div>
                  </div>
                  {log.mediaType && (
                    <Badge variant="outline">
                      {log.mediaType === 'image' && <Image className="w-3 h-3 mr-1" />}
                      {log.mediaType === 'video' && <Video className="w-3 h-3 mr-1" />}
                      {log.mediaType === 'audio' && <Mic className="w-3 h-3 mr-1" />}
                      {log.mediaType}
                    </Badge>
                  )}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{log.content}</p>
                {log.moderationResult && (
                  <p className="mt-2 text-xs text-destructive">{log.moderationResult.explanation}</p>
                )}
              </div>
            ))}
            {filteredLogs.length === 0 && <p className="text-center text-muted-foreground py-8">Aucun log trouvé</p>}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
};

export default LogsPage;