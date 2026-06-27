import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Lock, AlertCircle, CheckCircle2, Stethoscope, Eye, EyeOff } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { getSupabase } from '@/lib/supabase';

export function NovaSenhaPage() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSessionReady(true);
      }
    });

    getSupabase().auth.getSession().then(({ data }) => {
      if (data.session) setSessionReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const passwordTooShort = password.length > 0 && password.length < 6;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const isValid = password.length >= 6 && password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setError(null);
    setIsLoading(true);

    const { error: authError } = await getSupabase().auth.updateUser({ password });

    setIsLoading(false);

    if (authError) {
      setError('Não foi possível atualizar a senha. O link pode ter expirado. Solicite um novo.');
      return;
    }

    setSuccess(true);
    setTimeout(() => setLocation('/'), 3000);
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
            Nova Senha
          </h1>
          <p className="text-sm font-medium text-muted-foreground">
            Escolha uma nova senha segura para sua conta.
          </p>
        </div>

        {success ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-400/30">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground mb-1">Senha atualizada!</p>
              <p className="text-sm text-muted-foreground">
                Sua senha foi redefinida com sucesso. Redirecionando para o login…
              </p>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-start gap-2 mb-5 p-3 rounded-xl bg-red-500/10 border border-red-400/20 text-red-400 text-sm font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!sessionReady && (
              <div className="flex items-start gap-2 mb-5 p-3 rounded-xl bg-yellow-500/10 border border-yellow-400/20 text-yellow-400 text-sm font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Aguardando verificação do link de recuperação…</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider pl-1">
                  Nova Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className={`w-full h-11 pl-10 pr-10 rounded-xl bg-black/5 dark:bg-white/5 border outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium ${
                      passwordTooShort
                        ? 'border-red-400/50 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                        : 'border-transparent focus:border-accent focus:bg-transparent dark:focus:bg-transparent focus:ring-1 focus:ring-accent'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordTooShort && (
                  <p className="text-xs text-red-400 pl-1 mt-1">A senha deve ter pelo menos 6 caracteres.</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider pl-1">
                  Confirme a Nova Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className={`w-full h-11 pl-10 pr-10 rounded-xl bg-black/5 dark:bg-white/5 border outline-none transition-all placeholder:text-muted-foreground/50 text-foreground text-sm font-medium ${
                      passwordsMismatch
                        ? 'border-red-400/50 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                        : 'border-transparent focus:border-accent focus:bg-transparent dark:focus:bg-transparent focus:ring-1 focus:ring-accent'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordsMismatch && (
                  <p className="text-xs text-red-400 pl-1 mt-1">As senhas não coincidem.</p>
                )}
                {isValid && (
                  <p className="text-xs text-emerald-400 pl-1 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> As senhas coincidem.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !isValid || !sessionReady}
                className="w-full h-11 rounded-xl bg-primary hover:bg-accent text-primary-foreground font-semibold text-sm transition-all shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Salvar Nova Senha'
                )}
              </button>
            </form>
          </>
        )}
      </GlassCard>
    </div>
  );
}
