import { useState } from 'react';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, Stethoscope, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PublicProfileModal, type PublicProfile } from '@/components/PublicProfileModal';

/* ── mock data ───────────────────────────────────────────────── */
type Tab = 'xp' | 'media' | 'area' | 'estacoes';
const TABS: { id: Tab; label: string }[] = [
  { id: 'xp',      label: 'XP Total'        },
  { id: 'media',   label: 'Média Geral'      },
  { id: 'area',    label: 'Por Grande Área'  },
  { id: 'estacoes',label: 'Estações'         },
];

interface Entrant {
  rank: number;
  name: string;
  initials: string;
  specialty: string;
  xp: number;
  avgGeneral: number;
  stations: number;
  isMe?: boolean;
  profile: PublicProfile;
}

const MOCK: Entrant[] = [
  { rank: 1,  name: 'Dra. Marina Costa',    initials: 'MC', specialty: 'Cardiologia',    xp: 8400, avgGeneral: 94, stations: 112, profile: { id:'r1', name:'Dra. Marina Costa',    initials:'MC', specialty:'Cardiologia',    ranking:1,  stations:112, hoursTraining:98, avgGeneral:94, avgByArea:[{area:'Clínica Médica',avg:96},{area:'Cirurgia',avg:88},{area:'Pediatria',avg:93},{area:'Ginecologia',avg:97},{area:'Preventiva',avg:91}] }},
  { rank: 2,  name: 'Dr. Rafael Souza',     initials: 'RS', specialty: 'Cirurgia',       xp: 7950, avgGeneral: 91, stations: 98,  profile: { id:'r2', name:'Dr. Rafael Souza',     initials:'RS', specialty:'Cirurgia',       ranking:2,  stations:98,  hoursTraining:82, avgGeneral:91, avgByArea:[{area:'Clínica Médica',avg:87},{area:'Cirurgia',avg:96},{area:'Pediatria',avg:85},{area:'Ginecologia',avg:90},{area:'Preventiva',avg:84}] }},
  { rank: 3,  name: 'Dra. Ana Carolina',    initials: 'AC', specialty: 'Pediatria',      xp: 7200, avgGeneral: 89, stations: 88,  profile: { id:'r3', name:'Dra. Ana Carolina',    initials:'AC', specialty:'Pediatria',      ranking:3,  stations:88,  hoursTraining:74, avgGeneral:89, avgByArea:[{area:'Clínica Médica',avg:85},{area:'Cirurgia',avg:80},{area:'Pediatria',avg:96},{area:'Ginecologia',avg:88},{area:'Preventiva',avg:82}] }},
  { rank: 4,  name: 'Dr. Pedro Alves',      initials: 'PA', specialty: 'Neurologia',     xp: 6800, avgGeneral: 87, stations: 84,  profile: { id:'r4', name:'Dr. Pedro Alves',      initials:'PA', specialty:'Neurologia',     ranking:4,  stations:84,  hoursTraining:68, avgGeneral:87, avgByArea:[{area:'Clínica Médica',avg:91},{area:'Cirurgia',avg:78},{area:'Pediatria',avg:84},{area:'Ginecologia',avg:85},{area:'Preventiva',avg:83}] }},
  { rank: 5,  name: 'Dra. Juliana Lima',    initials: 'JL', specialty: 'Ginecologia',    xp: 6350, avgGeneral: 85, stations: 77,  profile: { id:'r5', name:'Dra. Juliana Lima',    initials:'JL', specialty:'Ginecologia',    ranking:5,  stations:77,  hoursTraining:61, avgGeneral:85, avgByArea:[{area:'Clínica Médica',avg:80},{area:'Cirurgia',avg:75},{area:'Pediatria',avg:83},{area:'Ginecologia',avg:96},{area:'Preventiva',avg:79}] }},
  { rank: 6,  name: 'Dr. Thiago Moreira',   initials: 'TM', specialty: 'Ortopedia',      xp: 5900, avgGeneral: 83, stations: 73,  profile: { id:'r6', name:'Dr. Thiago Moreira',   initials:'TM', specialty:'Ortopedia',      ranking:6,  stations:73,  hoursTraining:56, avgGeneral:83, avgByArea:[{area:'Clínica Médica',avg:79},{area:'Cirurgia',avg:88},{area:'Pediatria',avg:76},{area:'Ginecologia',avg:81},{area:'Preventiva',avg:74}] }},
  { rank: 7,  name: 'Dra. Beatriz Nunes',   initials: 'BN', specialty: 'Psiquiatria',    xp: 5400, avgGeneral: 81, stations: 68,  profile: { id:'r7', name:'Dra. Beatriz Nunes',   initials:'BN', specialty:'Psiquiatria',    ranking:7,  stations:68,  hoursTraining:51, avgGeneral:81, avgByArea:[{area:'Clínica Médica',avg:78},{area:'Cirurgia',avg:70},{area:'Pediatria',avg:82},{area:'Ginecologia',avg:79},{area:'Preventiva',avg:86}] }},
  { rank: 8,  name: 'Dr. Felipe Castro',    initials: 'FC', specialty: 'Emergência',     xp: 5000, avgGeneral: 79, stations: 62,  profile: { id:'r8', name:'Dr. Felipe Castro',    initials:'FC', specialty:'Emergência',     ranking:8,  stations:62,  hoursTraining:47, avgGeneral:79, avgByArea:[{area:'Clínica Médica',avg:82},{area:'Cirurgia',avg:76},{area:'Pediatria',avg:74},{area:'Ginecologia',avg:77},{area:'Preventiva',avg:76}] }},
  { rank: 9,  name: 'Dra. Camila Rocha',    initials: 'CR', specialty: 'Dermatologia',   xp: 4600, avgGeneral: 77, stations: 59,  profile: { id:'r9', name:'Dra. Camila Rocha',    initials:'CR', specialty:'Dermatologia',   ranking:9,  stations:59,  hoursTraining:43, avgGeneral:77, avgByArea:[{area:'Clínica Médica',avg:75},{area:'Cirurgia',avg:68},{area:'Pediatria',avg:78},{area:'Ginecologia',avg:80},{area:'Preventiva',avg:72}] }},
  { rank: 10, name: 'Dr. Gustavo Prado',    initials: 'GP', specialty: 'Neurologia',     xp: 4100, avgGeneral: 75, stations: 55,  profile: { id:'r10',name:'Dr. Gustavo Prado',    initials:'GP', specialty:'Neurologia',     ranking:10, stations:55,  hoursTraining:38, avgGeneral:75, avgByArea:[{area:'Clínica Médica',avg:77},{area:'Cirurgia',avg:71},{area:'Pediatria',avg:73},{area:'Ginecologia',avg:74},{area:'Preventiva',avg:70}] }},
  { rank: 11, name: 'Dra. Laura Ferreira',  initials: 'LF', specialty: 'Pediatria',      xp: 3700, avgGeneral: 73, stations: 50,  profile: { id:'r11',name:'Dra. Laura Ferreira',  initials:'LF', specialty:'Pediatria',      ranking:11, stations:50,  hoursTraining:34, avgGeneral:73, avgByArea:[{area:'Clínica Médica',avg:70},{area:'Cirurgia',avg:65},{area:'Pediatria',avg:84},{area:'Ginecologia',avg:72},{area:'Preventiva',avg:68}] }},
  { rank: 12, name: 'Dr. André Martins',    initials: 'AM', specialty: 'Cardiologia',    xp: 3400, avgGeneral: 71, stations: 47,  profile: { id:'r12',name:'Dr. André Martins',    initials:'AM', specialty:'Cardiologia',    ranking:12, stations:47,  hoursTraining:31, avgGeneral:71, avgByArea:[{area:'Clínica Médica',avg:74},{area:'Cirurgia',avg:66},{area:'Pediatria',avg:69},{area:'Ginecologia',avg:71},{area:'Preventiva',avg:68}] }},
  { rank: 13, name: 'Dra. Patricia Gomes',  initials: 'PG', specialty: 'Clínica Médica', xp: 3000, avgGeneral: 70, stations: 44,  profile: { id:'r13',name:'Dra. Patricia Gomes',  initials:'PG', specialty:'Clínica Médica', ranking:13, stations:44,  hoursTraining:28, avgGeneral:70, avgByArea:[{area:'Clínica Médica',avg:80},{area:'Cirurgia',avg:62},{area:'Pediatria',avg:68},{area:'Ginecologia',avg:69},{area:'Preventiva',avg:65}] }},
  { rank: 14, name: 'Dr. Rodrigo Leal',     initials: 'RL', specialty: 'Cirurgia',       xp: 2700, avgGeneral: 68, stations: 41,  profile: { id:'r14',name:'Dr. Rodrigo Leal',     initials:'RL', specialty:'Cirurgia',       ranking:14, stations:41,  hoursTraining:25, avgGeneral:68, avgByArea:[{area:'Clínica Médica',avg:64},{area:'Cirurgia',avg:80},{area:'Pediatria',avg:65},{area:'Ginecologia',avg:67},{area:'Preventiva',avg:62}] }},
  { rank: 15, name: 'Dr. Lucas Fernandes',  initials: 'LF', specialty: 'Clínica Médica', xp: 2340, avgGeneral: 83, stations: 57, isMe: true, profile: { id:'me', name:'Dr. Lucas Fernandes',  initials:'LF', specialty:'Clínica Médica', ranking:15, stations:57,  hoursTraining:42, avgGeneral:83, avgByArea:[{area:'Clínica Médica',avg:85},{area:'Cirurgia',avg:78},{area:'Pediatria',avg:92},{area:'Ginecologia',avg:81},{area:'Preventiva',avg:76}] }},
];

