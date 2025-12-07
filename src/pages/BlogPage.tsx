import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Search, Clock, ArrowRight, ChevronRight } from 'lucide-react';
import { mockApi } from '@/services/api/mockApi';
import type { BlogArticle, BlogCategory } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const categoryLabels: Record<BlogCategory, string> = { api: 'API', integration: 'Intégration', guide: 'Guide', faq: 'FAQ', security: 'Sécurité', updates: 'Mises à jour' };
const categoryColors: Record<BlogCategory, string> = { api: 'bg-primary/20 text-primary', integration: 'bg-success/20 text-success', guide: 'bg-secondary/20 text-secondary', faq: 'bg-org/20 text-org', security: 'bg-destructive/20 text-destructive', updates: 'bg-muted text-muted-foreground' };

const faqs = [
  { q: "Comment fonctionne la modération ?", a: "Notre IA analyse chaque message en temps réel pour détecter les contenus inappropriés, le harcèlement et les menaces." },
  { q: "L'API est-elle compatible avec WhatsApp ?", a: "Oui, notre API s'intègre facilement avec WhatsApp Business API via des webhooks sécurisés." },
  { q: "Les données sont-elles sécurisées ?", a: "Toutes les données sont chiffrées et nous respectons le RGPD et les normes de protection des mineurs." },
  { q: "Quel est le coût du service ?", a: "Nous proposons différents plans adaptés à vos besoins. Contactez-nous pour un devis personnalisé." },
];

export const BlogPage: React.FC = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BlogCategory | 'all'>('all');

  useEffect(() => {
    mockApi.getBlogArticles().then(res => res.data && setArticles(res.data));
  }, []);

  if (slug) {
    const article = articles.find(a => a.slug === slug);
    if (!article) return <div className="min-h-screen bg-background flex items-center justify-center">Chargement...</div>;
    return (
      <div className="min-h-screen bg-background">
        <Header title={article.title} showBack onBack={() => navigate('/blog')} />
        <main className="container mx-auto px-6 py-8 max-w-3xl">
          <img src={article.coverImage} alt={article.title} className="w-full h-64 object-cover rounded-xl mb-6" />
          <div className="flex items-center gap-4 mb-4">
            <Badge className={categoryColors[article.category]}>{categoryLabels[article.category]}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="w-4 h-4" />{article.readTime} min</span>
          </div>
          <p className="text-lg text-muted-foreground mb-8">{article.excerpt}</p>
          <div className="prose prose-invert max-w-none">{article.content}</div>
        </main>
      </div>
    );
  }

  const filtered = articles.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'all' || a.category === category;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header title="Blog & Ressources" subtitle="Guides, FAQ et actualités" showBack onBack={() => navigate('/')} />
      <main className="container mx-auto px-6 py-6">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge variant={category === 'all' ? 'default' : 'outline'} className="cursor-pointer" onClick={() => setCategory('all')}>Tous</Badge>
            {Object.entries(categoryLabels).map(([k, v]) => (
              <Badge key={k} variant={category === k ? 'default' : 'outline'} className="cursor-pointer" onClick={() => setCategory(k as BlogCategory)}>{v}</Badge>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filtered.map(article => (
            <Card key={article.id} className="overflow-hidden hover:border-primary/50 transition-colors cursor-pointer group" onClick={() => navigate(`/blog/${article.slug}`)}>
              <img src={article.coverImage} alt={article.title} className="w-full h-40 object-cover group-hover:scale-105 transition-transform" />
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className={categoryColors[article.category]}>{categoryLabels[article.category]}</Badge>
                  <span className="text-xs text-muted-foreground">{article.readTime} min</span>
                </div>
                <CardTitle className="text-lg group-hover:text-primary transition-colors">{article.title}</CardTitle>
                <CardDescription className="line-clamp-2">{article.excerpt}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Questions Fréquentes</h2>
          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border rounded-lg px-4">
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className="p-8 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-center">
          <h2 className="text-2xl font-bold mb-2">Prêt à protéger vos utilisateurs ?</h2>
          <p className="text-muted-foreground mb-6">Intégrez notre API en quelques minutes et offrez un environnement sûr.</p>
          <Button size="lg" onClick={() => navigate('/contact')} className="gap-2">Nous contacter <ArrowRight className="w-4 h-4" /></Button>
        </section>
      </main>
    </div>
  );
};

export default BlogPage;