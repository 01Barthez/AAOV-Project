import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Linkedin, MapPin, Send, Loader2 } from 'lucide-react';
import { mockApi } from '@/services/api/mockApi';
import { toast } from '@/hooks/use-toast';
import type { TeamMember } from '@/types';

export const ContactPage: React.FC = () => {
  const navigate = useNavigate();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    mockApi.getTeamMembers().then(res => res.data && setTeam(res.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const res = await mockApi.submitContactForm(form);
    setIsSubmitting(false);
    if (res.success) {
      toast({ title: "Message envoyé", description: "Nous vous répondrons rapidement." });
      setForm({ name: '', email: '', subject: '', message: '' });
    } else {
      toast({ title: "Erreur", description: res.error, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header title="Contact" subtitle="Notre équipe" showBack onBack={() => navigate('/')} />
      
      <main className="container mx-auto px-6 py-8">
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Notre Équipe</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map(member => (
              <Card key={member.id} className="overflow-hidden hover:border-primary/50 transition-colors">
                <img src={member.avatar} alt={member.name} className="w-full h-48 object-cover" />
                <CardContent className="p-4">
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-primary mb-2">{member.role}</p>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{member.bio}</p>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <a href={`mailto:${member.email}`} className="hover:text-primary"><Mail className="w-4 h-4" /></a>
                    <a href={`tel:${member.phone}`} className="hover:text-primary"><Phone className="w-4 h-4" /></a>
                    <a href={member.linkedIn} target="_blank" className="hover:text-primary"><Linkedin className="w-4 h-4" /></a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="grid lg:grid-cols-2 gap-8">
          <section>
            <h2 className="text-2xl font-bold mb-6">Envoyez-nous un message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input placeholder="Votre nom" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <Input type="email" placeholder="Votre email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              <Input placeholder="Sujet" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required />
              <Textarea placeholder="Votre message..." value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={5} required />
              <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Envoyer
              </Button>
            </form>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Nous trouver</h2>
            <div className="rounded-xl overflow-hidden h-64 bg-muted mb-4">
              <iframe 
                src="https://www.openstreetmap.org/export/embed.html?bbox=2.3,48.85,2.36,48.87&layer=mapnik" 
                width="100%" 
                height="100%" 
                className="border-0"
              />
            </div>
            <div className="flex items-start gap-3 text-muted-foreground">
              <MapPin className="w-5 h-5 shrink-0" />
              <p>123 Avenue de la République, 75011 Paris, France</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default ContactPage;