import { Link } from 'wouter';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';

export function AcessoNegadoPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 pt-16 pb-12 relative overflow-hidden">
      <div className="aurora-bg">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
      </div>

      <GlassCard className="w-[92%] max-w-md p-8 text-center">
        <div className="flex flex-col items-center gap-4 mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500/80 to-orange-500/80 shadow-lg shadow-red-500/20">
            <ShieldOff className="h-8 w-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">
              Erro 403
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground mb-2">
              Acesso Negado
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Você não tem permissão para acessar esta área. Entre em contato com um administrador caso acredite que isso é um engano.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-accent text-primary-foreground font-semibold text-sm transition-all shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Dashboard
        </Link>
      </GlassCard>
    </div>
  );
}
