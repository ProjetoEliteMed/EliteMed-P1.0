import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Stethoscope, Camera, User, Phone, MapPin, Map, CreditCard, Calendar, Mail, Lock } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';

export function RegisterPage() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setLocation('/dashboard');
    }, 1000);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 pt-24 pb-12 relative overflow-hidden">
      {/* Aurora Background */}
      <div className="aurora-bg">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
      </div>

      <GlassCard className="w-[92%] max-w-3xl p-6 md:p-10">
        <div className="flex flex-col items-center mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-1">
            Cadastre-se no EliteMed
          </h1>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
            Junte-se à elite médica
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Perfil (Avatar) */}
          <div className="flex justify-center">
            <div className="relative group cursor-pointer" data-testid="button-upload-avatar">
              <div className="w-24 h-24 rounded-full bg-black/5 dark:bg-white/5 border-2 border-dashed border-primary/50 flex items-center justify-center overflow-hidden group-hover:border-accent transition-colors">
                <User className="h-10 w-10 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                <Camera className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 1 - Dados Pessoais */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-2 border-b border-primary/20 pb-2">
                Dados Pessoais
              </h3>
              
              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">Nome Completo</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="text" required placeholder="Dr. João Silva"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">CPF</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="text" required placeholder="000.000.000-00"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">Telefone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="tel" required placeholder="(00) 00000-0000"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 relative">
                  <label className="text-xs font-semibold text-foreground/80 pl-1">Cidade</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="text" required placeholder="São Paulo"
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                    />
                  </div>
                </div>
                <div className="space-y-1 relative">
                  <label className="text-xs font-semibold text-foreground/80 pl-1">Estado</label>
                  <div className="relative">
                    <Map className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="text" required placeholder="SP" maxLength={2}
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">Data de Nascimento</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="date" required
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all text-foreground text-sm font-medium [color-scheme:light] dark:[color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2 - Dados de Acesso */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-2 border-b border-primary/20 pb-2">
                Dados de Acesso
              </h3>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="email" required placeholder="dr.nome@exemplo.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">Senha</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="password" required placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1 relative">
                <label className="text-xs font-semibold text-foreground/80 pl-1">Confirmação de Senha</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="password" required placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                  />
                </div>
              </div>
              
              <div className="mt-8 pt-4">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input type="checkbox" required className="peer sr-only" />
                  <div className="w-5 h-5 mt-0.5 shrink-0 rounded border-2 border-muted-foreground/40 peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center transition-colors">
                    <svg className="w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors leading-tight">
                    Li e aceito os Termos de Uso e Políticas de Privacidade da plataforma EliteMed.
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-black/5 dark:border-white/5">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-primary hover:bg-accent text-primary-foreground font-bold text-base transition-all shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
              data-testid="button-register"
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Finalizar Cadastro'
              )}
            </button>
            
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Já tem conta?{' '}
              <Link href="/" className="font-semibold text-primary hover:text-accent transition-colors" data-testid="link-login">
                Entrar
              </Link>
            </p>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
