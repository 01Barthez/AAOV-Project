import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Scale, Heart, Users } from 'lucide-react';
import { mockApi } from '@/services/api/mockApi';
import type { ArchiveEntry } from '@/types';
import { format } from 'date-fns';

export const ArchivesPage: React.FC = () => {
  const navigate = useNavigate();
  const [archives, setArchives] = useState<ArchiveEntry[]>([]);

  useEffect(() => {
    mockApi.getArchives().then(res => res.data && setArchives(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header title="Archives des Preuves" subtitle="Contenus modérés" showBack onBack={() => navigate('/chat')} />
      
      <main className="container mx-auto px-6 py-6">
        <ScrollArea className="h-[calc(100vh-180px)]">
          {archives.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucune archive</p>
          ) : (
            <Accordion type="single" collapsible className="space-y-4">
              {archives.map(entry => (
                <AccordionItem key={entry.id} value={entry.id} className="border border-destructive/30 rounded-lg bg-card px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      <div>
                        <p className="font-medium">{entry.messageLog.senderName}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(entry.createdAt), 'dd/MM/yyyy HH:mm')}</p>
                      </div>
                      <div className="flex gap-2 ml-auto mr-4">
                        {entry.flaggedWords.map(w => <Badge key={w} variant="destructive">{w}</Badge>)}
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pb-4">
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium mb-1">Message original :</p>
                      <p className="text-sm text-muted-foreground">{entry.messageLog.content}</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2"><Scale className="w-4 h-4 text-primary" /><span className="font-medium text-sm">Avertissement légal</span></div>
                        <p className="text-xs text-muted-foreground">{entry.legalWarning}</p>
                      </div>
                      <div className="p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-destructive" /><span className="font-medium text-sm">Sanctions</span></div>
                        <ul className="text-xs text-muted-foreground list-disc list-inside">{entry.sanctions.map((s,i) => <li key={i}>{s}</li>)}</ul>
                      </div>
                      <div className="p-3 border border-success/30 rounded-lg bg-success/5">
                        <div className="flex items-center gap-2 mb-2"><Heart className="w-4 h-4 text-success" /><span className="font-medium text-sm">Conseils pour la victime</span></div>
                        <p className="text-xs text-muted-foreground">{entry.therapyAdviceVictim}</p>
                      </div>
                      <div className="p-3 border border-secondary/30 rounded-lg bg-secondary/5">
                        <div className="flex items-center gap-2 mb-2"><Users className="w-4 h-4 text-secondary" /><span className="font-medium text-sm">Conseils pour le harceleur</span></div>
                        <p className="text-xs text-muted-foreground">{entry.therapyAdviceHarasser}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </ScrollArea>
      </main>
    </div>
  );
};

export default ArchivesPage;