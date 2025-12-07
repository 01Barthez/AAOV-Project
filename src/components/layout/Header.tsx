import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ArrowLeft, RotateCcw, FileText, Archive, BookOpen, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showReset?: boolean;
  onReset?: () => void;
  showNav?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack,
  onBack,
  showReset,
  onReset,
  showNav = true,
}) => {
  return (
    <header className="glass border-b border-border/50 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {showBack && (
              <Button variant="ghost" size="icon" onClick={onBack} className="hover:bg-muted">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary via-foreground to-secondary bg-clip-text text-transparent">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {showNav && (
              <nav className="hidden md:flex items-center gap-1">
                <Button variant="ghost" size="sm" asChild><Link to="/logs" className="gap-2"><FileText className="w-4 h-4" />Logs</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link to="/archives" className="gap-2"><Archive className="w-4 h-4" />Archives</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link to="/blog" className="gap-2"><BookOpen className="w-4 h-4" />Blog</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link to="/contact" className="gap-2"><Mail className="w-4 h-4" />Contact</Link></Button>
              </nav>
            )}
            {showReset && (
              <Button variant="outline" size="sm" onClick={onReset} className="gap-2">
                <RotateCcw className="w-4 h-4" />Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
