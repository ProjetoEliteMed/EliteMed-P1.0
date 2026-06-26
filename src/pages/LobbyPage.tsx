import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Zap, Star, MessageSquare } from 'lucide-react';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { InstaCheckModal } from '@/components/InstaCheckModal';
import { InviteModal } from '@/components/InviteModal';
import { Doctor } from '@/types';

const mockDoctors: Doctor[] = [
  { id: '1', name: 'Dr. André Silva',    initials: 'AS', specialty: 'Ginecologia',    status: 'available'   },
  { id: '2', name: 'Dra. Beatriz Costa', initials: 'BC', specialty: 'Pediatria',      status: 'away'        },
  { id: '3', name: 'Dr. Carlos Melo',    initials: 'CM', specialty: 'Clínica Médica', status: 'busy'        },
  { id: '4', name: 'Dra. Daniela Ramos', initials: 'DR', specialty: 'Cirurgia',       status: 'available'   },
  { id: '5', name: 'Dr. Eduardo Lopes',  initials: 'EL', specialty: 'Psiquiatria',    status: 'available'   },
  { id: '6', name: 'Dra. Fernanda Luz',  initials: 'FL', specialty: 'Ginecologia',    status: 'away'        },
  { id: '7', name: 'Dr. Gabriel Neves',  initials: 'GN', specialty: 'Neurologia',     status: 'busy'        },
  { id: '8', name: 'Dra. Helena Moura',  initials: 'HM', specialty: 'Cardiologia',    status: 'available'   },
  { id: '9', name: 'Dr. Iago Ferreira',  initials: 'IF', specialty: 'Ortopedia',      status: 'available'   },
];

export function LobbyPage() {
  const [searchStr, setSearchStr] = useState('');
  const [isInstaCheckOpen, setIsInstaCheckOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const filteredDoctors = mockDoctors.filter(doc =>
    doc.name.toLowerCase().includes(searchStr.toLowerCase())
  );

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300 overflow-x-hidden">
      {/* Background gradients for depth */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />
      
      {/* Aurora Background Animation Elements (from index.css) */}
      <div className="aurora-bg">
        <div className="aurora-orb aurora-orb-1"></div>
        <div className="aurora-orb aurora-orb-2"></div>
        <div className="aurora-orb aurora-orb-3"></div>
      </div>
      
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-8">
        {/* TOP SECTION */}
        <section className="flex flex-col lg:flex-row lg:items-center gap-4 w-full">
          {/* Search field */}
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="Buscar colega por nome..."
              value={searchStr}
              onChange={(e) => setSearchStr(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-2xl bg-white/40 backdrop-blur-xl border border-black/5 dark:bg-white/[0.03] dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#00F3E3]/50 text-foreground shadow-sm placeholder:text-muted-foreground transition-all"
              data-testid="input-search-doctors"
            />
          </div>

          {/* Online indicator & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-12 px-4 rounded-2xl bg-white/40 backdrop-blur-xl border border-black/5 dark:bg-white/[0.03] dark:border-white/10 flex items-center justify-center shadow-sm">
              <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse mr-2" />
              <span className="font-bold text-sm text-foreground whitespace-nowrap">
                42 Médicos Online
              </span>
            </div>

            <button
              onClick={() => setIsInstaCheckOpen(true)}
              className="h-12 px-6 rounded-2xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white flex items-center justify-center gap-2 font-bold shadow-[0_0_15px_rgba(0,243,227,0.4)] hover:shadow-[0_0_25px_rgba(0,243,227,0.6)] transition-all hover:scale-105 active:scale-95"
              data-testid="btn-instacheck"
            >
              <Zap className="h-5 w-5" />
              Instacheck
            </button>

            <button
              onClick={() => setIsInviteOpen(true)}
              className="h-12 px-4 rounded-2xl border border-black/10 dark:border-white/20 text-foreground font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap text-sm"
              data-testid="btn-simulate-invite"
            >
              Simular Convite Recebido
            </button>
          </div>
        </section>

        {/* DOCTOR GRID */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredDoctors.map((doc, i) => {
            const isAvailable = doc.status === 'available';
            const isAway = doc.status === 'away';
            
            let statusColor = '#ef4444'; // busy
            let statusLabel = 'Em Simulação';
            
            if (isAvailable) {
              statusColor = '#22c55e'; // green
              statusLabel = 'Disponível';
            } else if (isAway) {
              statusColor = '#eab308'; // yellow
              statusLabel = 'Ausente';
            }

            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <GlassCard className="p-5 flex flex-col group hover:-translate-y-1 transition-all duration-300 h-full">
                  <div className="flex items-start gap-4 mb-3">
                    <div className="relative">
                      <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] p-[2px] shadow-md">
                        <div className="h-full w-full rounded-full bg-background flex items-center justify-center">
                          <span className="font-bold text-base text-foreground">{doc.initials}</span>
                        </div>
                      </div>
                      <div 
                        className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-background"
                        style={{ backgroundColor: statusColor }}
                        title={statusLabel}
                      />
                    </div>
                    <div className="flex flex-col flex-1 pt-1">
                      <h3 className="font-bold text-foreground text-lg leading-tight line-clamp-1" title={doc.name}>
                        {doc.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5 font-medium flex items-center">
                        Foco: {doc.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-black/5 dark:border-white/10 mt-auto pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button className="h-9 w-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-yellow-500 hover:bg-yellow-500/10 transition-colors">
                        <Star className="h-4 w-4" />
                      </button>
                      <button className="h-9 w-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-[#00F3E3] hover:bg-[#00F3E3]/10 transition-colors">
                        <MessageSquare className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      disabled={!isAvailable}
                      className={`h-9 px-4 rounded-xl text-sm font-semibold transition-all ${
                        isAvailable 
                          ? 'bg-[#00F3E3]/10 text-[#00A3A6] dark:text-[#00F3E3] hover:bg-[#00F3E3]/20' 
                          : 'bg-black/5 dark:bg-white/5 text-muted-foreground cursor-not-allowed'
                      }`}
                      data-testid={`btn-invite-${doc.id}`}
                    >
                      Convidar
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
          
          {filteredDoctors.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-center opacity-70">
              <Search className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-bold text-foreground">Nenhum colega encontrado</h3>
              <p className="text-muted-foreground mt-1">Tente ajustar os termos da sua busca</p>
            </div>
          )}
        </section>
      </main>

      <InstaCheckModal 
        isOpen={isInstaCheckOpen} 
        onClose={() => setIsInstaCheckOpen(false)} 
      />
      
      <InviteModal 
        isOpen={isInviteOpen} 
        onClose={() => setIsInviteOpen(false)} 
      />
    </div>
  );
}
