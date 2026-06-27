import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'wouter';
import {
  Swords, UserCircle2, Wifi, WifiOff, Loader2, AlertTriangle,
  CheckCircle2, X, Clock, Send, RefreshCcw, ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSupabase } from '@/lib/supabase';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import type { RealtimeChannel } from '@supabase/supabase-js';

// ── Types ─────────────────────────────────────────────────────────────
interface UserProfile {
  id: string;
  nome_completo: string | null;
  avatar_url: string | null;
  role: string;
  disponivel_simulacao: boolean;
}

interface OsceRoom {
  id: string;
  host_id: string;
  guest_id: string;
  status: string;
  created_at: string;
  host_profile?: UserProfile;
}

// ── Helpers ───────────────────────────────────────────────────────────
function initials(name: string | null) {
  if (!name) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function AvatarCircle({ profile, size = 'md' }: { profile: UserProfile; size?: 'sm' | 'md' | 'lg' }) {
  const sz = { sm: 'h-8 w-8 text-xs', md: 'h-12 w-12 text-sm', lg: 'h-16 w-16 text-lg' }[size];
  if (profile.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.nome_completo ?? ''}
        className={cn(sz, 'rounded-full object-cover ring-2 ring-[#00F3E3]/30')}
      />
    );
  }
  return (
    <div className={cn(
      sz, 'rounded-full flex items-center justify-center font-extrabold',
      'bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] text-white'
    )}>
      {initials(profile.nome_completo)}
    </div>
  );
}

