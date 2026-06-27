import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/profile';

interface Props {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
  const { isAuthenticated, loading, profile, profileLoading } = useAuth();
  const [, setLocation] = useLocation();

  const isFullyLoaded = !loading && !profileLoading;

  useEffect(() => {
    if (!isFullyLoaded) return;

    // Não autenticado → redireciona para login
    if (!isAuthenticated) {
      setLocation('/');
      return;
    }

    // Requer role específica e o perfil já carregou → verifica permissão
    if (allowedRoles && allowedRoles.length > 0 && profile) {
      if (!allowedRoles.includes(profile.role)) {
        setLocation('/403');
      }
    }
  }, [isFullyLoaded, isAuthenticated, profile, allowedRoles, setLocation]);

  // Spinner enquanto auth ou perfil carrega
  if (!isFullyLoaded) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 border-2 border-[#00F3E3]/30 border-t-[#00F3E3] rounded-full animate-spin" />
          <p className="text-sm font-semibold text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  // Aguarda perfil antes de renderizar rotas com restrição de role
  if (allowedRoles && allowedRoles.length > 0) {
    if (!profile) return null;
    if (!allowedRoles.includes(profile.role)) return null;
  }

  return <>{children}</>;
}
