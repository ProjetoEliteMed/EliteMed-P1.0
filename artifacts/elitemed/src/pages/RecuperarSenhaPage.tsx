import { useState } from 'react';
import { Link } from 'wouter';
import { Mail, AlertCircle, CheckCircle2, Stethoscope, ArrowLeft } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { getSupabase } from '@/lib/supabase';

function getRedirectUrl(): string {
  const base = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${base}/nova-senha`;
  }
  return '/nova-senha';
}

export function RecuperarSenhaPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const { error: authError } = await getSupabase().auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: getRedirectUrl() }
    );

    setIsLoading(false);

    if (authError) {
      setError(
        authError.message === 'User not found'
          ? 'Nenhuma conta encontrada com este e-mail.'
          : 'Ocorreu um erro. Tente novamente mais tarde.'
      );
      return;
    }

    setSuccess(true);
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 pt-16 pb-12 relative overflow-hidden">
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
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground mb-1">
            Recuperar Senha
          </h1>
          <p className="text-sm font-medium text-muted-foreground text-center">
            Informe seu e-mail e enviaremos um link para redefinir sua senha.
          </p>
        </div>

        {success ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-400/30">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground mb-1">E-mail enviado!</p>
              <p className="text-sm text-muted-foreground">
                E-mail de recuperação enviado! Verifique sua caixa de entrada e clique no link recebido.
              </p>
            </div>
            <Link
              href="/"
              className="mt-2 text-sm font-semibold text-primary hover:text-accent transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para o login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-start gap-2 mb-5 p-3 rounded-xl bg-red-500/10 border border-red-400/20 text-red-400 text-sm font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider pl-1">
                  E-mail cadastrado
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
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-primary hover:bg-accent text-primary-foreground font-semibold text-sm transition-all shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Enviar Link de Recuperação'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para o login
              </Link>
            </div>
          </>
        )}
      </GlassCard>
    </div>
  );
}
