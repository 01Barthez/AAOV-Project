import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { UserCard } from '@/components/setup/UserCard';
import { OrganizationCard } from '@/components/setup/OrganizationCard';
import { Button } from '@/components/ui/button';
import { useSessionConfig } from '@/hooks/useSessionConfig';
import { mockApi } from '@/services/api/mockApi';
import { toast } from '@/hooks/use-toast';
import type { SessionConfig } from '@/types';

interface SetupPageProps {
  onConfigComplete: (config: SessionConfig) => void;
}

export const SetupPage: React.FC<SetupPageProps> = ({ onConfigComplete }) => {
  const navigate = useNavigate();
  const [isValidating, setIsValidating] = useState(false);
  const {
    config,
    errors,
    updateUser1,
    updateUser2,
    updateOrganization,
    validate,
    reset,
  } = useSessionConfig();

  const handleSubmit = async () => {
    if (!validate()) {
      toast({
        title: "Erreur de validation",
        description: "Veuillez corriger les champs en erreur",
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);
    
    try {
      // Simulate API validation
      const orgValidation = await mockApi.validateOrganization(config.organization);
      const healthCheck = await mockApi.healthCheck();

      if (!orgValidation.success || !healthCheck.success) {
        throw new Error('Validation failed');
      }

      toast({
        title: "Configuration validée",
        description: "Redirection vers l'interface de chat...",
      });

      onConfigComplete(config);
      navigate('/chat');
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de valider la configuration",
        variant: "destructive",
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        title="API Chat Tester" 
        subtitle="Configuration de la session"
        showReset
        onReset={reset}
      />
      
      <main className="container mx-auto px-6 py-8 max-w-6xl">
        {/* Users Section */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-muted-foreground mb-6 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">1</span>
            Informations des utilisateurs
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UserCard
              user={config.user1}
              userNumber={1}
              onUpdate={updateUser1}
              errors={errors}
            />
            <UserCard
              user={config.user2}
              userNumber={2}
              onUpdate={updateUser2}
              errors={errors}
            />
          </div>
        </section>

        {/* Organization Section */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-muted-foreground mb-6 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">2</span>
            Organisation commune
          </h2>
          <OrganizationCard
            organization={config.organization}
            onUpdate={updateOrganization}
            errors={errors}
          />
        </section>

        {/* Submit Section */}
        <section className="flex flex-col items-center gap-4 pt-6 border-t border-border/50">
          <Button
            onClick={handleSubmit}
            disabled={isValidating}
            size="lg"
            className="min-w-[200px] gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
          >
            {isValidating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Validation...
              </>
            ) : (
              <>
                Valider et continuer
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground text-center max-w-md">
            En validant, vous accéderez à l'interface de test de chat pour simuler 
            les échanges entre les deux utilisateurs.
          </p>
        </section>
      </main>
    </div>
  );
};

export default SetupPage;
