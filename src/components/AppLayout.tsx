
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Toaster } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const showBackButton = location.pathname !== '/dashboard' && location.pathname !== '/';

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full studio-canvas">
        <AppSidebar />
        <SidebarInset className="min-w-0 flex-1 bg-transparent">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur-xl md:px-8">
            <SidebarTrigger className="h-8 w-8" />
            {showBackButton && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </Button>
            )}
            <div className="flex min-w-0 items-center gap-3 font-display">
              <h1 className="text-lg font-extrabold tracking-tight text-foreground">9FIT</h1>
              <div className="hidden h-4 w-px bg-border sm:block" />
              <span className="hidden text-xs font-sans text-muted-foreground sm:block">Sistema de Gestão de Treinos</span>
            </div>
          </header>
          
          <main className="min-w-0 flex-1 overflow-auto">
            <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
