/**
 * Componente de estado vazio padronizado
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  return (
    <Card className={cn('text-center', className)}>
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 space-y-5">
        {Icon && (
          <div className="w-14 h-14 mx-auto border border-border/70 bg-surface-inset rounded-2xl flex items-center justify-center">
            <Icon className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
        
        <div className="space-y-2">
          <h3 className="text-lg font-display font-semibold text-foreground">
            {title}
          </h3>
          {description && (
            <p className="text-sm leading-relaxed text-muted-foreground max-w-md">
              {description}
            </p>
          )}
        </div>
        
        {action && (
          <Button onClick={action.onClick} className="mt-4">
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default EmptyState;