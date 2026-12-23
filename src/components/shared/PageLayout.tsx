/**
 * Layout padrão para páginas do sistema
 * Padroniza estrutura e espaçamentos
 */

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { cn } from '@/lib/utils';

interface PageLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageLayout({ 
  children, 
  title, 
  subtitle, 
  actions, 
  className 
}: PageLayoutProps) {
  return (
    <AppLayout>
      <div className={cn('space-y-8 animate-fade-in', className)}>
        {(title || subtitle || actions) && (
          <div className="studio-page-heading">
            <div className="min-w-0 space-y-2">
              {title && (
                <h1 className="text-2xl font-bold tracking-tight text-foreground font-display md:text-3xl">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2">
                {actions}
              </div>
            )}
          </div>
        )}
        
        <div className="space-y-6">
          {children}
        </div>
      </div>
    </AppLayout>
  );
}

export default PageLayout;