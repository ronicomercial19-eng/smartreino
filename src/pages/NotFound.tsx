import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center studio-canvas">
      <div className="text-center">
        <h1 className="text-7xl font-mono font-medium text-primary mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-4">Página não encontrada</p>
        <a href="/" className="text-primary underline-offset-4 hover:underline">
          Voltar ao início
        </a>
      </div>
    </div>
  );
};

export default NotFound;
