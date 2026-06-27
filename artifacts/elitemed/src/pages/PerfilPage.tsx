import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Lock, Bell, CreditCard, AlertTriangle, Eye, EyeOff, CheckCircle2,
  Trophy, Clock, Stethoscope, TrendingUp, ChevronRight, Shield, Zap,
  Save, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSupabase } from '@/lib/supabase';
import type { UserRole } from '@/types/profile';

type Tab = 'privado' | 'publico';

const AREAS = [
  { area: 'Clínica Médica', avg: 85 },
  { area: 'Cirurgia',       avg: 78 },
  { area: 'Pediatria',      avg: 92 },
  { area: 'Ginecologia',    avg: 81 },
  { area: 'Preventiva',     avg: 76 },
];

const AREA_COLORS: Record<string, string> = {
  'Clínica Médica': '#00F3E3',
  'Cirurgia':       '#00A3A6',
  'Pediatria':      '#22c55e',
  'Ginecologia':    '#a855f7',
  'Preventiva':     '#f59e0b',
};

const ROLE_LABELS: Record<UserRole, string> = {
  aluno:        'Aluno',
  mentor:       'Mentor',
  colaborador:  'Colaborador',
  admin:        'Admin',
};

const ROLE_STYLES: Record<UserRole, string> = {
  aluno:        'bg-[#00F3E3]/10 text-[#00A3A6] dark:text-[#00F3E3] border-[#00F3E3]/20',
  mentor:       'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  colaborador:  'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  admin:        'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

function ResetModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<'confirm' | 'done'>('confirm');
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-white/60 dark:bg-[#0A2540]/90 backdrop-blur-2xl rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl p-8 max-w-sm w-full text-center"
      >
        {step === 'confirm' ? (
          <>
            <div className="h-16 w-16 rounded-full bg-red-500/10 border border-red-400/30 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
            <h3 className="text-xl font-extrabold text-foreground mb-2">Resetar Progresso?</h3>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Esta ação é <strong>irreversível</strong>. Todo o seu XP, conquistas e histórico de estações serão apagados permanentemente.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => setStep('done')} className="w-full py-3 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors">
                Sim, resetar tudo
              </button>
              <button onClick={onClose} className="w-full py-3 rounded-xl bg-black/5 dark:bg-white/5 text-muted-foreground font-semibold text-sm hover:text-foreground transition-colors">
                Cancelar
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-extrabold text-foreground mb-2">Progresso resetado</h3>
            <p className="text-sm text-muted-foreground mb-6">Seu perfil foi redefinido com sucesso.</p>
            <button onClick={onClose} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-bold text-sm">
              Fechar
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

export function PerfilPage() {
  const { user, profile } = useAuth();

  const [tab, setTab]               = useState<Tab>('privado');
  const [showPassword, setShowPassword] = useState(false);
  const [resetOpen, setResetOpen]   = useState(false);

  // Form state — inicializado com dados reais do perfil
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [avatarUrl, setAvatarUrl]       = useState('');

  // Save state
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  // Preenche o formulário quando o perfil carrega
  useEffect(() => {
    if (profile) {
      setNomeCompleto(profile.nome_completo ?? '');
      setAvatarUrl(profile.avatar_url ?? '');
    }
  }, [profile?.id]);

  const email    = user?.email ?? '';
  const role     = (profile?.role ?? 'aluno') as UserRole;
  const initials = getInitials(nomeCompleto || email);

  async function handleSave() {
    if (!user) return;
    setIsSaving(true);
    setSaveStatus('idle');

    try {
      // 1. Atualiza metadados no Supabase Auth
      const { error: authError } = await getSupabase().auth.updateUser({
        data: { nome_completo: nomeCompleto },
      });
      if (authError) throw authError;

      // 2. Atualiza a tabela pública profiles
      const { error: profileError } = await getSupabase()
        .from('profiles')
        .update({
          nome_completo: nomeCompleto.trim(),
          avatar_url: avatarUrl.trim() || null,
        })
        .eq('id', user.id);
      if (profileError) throw profileError;

      setSaveStatus('success');
      setSaveMessage('Perfil atualizado com sucesso!');
    } catch (err) {
      setSaveStatus('error');
      setSaveMessage((err as Error).message ?? 'Erro ao salvar. Tente novamente.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus('idle'), 3500);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-[#00F3E3]/8 blur-[100px]" />
      </div>
      <Header />
      <AnimatePresence>{resetOpen && <ResetModal onClose={() => setResetOpen(false)} />}</AnimatePresence>

      {/* Toast de feedback */}
      <AnimatePresence>
        {saveStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={cn(
              'fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold backdrop-blur-md border',
              saveStatus === 'success'
                ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-500'
                : 'bg-red-500/10 border-red-400/30 text-red-400'
            )}
          >
            {saveStatus === 'success'
              ? <CheckCircle2 className="h-4 w-4 shrink-0" />
              : <AlertTriangle className="h-4 w-4 shrink-0" />
            }
            {saveMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Meu Perfil</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie suas informações e veja como outros médicos te veem</p>
        </div>

        {/* Tab toggle */}
        <div className="flex gap-2 bg-black/5 dark:bg-white/5 rounded-2xl p-1 self-start">
          {(['privado', 'publico'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-5 py-2 rounded-xl text-sm font-bold transition-all',
                tab === t ? 'bg-white dark:bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t === 'privado' ? '🔒 Privado' : '👁 Público'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'privado' ? (
            <motion.div
              key="privado"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              {/* Avatar + header */}
              <GlassCard className="p-6">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="p-[3px] rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] shadow-lg">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={nomeCompleto}
                          className="h-20 w-20 rounded-full object-cover bg-background"
                          onError={() => setAvatarUrl('')}
                        />
                      ) : (
                        <div className="h-20 w-20 rounded-full bg-background flex items-center justify-center">
                          <span className="text-2xl font-extrabold text-foreground">{initials}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-extrabold text-foreground truncate">
                      {nomeCompleto || 'Sem nome'}
                    </h2>
                    <p className="text-sm text-muted-foreground truncate">{email}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={cn('px-3 py-1 rounded-full text-xs font-bold border', ROLE_STYLES[role])}>
                        {ROLE_LABELS[role]}
                      </span>
                    </div>
                  </div>
                </div>
              </GlassCard>

              {/* Dados pessoais editáveis */}
              <GlassCard className="p-6 flex flex-col gap-5">
                <div className="flex items-center gap-2 mb-1">
                  <User className="h-5 w-5 text-[#00A3A6] dark:text-[#00F3E3]" />
                  <h3 className="font-bold text-foreground">Dados Pessoais</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nome completo — editável */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      value={nomeCompleto}
                      onChange={(e) => setNomeCompleto(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/30 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-sm text-foreground focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
                    />
                  </div>

                  {/* E-mail — somente leitura */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      E-mail
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/[0.02] border border-black/10 dark:border-white/10 text-sm text-muted-foreground cursor-not-allowed select-none"
                    />
                  </div>

                  {/* Role — somente leitura com badge */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      Nível de Acesso
                    </label>
                    <div className="flex items-center h-10 px-4 rounded-xl bg-black/5 dark:bg-white/[0.02] border border-black/10 dark:border-white/10 gap-2">
                      <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', ROLE_STYLES[role])}>
                        {ROLE_LABELS[role]}
                      </span>
                      <span className="text-xs text-muted-foreground">— somente leitura</span>
                    </div>
                  </div>

                  {/* Avatar URL — editável */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      URL do Avatar (opcional)
                    </label>
                    <input
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://exemplo.com/foto.jpg"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/30 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-sm text-foreground focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
                    />
                  </div>
                </div>
              </GlassCard>

              {/* Segurança */}
              <GlassCard className="p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-[#00A3A6] dark:text-[#00F3E3]" />
                  <h3 className="font-bold text-foreground">Segurança</h3>
                </div>
                <div className="relative">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Nova senha</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    defaultValue="••••••••"
                    disabled
                    className="w-full px-4 py-2.5 pr-12 rounded-xl bg-black/5 dark:bg-white/[0.02] border border-black/10 dark:border-white/10 text-sm text-muted-foreground cursor-not-allowed"
                  />
                  <button onClick={() => setShowPassword((p) => !p)} className="absolute right-3 bottom-2.5 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Para alterar sua senha, use a página{' '}
                  <a href="/recuperar-senha" className="text-primary hover:text-accent font-semibold transition-colors">
                    Recuperar Senha
                  </a>.
                </p>
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground flex-1">Notificações por e-mail</span>
                  <div className="h-6 w-11 rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] relative cursor-pointer">
                    <div className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm" />
                  </div>
                </div>
              </GlassCard>

              {/* Assinatura */}
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-[#00A3A6] dark:text-[#00F3E3]" />
                  <h3 className="font-bold text-foreground">Assinatura</h3>
                </div>
                <div className="flex items-center justify-between py-4 px-5 rounded-2xl bg-gradient-to-br from-[#00A3A6]/10 to-[#00F3E3]/10 border border-[#00F3E3]/20">
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-[#00F3E3]" />
                      <span className="font-bold text-foreground">EliteMed Pro</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Renova em 15/07/2026 · R$ 79,90/mês</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold border border-emerald-500/20">Ativo</span>
                </div>
                <button className="mt-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Gerenciar assinatura <ChevronRight className="h-3 w-3" />
                </button>
              </GlassCard>

              {/* Botão salvar */}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  'flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all disabled:opacity-70',
                  saveStatus === 'success'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_4px_20px_rgba(0,243,227,0.3)] hover:opacity-90'
                )}
              >
                {isSaving ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Salvando…</>
                ) : saveStatus === 'success' ? (
                  <><CheckCircle2 className="h-5 w-5" /> Salvo!</>
                ) : (
                  <><Save className="h-5 w-5" /> Salvar alterações</>
                )}
              </button>

              {/* Zona de perigo */}
              <GlassCard className="p-6 border border-red-400/20">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="h-5 w-5 text-red-400" />
                  <h3 className="font-bold text-foreground">Zona de Perigo</h3>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Resetar progresso</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Apaga todo XP, conquistas e histórico</p>
                  </div>
                  <button
                    onClick={() => setResetOpen(true)}
                    className="px-4 py-2 rounded-xl border border-red-400/30 text-red-400 text-sm font-bold hover:bg-red-500/10 transition-all"
                  >
                    Resetar
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          ) : (
            <motion.div
              key="publico"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              <GlassCard className="overflow-hidden">
                <div className="h-32 bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] relative">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,white,transparent)]" />
                </div>
                <div className="px-6 pb-6 -mt-10 flex flex-col gap-5">
                  <div className="flex items-end gap-4">
                    <div className="p-[3px] rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] shadow-xl">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={nomeCompleto} className="h-20 w-20 rounded-full object-cover bg-background" onError={() => setAvatarUrl('')} />
                      ) : (
                        <div className="h-20 w-20 rounded-full bg-background flex items-center justify-center">
                          <span className="text-2xl font-extrabold text-foreground">{initials}</span>
                        </div>
                      )}
                    </div>
                    <div className="pb-2">
                      <h2 className="text-xl font-extrabold text-foreground">{nomeCompleto || 'Sem nome'}</h2>
                      <p className="text-sm text-muted-foreground">{email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { icon: Trophy,      label: 'Ranking',  value: '15º',  color: 'text-amber-400' },
                      { icon: Stethoscope, label: 'Estações', value: '57',   color: 'text-[#00F3E3]' },
                      { icon: Clock,       label: 'Horas',    value: '42h',  color: 'text-[#00A3A6]' },
                    ].map((s) => {
                      const Icon = s.icon;
                      return (
                        <div key={s.label} className="bg-black/5 dark:bg-white/5 rounded-2xl p-3 flex flex-col items-center gap-1">
                          <Icon className={cn('h-5 w-5', s.color)} />
                          <span className="text-xl font-extrabold text-foreground">{s.value}</span>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{s.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Média Geral</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-[#00F3E3]" />
                        <span className="font-extrabold text-foreground">83%</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full w-[83%] rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] shadow-[0_0_8px_rgba(0,243,227,0.5)]" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Desempenho por Grande Área</p>
                    <div className="flex flex-col gap-2.5">
                      {AREAS.map((row) => (
                        <div key={row.area} className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-muted-foreground w-32 shrink-0">{row.area}</span>
                          <div className="flex-1 h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${row.avg}%` }}
                              transition={{ duration: 0.8, delay: 0.1 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: AREA_COLORS[row.area] ?? '#00F3E3' }}
                            />
                          </div>
                          <span className="text-xs font-bold text-foreground w-8 text-right">{row.avg}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
