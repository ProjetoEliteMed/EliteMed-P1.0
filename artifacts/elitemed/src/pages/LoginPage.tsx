import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Activity, Stethoscope, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { GlassCard } from '@/components/GlassCard';
import { signInWithEmail, signInWithGoogle } from '@/lib/auth';

export function LoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading]         = useState(false);
  const [isGoogleLoading, setGoogleLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const { error: authError } = await signInWithEmail(email, password);

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos.'
          : authError.message === 'Email not confirmed'
          ? 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
          : authError.message
      );
      setIsLoading(false);
      return;
    }

    setLocation('/dashboard');
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    const { error: authError } = await signInWithGoogle();
    if (authError) {
      setError(authError.message);
      setGoogleLoading(false);
    }
    // Se não houver erro, o Supabase redireciona automaticamente para Google
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 pt-16 pb-12 relative overflow-hidden">
      {/* Aurora Background */}
      <div className="aurora-bg">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
      </div>

      <GlassCard className="w-[92%] max-w-md p-8">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
            <Stethoscope className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-1">
            EliteMed
          </h1>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
            Formando médicos de elite
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 mb-5 p-3 rounded-xl bg-red-500/10 border border-red-400/20 text-red-400 text-sm font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1 relative">
            <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider pl-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dr.nome@exemplo.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent dark:focus:bg-transparent focus:ring-1 focus:ring-accent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                data-testid="input-email"
              />
            </div>
          </div>

          <div className="space-y-1 relative">
            <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider pl-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-accent focus:bg-transparent dark:focus:bg-transparent focus:ring-1 focus:ring-accent outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium"
                data-testid="input-password"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" className="peer sr-only" />
              <div className="w-4 h-4 rounded border border-muted-foreground/40 peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center transition-colors">
                <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                Lembrar de mim
              </span>
            </label>
            <Link href="/recuperar-senha" className="text-xs font-semibold text-primary hover:text-accent transition-colors">
              Esqueci minha senha
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full h-11 rounded-xl bg-primary hover:bg-accent text-primary-foreground font-semibold text-sm transition-all shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
            data-testid="button-login"
          >
            {isLoading ? (
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Entrar no EliteMed'
            )}
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-muted-foreground/20"></div>
            <span className="flex-shrink-0 mx-4 text-xs font-medium text-muted-foreground">ou</span>
            <div className="flex-grow border-t border-muted-foreground/20"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={isLoading || isGoogleLoading}
            className="w-full h-11 rounded-xl bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 text-foreground font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-3"
            data-testid="button-google-login"
          >
            {isGoogleLoading
              ? <div className="h-4 w-4 border-2 border-[#00A3A6]/30 border-t-[#00A3A6] rounded-full animate-spin" />
              : <FcGoogle className="h-5 w-5" />
            }
            <span>Conectar com Google</span>
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Não tem conta?{' '}
            <Link href="/cadastro" className="font-semibold text-primary hover:text-accent transition-colors" data-testid="link-register">
              Cadastre-se
            </Link>
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
