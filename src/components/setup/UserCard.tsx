import React from 'react';
import { User, Phone, Mail, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/common/FormField';
import type { UserInfo, ValidationError } from '@/types';
import { cn } from '@/lib/utils';

interface UserCardProps {
  user: UserInfo;
  userNumber: 1 | 2;
  onUpdate: (field: keyof UserInfo, value: string) => void;
  errors: ValidationError[];
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  userNumber,
  onUpdate,
  errors,
}) => {
  const variant = userNumber === 1 ? 'user1' : 'user2';
  const prefix = `user${userNumber}`;
  
  const getError = (field: string) => 
    errors.find(e => e.field === `${prefix}.${field}`)?.message;

  const titleGradient = userNumber === 1 
    ? 'text-gradient-user1' 
    : 'text-gradient-user2';

  const glowClass = userNumber === 1 ? 'glow-user1' : 'glow-user2';
  const glassClass = userNumber === 1 ? 'glass-user1' : 'glass-user2';

  return (
    <Card className={cn(
      "transition-all duration-300 hover:scale-[1.01]",
      glassClass,
      "animate-fade-in"
    )}>
      <CardHeader className="pb-4">
        <CardTitle className={cn("flex items-center gap-3 text-xl", titleGradient)}>
          <div className={cn(
            "p-2 rounded-lg",
            userNumber === 1 ? "bg-primary/20" : "bg-secondary/20"
          )}>
            <User className="w-5 h-5" />
          </div>
          Utilisateur {userNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          id={`${prefix}-username`}
          label="Nom d'utilisateur"
          value={user.username}
          onChange={(v) => onUpdate('username', v)}
          placeholder="john_doe"
          error={getError('username')}
          variant={variant}
          icon={<User className="w-4 h-4" />}
        />
        
        <FormField
          id={`${prefix}-phone`}
          label="Numéro de téléphone"
          value={user.phone}
          onChange={(v) => onUpdate('phone', v)}
          type="tel"
          placeholder="+33 6 12 34 56 78"
          error={getError('phone')}
          variant={variant}
          icon={<Phone className="w-4 h-4" />}
        />
        
        <FormField
          id={`${prefix}-email`}
          label="Adresse email"
          value={user.email}
          onChange={(v) => onUpdate('email', v)}
          type="email"
          placeholder="john@example.com"
          error={getError('email')}
          variant={variant}
          icon={<Mail className="w-4 h-4" />}
        />

        <div className="pt-3 border-t border-border/50">
          <p className={cn(
            "text-xs uppercase tracking-wider mb-3 flex items-center gap-2",
            userNumber === 1 ? "text-primary/70" : "text-secondary/70"
          )}>
            <Shield className="w-3 h-3" />
            Contrôle Parental
          </p>
          
          <div className="space-y-4">
            <FormField
              id={`${prefix}-tutorName`}
              label="Nom du tuteur"
              value={user.tutorName}
              onChange={(v) => onUpdate('tutorName', v)}
              placeholder="Parent Name"
              error={getError('tutorName')}
              variant={variant}
            />
            
            <FormField
              id={`${prefix}-tutorEmail`}
              label="Email du tuteur"
              value={user.tutorEmail}
              onChange={(v) => onUpdate('tutorEmail', v)}
              type="email"
              placeholder="parent@example.com"
              error={getError('tutorEmail')}
              variant={variant}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserCard;
