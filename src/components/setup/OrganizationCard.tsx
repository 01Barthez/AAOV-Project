import React from 'react';
import { Building2, Mail, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/common/FormField';
import type { OrganizationInfo, ValidationError } from '@/types';
import { cn } from '@/lib/utils';

interface OrganizationCardProps {
  organization: OrganizationInfo;
  onUpdate: (field: keyof OrganizationInfo, value: string) => void;
  errors: ValidationError[];
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({
  organization,
  onUpdate,
  errors,
}) => {
  const getError = (field: string) => 
    errors.find(e => e.field === `org.${field}`)?.message;

  return (
    <Card className={cn(
      "glass border-org/20 transition-all duration-300 hover:scale-[1.005]",
      "animate-fade-in"
    )}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-xl text-org">
          <div className="p-2 rounded-lg bg-org/20">
            <Building2 className="w-5 h-5" />
          </div>
          Organisation LOI
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            id="org-name"
            label="Nom de l'organisation"
            value={organization.name}
            onChange={(v) => onUpdate('name', v)}
            placeholder="LOI Company"
            error={getError('name')}
            variant="org"
            icon={<Building2 className="w-4 h-4" />}
          />
          
          <FormField
            id="org-email"
            label="Email de contact"
            value={organization.email}
            onChange={(v) => onUpdate('email', v)}
            type="email"
            placeholder="contact@loi.org"
            error={getError('email')}
            variant="org"
            icon={<Mail className="w-4 h-4" />}
          />
          
          <FormField
            id="org-phone"
            label="Numéro de téléphone"
            value={organization.phone}
            onChange={(v) => onUpdate('phone', v)}
            type="tel"
            placeholder="+33 1 23 45 67 89"
            error={getError('phone')}
            variant="org"
            icon={<Phone className="w-4 h-4" />}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default OrganizationCard;
