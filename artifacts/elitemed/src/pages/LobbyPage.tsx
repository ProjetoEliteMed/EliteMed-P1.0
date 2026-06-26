import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { InstaCheckModal } from '@/components/InstaCheckModal';
import { InviteModal } from '@/components/InviteModal';
import { motion } from 'framer-motion';
import {
  Search,
  Zap,
  Star,
  MessageSquare,
  UserPlus,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'wouter';
import type { Doctor } from '@/types';

const mockDoctors: Doctor[] = [
  { id: '1', name: 'Dr. André Silva',     initials: 'AS', specialty: 'Ginecologia',    status: 'available' },
  { id: '2', name: 'Dra. Beatriz Costa',  initials: 'BC', specialty: 'Pediatria',      status: 'away'      },
  { id: '3', name: 'Dr. Carlos Melo',     initials: 'CM', specialty: 'Clínica Médica', status: 'busy'      },
  { id: '4', name: 'Dra. Daniela Ramos',  initials: 'DR', specialty: 'Cirurgia',       status: 'available' },
  { id: '5', name: 'Dr. Eduardo Lopes',   initials: 'EL', specialty: 'Psiquiatria',    status: 'available' },
  { id: '6', name: 'Dra. Fernanda Luz',   initials: 'FL', specialty: 'Ginecologia',    status: 'away'      },
  { id: '7', name: 'Dr. Gabriel Neves',   initials: 'GN', specialty: 'Neurologia',     status: 'busy'      },
  { id: '8', name: 'Dra. Helena Moura',   initials: 'HM', specialty: 'Cardiologia',    status: 'available' },
  { id: '9', name: 'Dr. Iago Ferreira',   initials: 'IF', specialty: 'Ortopedia',      status: 'available' },
];

const statusConfig: Record<Doctor['status'], { color: string; label: string }> = {
  available: { color: '#22c55e', label: 'Disponível' },
  away:      { color: '#eab308', label: 'Ausente'    },
  busy:      { color: '#ef4444', label: 'Em Simulação' },
};

export function LobbyPage() {
  const [search, setSearch] = useState('');
  const [instaCheckOpen, setInstaCheckOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const filtered = mockDoctors.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[80px] pointer-events-none" />

      <Header />
      <InstaCheckModal isOpen={instaCheckOpen} onClose={() => setInstaCheckOpen(false)} />
      <InviteModal isOpen={inviteOpen} onClose={() => setInviteOpen(false)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-8">

        {/* Page header */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <button className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/40 dark:bg-white/[0.03] border border-black/5 dark:border-white/10 backdrop-blur-xl hover:bg-white/60 dark:hover:bg-white/[0.06] transition-all">
              <ArrowLeft className="w-4 h-4 text-foreground" />
            </button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Lobby de Treino
            </h1>
            <p className="text-sm text-muted-foreground">Encontre um parceiro para simular estações da prova</p>
          </div>
        </div>

        {/* Controls row */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar colega por nome..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl border border-black/5 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm outline-none focus:ring-2 focus:ring-[#00F3E3]/40 transition-all"
            />
          </div>

          {/* Online indicator */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl border border-black/5 dark:border-white/10 shrink-0">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#22c55e]" />
            </span>
            <span className="text-sm font-semibold text-foreground whitespace-nowrap">42 Médicos Online</span>
          </div>

          {/* Instacheck button */}
          <button
            onClick={() => setInstaCheckOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-semibold text-sm shadow-[0_0_20px_rgba(0,243,227,0.35)] hover:shadow-[0_0_30px_rgba(0,243,227,0.55)] hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0"
          >
            <Zap className="w-4 h-4" />
            Instacheck
          </button>

          {/* Test invite button */}
          <button
            onClick={() => setInviteOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] text-muted-foreground font-medium text-xs hover:text-foreground transition-all shrink-0"
          >
            Simular Convite
          </button>
        </div>

        {/* Doctor grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">Nenhum médico encontrado.</p>
          )}
          {filtered.map((doctor, i) => {
            const status = statusConfig[doctor.status];
            const canInvite = doctor.status === 'available';

            return (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
              >
                <GlassCard className="p-5">
                  {/* Top row: avatar + name + status */}
                  <div className="flex items-center gap-3">
                    <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] shadow-md shrink-0">
                      <div className="w-11 h-11 rounded-full bg-background flex items-center justify-center">
                        <span className="text-sm font-bold text-foreground">{doctor.initials}</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground text-sm truncate">{doctor.name}</span>
                        <span
                          className="shrink-0 w-2 h-2 rounded-full"
                          style={{ backgroundColor: status.color }}
                          title={status.label}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Foco: {doctor.specialty}</p>
                      <p className="text-xs mt-0.5 font-medium" style={{ color: status.color }}>{status.label}</p>
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-1">
                      <button className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-[#00A3A6] transition-all" title="Favoritar">
                        <Star className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-[#00A3A6] transition-all" title="Chat Privado">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      disabled={!canInvite}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        canInvite
                          ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_0_12px_rgba(0,243,227,0.3)] hover:shadow-[0_0_20px_rgba(0,243,227,0.5)] hover:scale-[1.03]'
                          : 'bg-black/5 dark:bg-white/5 text-muted-foreground cursor-not-allowed'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Convidar
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