// ── Invite modal ──────────────────────────────────────────────────────
function InviteModal({
  room,
  hostProfile,
  onAccept,
  onDecline,
  loading,
}: {
  room: OsceRoom;
  hostProfile: UserProfile | null;
  onAccept: () => void;
  onDecline: () => void;
  loading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 24, opacity: 0 }}
        transition={{ type: 'spring', duration: 0.45, bounce: 0.3 }}
        className={cn(
          'relative w-full max-w-sm rounded-3xl overflow-hidden',
          'bg-background border border-[#00F3E3]/30',
          'shadow-[0_0_60px_rgba(0,243,227,0.15)]'
        )}
      >
        {/* Glow top border */}
        <div className="h-1 w-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3]" />

        <div className="p-6 flex flex-col items-center gap-5 text-center">
          {/* Animated ring */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full animate-ping bg-[#00F3E3]/20" />
            <div className="relative">
              {hostProfile
                ? <AvatarCircle profile={hostProfile} size="lg" />
                : <UserCircle2 className="h-16 w-16 text-[#00F3E3]" />
              }
            </div>
            {/* Online dot */}
            <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-emerald-500 ring-2 ring-background" />
          </div>

          <div>
            <p className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest mb-1">
              Convite de Simulação
            </p>
            <h2 className="text-lg font-extrabold text-foreground leading-snug">
              {hostProfile?.nome_completo ?? 'Um colega'} te convidou para uma simulação prática!
            </h2>
            <p className="text-xs text-muted-foreground mt-2">
              Estação OSCE — duração configurável
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 w-full">
            <button
              onClick={onDecline}
              disabled={loading}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all',
                'border border-rose-500/30 bg-rose-500/10 text-rose-400',
                'hover:bg-rose-500/20 active:scale-[0.97] disabled:opacity-60'
              )}
            >
              <X className="h-4 w-4" />
              Recusar
            </button>
            <button
              onClick={onAccept}
              disabled={loading}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all',
                'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white',
                'shadow-[0_4px_20px_rgba(0,243,227,0.3)]',
                'hover:opacity-90 active:scale-[0.97] disabled:opacity-60'
              )}
            >
              {loading
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <CheckCircle2 className="h-4 w-4" />
              }
              Aceitar
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Outgoing invite toast ─────────────────────────────────────────────
function OutgoingToast({
  target,
  onCancel,
}: {
  target: UserProfile;
  onCancel: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 32 }}
      className={cn(
        'fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40',
        'flex items-center gap-3 px-5 py-3.5 rounded-2xl',
        'bg-background/90 backdrop-blur-xl border border-[#00F3E3]/25',
        'shadow-[0_8px_32px_rgba(0,243,227,0.15)]'
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#00F3E3] shrink-0" />
      <p className="text-sm font-semibold text-foreground">
        Aguardando resposta de{' '}
        <span className="text-[#00A3A6] dark:text-[#00F3E3] font-bold">
          {target.nome_completo ?? 'colega'}
        </span>
        …
      </p>
      <button
        onClick={onCancel}
        className="ml-2 p-1 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        title="Cancelar convite"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// Main component
// ══════════════════════════════════════════════════════════════════════
export function SimulacaoLobbyPage() {
  const { user, profile } = useAuth();
  const [, setLocation] = useLocation();

  const [users, setUsers]           = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  // Outgoing invite state
  const [inviting, setInviting]     = useState<string | null>(null); // target user id
  const [inviteTarget, setInviteTarget] = useState<UserProfile | null>(null);
  const [outgoingRoomId, setOutgoingRoomId] = useState<string | null>(null);

  // Incoming invite state
  const [incomingRoom, setIncomingRoom]     = useState<OsceRoom | null>(null);
  const [incomingHostProfile, setIncomingHostProfile] = useState<UserProfile | null>(null);
  const [respondLoading, setRespondLoading] = useState(false);

  // Realtime channel ref
  const channelRef = useRef<RealtimeChannel | null>(null);

  // ── Fetch available users ──────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    if (!user) return;
    setLoadingUsers(true);
    setUsersError(null);
    try {
      const { data, error } = await getSupabase()
        .from('profiles')
        .select('id,nome_completo,avatar_url,role,disponivel_simulacao')
        .neq('id', user.id)
        .order('nome_completo', { ascending: true });

      if (error) throw error;
      setUsers((data ?? []) as UserProfile[]);
    } catch (e) {
      setUsersError((e as Error).message);
    } finally {
      setLoadingUsers(false);
    }
  }, [user]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── Realtime: listen for incoming invites ──────────────────────────
  useEffect(() => {
    if (!user) return;

    const supabase = getSupabase();
    const channel = supabase
      .channel(`lobby:guest:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'osce_rooms',
          filter: `guest_id=eq.${user.id}`,
        },
        async (payload) => {
          const room = payload.new as OsceRoom;
          if (room.status !== 'Pendente') return;

          // Fetch host profile for the modal
          const { data: hostData } = await supabase
            .from('profiles')
            .select('id,nome_completo,avatar_url,role,disponivel_simulacao')
            .eq('id', room.host_id)
            .single();

          setIncomingRoom(room);
          setIncomingHostProfile((hostData ?? null) as UserProfile | null);
        }
      )
      // Also watch updates to outgoing invite (host side — knows guest responded)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'osce_rooms',
          filter: `host_id=eq.${user.id}`,
        },
        (payload) => {
          const room = payload.new as OsceRoom;
          if (room.id !== outgoingRoomId) return;

          if (room.status === 'Aceito') {
            // Guest accepted — redirect to room
            setInviting(null);
            setOutgoingRoomId(null);
            setInviteTarget(null);
            setLocation(`/simulacao/sala/${room.id}`);
          } else if (room.status === 'Recusado') {
            setInviting(null);
            setOutgoingRoomId(null);
            setInviteTarget(null);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, outgoingRoomId, setLocation]);

  // ── Send invite ────────────────────────────────────────────────────
  async function sendInvite(targetUser: UserProfile) {
    if (!user || inviting) return;
    setInviting(targetUser.id);
    setInviteTarget(targetUser);
    try {
      const { data, error } = await getSupabase()
        .from('osce_rooms')
        .insert({
          host_id: user.id,
          guest_id: targetUser.id,
          status: 'Pendente',
          papel_host: 'aleatorio',
          papel_guest: 'aleatorio',
          duracao_minutos: 10,
        })
        .select('id')
        .single();

      if (error) throw error;
      setOutgoingRoomId((data as { id: string }).id);
    } catch (e) {
      console.error('Erro ao enviar convite:', e);
      setInviting(null);
      setInviteTarget(null);
    }
  }

  // ── Cancel outgoing invite ─────────────────────────────────────────
  async function cancelInvite() {
    if (!outgoingRoomId) { setInviting(null); setInviteTarget(null); return; }
    await getSupabase()
      .from('osce_rooms')
      .update({ status: 'Recusado' })
      .eq('id', outgoingRoomId);
    setInviting(null);
    setOutgoingRoomId(null);
    setInviteTarget(null);
  }

  // ── Accept incoming invite ─────────────────────────────────────────
  async function acceptInvite() {
    if (!incomingRoom) return;
    setRespondLoading(true);
    try {
      const { error } = await getSupabase()
        .from('osce_rooms')
        .update({ status: 'Aceito' })
        .eq('id', incomingRoom.id);
      if (error) throw error;
      setIncomingRoom(null);
      setLocation(`/simulacao/sala/${incomingRoom.id}`);
    } catch (e) {
      console.error('Erro ao aceitar convite:', e);
    } finally {
      setRespondLoading(false);
    }
  }

  // ── Decline incoming invite ────────────────────────────────────────
  async function declineInvite() {
    if (!incomingRoom) return;
    setRespondLoading(true);
    try {
      await getSupabase()
        .from('osce_rooms')
        .update({ status: 'Recusado' })
        .eq('id', incomingRoom.id);
      setIncomingRoom(null);
      setIncomingHostProfile(null);
    } catch (e) {
      console.error('Erro ao recusar convite:', e);
    } finally {
      setRespondLoading(false);
    }
  }

  // ── Role badge ────────────────────────────────────────────────────
  function RoleBadge({ role }: { role: string }) {
    const map: Record<string, { label: string; cls: string }> = {
      admin:       { label: 'Admin',       cls: 'bg-[#00F3E3]/15 text-[#00A3A6] dark:text-[#00F3E3] border-[#00F3E3]/25' },
      mentor:      { label: 'Mentor',      cls: 'bg-purple-500/15 text-purple-500 border-purple-500/25' },
      colaborador: { label: 'Colaborador', cls: 'bg-blue-500/15   text-blue-500   border-blue-500/25' },
      aluno:       { label: 'Aluno',       cls: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25' },
    };
    const { label, cls } = map[role] ?? { label: role, cls: 'bg-black/10 text-foreground border-black/10' };
    return (
      <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', cls)}>
        {label}
      </span>
    );
  }

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] left-[10%]  w-[500px] h-[500px] rounded-full bg-[#00F3E3]/6  blur-[130px]" />
        <div className="absolute bottom-[5%] right-[5%] w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-7">

        {/* ── Page header ─────────────────────────────────── */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-center justify-center shadow-[0_4px_16px_rgba(0,243,227,0.3)] shrink-0">
              <Swords className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Lobby Online</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Lobby de Simulação OSCE</h1>
            </div>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loadingUsers}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/40 transition-all disabled:opacity-50"
          >
            <RefreshCcw className={cn('h-4 w-4', loadingUsers && 'animate-spin')} />
            Atualizar
          </button>
        </section>

        {/* ── My status card ───────────────────────────────── */}
        {profile && (
          <GlassCard className="px-5 py-4 flex items-center gap-4">
            <AvatarCircle profile={profile as unknown as UserProfile} size="md" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-foreground truncate">{profile.nome_completo ?? 'Você'}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <RoleBadge role={profile.role} />
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Disponível para simular
                </span>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-[#00F3E3]" />
              <span className="hidden sm:block">Sala Segura (RLS ativa)</span>
            </div>
          </GlassCard>
        )}

        {/* ── Users grid ───────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-extrabold text-foreground tracking-tight flex items-center gap-2">
              <Wifi className="h-4 w-4 text-[#00F3E3]" />
              Médicos disponíveis
            </h2>
            {!loadingUsers && (
              <span className="text-xs text-muted-foreground font-semibold">
                {users.length} {users.length === 1 ? 'usuário' : 'usuários'} encontrados
              </span>
            )}
          </div>

          {/* Loading */}
          {loadingUsers && (
            <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm font-semibold">Carregando usuários…</span>
            </div>
          )}

          {/* Error */}
          {usersError && (
            <GlassCard className="p-5 flex items-start gap-3 border-rose-500/30">
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-rose-400">Erro ao carregar</p>
                <p className="text-xs text-muted-foreground mt-0.5">{usersError}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Verifique se as variáveis <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> estão configuradas e se a tabela <code>profiles</code> existe.
                </p>
              </div>
            </GlassCard>
          )}

          {/* Empty */}
          {!loadingUsers && !usersError && users.length === 0 && (
            <GlassCard className="p-12 flex flex-col items-center gap-3 text-center">
              <WifiOff className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm font-semibold text-muted-foreground">Nenhum colega disponível no momento.</p>
              <p className="text-xs text-muted-foreground/70">Tente atualizar a lista ou aguarde outros usuários entrarem no lobby.</p>
            </GlassCard>
          )}

          {/* Grid */}
          {!loadingUsers && users.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {users.map((u, i) => {
                  const isInviting = inviting === u.id;
                  const isBusy = !!inviting && !isInviting;
                  const disponivel = u.disponivel_simulacao !== false;

                  return (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <GlassCard className={cn(
                        'p-4 flex flex-col gap-4 h-full transition-all duration-300',
                        !disponivel && 'opacity-50'
                      )}>
                        {/* User info */}
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <AvatarCircle profile={u} size="md" />
                            {/* Presence dot */}
                            <span className={cn(
                              'absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-background',
                              disponivel ? 'bg-emerald-500' : 'bg-slate-400'
                            )} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-foreground text-sm truncate">
                              {u.nome_completo ?? 'Usuário'}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <RoleBadge role={u.role} />
                              <span className={cn(
                                'text-[10px] font-bold',
                                disponivel ? 'text-emerald-500' : 'text-muted-foreground'
                              )}>
                                {disponivel ? '● Disponível' : '○ Ocupado'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Invite button */}
                        <button
                          type="button"
                          disabled={isBusy || !disponivel || isInviting}
                          onClick={() => sendInvite(u)}
                          className={cn(
                            'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all',
                            isInviting
                              ? 'bg-amber-500/10 border border-amber-500/30 text-amber-500 cursor-wait'
                              : !disponivel || isBusy
                              ? 'bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-muted-foreground cursor-not-allowed opacity-50'
                              : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_3px_12px_rgba(0,243,227,0.25)] hover:opacity-90 active:scale-[0.97]'
                          )}
                        >
                          {isInviting
                            ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Aguardando…</>
                            : <><Send className="h-3.5 w-3.5" /> Convidar para Simular</>
                          }
                        </button>

                        {/* Invite timer indicator */}
                        {isInviting && (
                          <div className="flex items-center gap-1.5 text-[10px] text-amber-500/80 font-semibold -mt-2">
                            <Clock className="h-3 w-3 shrink-0" />
                            Convite enviado — aguardando resposta
                          </div>
                        )}
                      </GlassCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* ── How it works ────────────────────────────────── */}
        <GlassCard className="p-5">
          <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">
            Como funciona o pareamento
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { step: '01', title: 'Escolha um colega',   desc: 'Selecione um médico disponível e clique em "Convidar para Simular".' },
              { step: '02', title: 'Aguarde a resposta',  desc: 'O colega recebe um alerta em tempo real e pode aceitar ou recusar.' },
              { step: '03', title: 'Entre na sala',       desc: 'Após aceite, ambos são redirecionados para a sala de configuração OSCE.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-3">
                <span className="flex-shrink-0 h-7 w-7 rounded-full bg-[#00A3A6] dark:bg-[#00F3E3] text-white dark:text-black text-xs font-extrabold flex items-center justify-center shadow-sm">
                  {step}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">{title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

      </main>

      {/* ── Incoming invite modal ────────────────────────── */}
      <AnimatePresence>
        {incomingRoom && (
          <InviteModal
            room={incomingRoom}
            hostProfile={incomingHostProfile}
            onAccept={acceptInvite}
            onDecline={declineInvite}
            loading={respondLoading}
          />
        )}
      </AnimatePresence>

      {/* ── Outgoing invite toast ────────────────────────── */}
      <AnimatePresence>
        {inviteTarget && outgoingRoomId && (
          <OutgoingToast target={inviteTarget} onCancel={cancelInvite} />
        )}
      </AnimatePresence>
    </div>
  );
}