const AREA_RANKING = [
  { area: 'Clínica Médica', leader: 'Dra. Marina Costa',   pct: 96, initials: 'MC' },
  { area: 'Cirurgia',       leader: 'Dr. Rafael Souza',    pct: 96, initials: 'RS' },
  { area: 'Pediatria',      leader: 'Dra. Ana Carolina',   pct: 96, initials: 'AC' },
  { area: 'Ginecologia',    leader: 'Dra. Marina Costa',   pct: 97, initials: 'MC' },
  { area: 'Preventiva',     leader: 'Dra. Marina Costa',   pct: 91, initials: 'MC' },
];

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.7)]" />;
  if (rank === 2) return <Trophy className="h-5 w-5 text-gray-400" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{rank}</span>;
}

export function RankingsPage() {
  const [tab, setTab] = useState<Tab>('xp');
  const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(null);

  const sortedEntrants = [...MOCK].sort((a, b) => {
    if (tab === 'xp')       return b.xp - a.xp;
    if (tab === 'media')    return b.avgGeneral - a.avgGeneral;
    if (tab === 'estacoes') return b.stations - a.stations;
    return b.avgGeneral - a.avgGeneral;
  }).map((e, i) => ({ ...e, rank: i + 1 }));

  const myEntry = sortedEntrants.find(e => e.isMe);
  const isMyEntryInView = myEntry && myEntry.rank <= 15;

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] right-[-5%] w-[400px] h-[400px] rounded-full bg-amber-500/5 blur-[100px]" />
        <div className="absolute bottom-10 left-[-5%] w-[300px] h-[300px] rounded-full bg-[#00F3E3]/6 blur-[80px]" />
      </div>
      <Header />
      <PublicProfileModal profile={publicProfile} onClose={() => setPublicProfile(null)} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Rankings</h1>
          <p className="text-sm text-muted-foreground mt-1">Compare seu desempenho com os melhores médicos da plataforma</p>
        </div>

        {/* Top 3 podium */}
        <div className="flex items-end justify-center gap-3 py-4">
          {[1, 0, 2].map(idx => {
            const e = MOCK[idx];
            const heights = ['h-24', 'h-32', 'h-20'];
            const bars = [1, 0, 2];
            const barH = heights[bars.indexOf(idx)];
            const rankNum = idx + 1;
            return (
              <motion.button
                key={e.initials}
                onClick={() => setPublicProfile(e.profile)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="flex flex-col items-center gap-2 group"
              >
                <div className={cn('p-[2px] rounded-full shadow-lg', rankNum === 1 ? 'bg-gradient-to-tr from-amber-400 to-amber-200' : rankNum === 2 ? 'bg-gradient-to-tr from-gray-400 to-gray-200' : 'bg-gradient-to-tr from-amber-700 to-amber-500')}>
                  <div className={cn('rounded-full bg-background flex items-center justify-center', rankNum === 1 ? 'h-14 w-14' : 'h-11 w-11')}>
                    <span className={cn('font-extrabold text-foreground', rankNum === 1 ? 'text-base' : 'text-sm')}>{e.initials}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-foreground text-center max-w-[70px] truncate group-hover:text-[#00F3E3] transition-colors">{e.name.split(' ')[0]} {e.name.split(' ').slice(-1)[0]}</span>
                <div className={cn('w-16 rounded-t-xl flex items-start justify-center pt-2', barH, rankNum === 1 ? 'bg-gradient-to-b from-amber-400/80 to-amber-500/40' : rankNum === 2 ? 'bg-gradient-to-b from-gray-400/60 to-gray-500/30' : 'bg-gradient-to-b from-amber-700/60 to-amber-600/30')}>
                  <span className={cn('text-xs font-extrabold', rankNum === 1 ? 'text-amber-400' : rankNum === 2 ? 'text-gray-400' : 'text-amber-600')}>{rankNum}º</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-black/5 dark:bg-white/5 rounded-2xl p-1 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn('px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-1', tab === t.id ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_2px_12px_rgba(0,243,227,0.3)]' : 'text-muted-foreground hover:text-foreground')}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Area ranking (only in "area" tab) */}
        {tab === 'area' ? (
          <div className="flex flex-col gap-4">
            {AREA_RANKING.map((row, i) => (
              <motion.div key={row.area} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: i * 0.07 }}>
                <GlassCard className="p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#00A3A6]/60 to-[#00F3E3]/40 border border-[#00F3E3]/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-foreground">{row.initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{row.area}</p>
                    <p className="font-bold text-foreground text-sm truncate">{row.leader}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-[#00F3E3]">{row.pct}%</p>
                    <p className="text-[10px] text-muted-foreground">acerto</p>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Leaderboard */
          <div className="flex flex-col gap-2">
            {sortedEntrants.map((entrant, i) => (
              <motion.button
                key={entrant.initials + entrant.rank}
                onClick={() => setPublicProfile(entrant.profile)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all text-left',
                  entrant.isMe
                    ? 'bg-[#00F3E3]/10 border-[#00F3E3]/40 shadow-[0_0_20px_rgba(0,243,227,0.15)]'
                    : 'bg-white/10 dark:bg-white/[0.02] border-black/5 dark:border-white/10 hover:border-[#00F3E3]/20 hover:bg-white/15 dark:hover:bg-white/[0.04]'
                )}
              >
                <div className="flex items-center justify-center w-7 shrink-0">
                  <RankIcon rank={entrant.rank} />
                </div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#00A3A6]/60 to-[#00F3E3]/40 border border-[#00F3E3]/20 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-foreground">{entrant.initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={cn('font-bold text-sm truncate', entrant.isMe ? 'text-[#00F3E3]' : 'text-foreground')}>
                      {entrant.name}
                    </p>
                    {entrant.isMe && <span className="text-[10px] font-bold text-[#00F3E3] bg-[#00F3E3]/10 px-2 py-0.5 rounded-full border border-[#00F3E3]/20 shrink-0">Você</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{entrant.specialty}</p>
                </div>
                <div className="text-right shrink-0">
                  {tab === 'xp' && <><p className="font-extrabold text-foreground text-sm">{entrant.xp.toLocaleString('pt-BR')}</p><p className="text-[10px] text-muted-foreground">XP</p></>}
                  {tab === 'media' && <><p className="font-extrabold text-foreground text-sm">{entrant.avgGeneral}%</p><p className="text-[10px] text-muted-foreground">média</p></>}
                  {tab === 'estacoes' && <><p className="font-extrabold text-foreground text-sm">{entrant.stations}</p><p className="text-[10px] text-muted-foreground">estações</p></>}
                </div>
              </motion.button>
            ))}

            {/* sticky user row if not in view */}
            {!isMyEntryInView && myEntry && (
              <div className="sticky bottom-20 md:bottom-4 bg-[#00F3E3]/10 border border-[#00F3E3]/40 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-xl backdrop-blur-xl">
                <div className="w-7 text-center"><span className="text-sm font-bold text-[#00F3E3]">{myEntry.rank}º</span></div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-white">{myEntry.initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#00F3E3]">Dr. Lucas Fernandes <span className="text-[10px] font-bold bg-[#00F3E3]/10 px-1.5 py-0.5 rounded-full border border-[#00F3E3]/20 ml-1">Você</span></p>
                  <p className="text-xs text-muted-foreground">Clínica Médica</p>
                </div>
                <div className="text-right">
                  {tab === 'xp'       && <><p className="font-extrabold text-[#00F3E3] text-sm">{myEntry.xp.toLocaleString('pt-BR')}</p><p className="text-[10px] text-muted-foreground">XP</p></>}
                  {tab === 'media'    && <><p className="font-extrabold text-[#00F3E3] text-sm">{myEntry.avgGeneral}%</p><p className="text-[10px] text-muted-foreground">média</p></>}
                  {tab === 'estacoes' && <><p className="font-extrabold text-[#00F3E3] text-sm">{myEntry.stations}</p><p className="text-[10px] text-muted-foreground">estações</p></>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Featured spotlight */}
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Stethoscope className="h-5 w-5 text-[#00F3E3]" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Usuários em Destaque</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Maior evolução',  name: 'Dr. Pedro Alves',   badge: '📈 +22% esta semana', color: '#22c55e' },
              { label: 'Mais estações',   name: 'Dra. Marina Costa', badge: '🏥 112 estações',     color: '#00F3E3' },
              { label: 'Sequência maior', name: 'Dr. Rafael Souza',  badge: '🔥 21 dias seguidos', color: '#f59e0b' },
            ].map(d => (
              <div key={d.label} className="flex flex-col items-center text-center p-4 rounded-2xl bg-black/5 dark:bg-white/[0.04] gap-2">
                <TrendingUp className="h-5 w-5" style={{ color: d.color }} />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{d.label}</span>
                <span className="font-bold text-foreground text-sm">{d.name}</span>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: d.color + '22', color: d.color }}>{d.badge}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
