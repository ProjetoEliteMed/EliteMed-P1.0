import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  Zap, 
  TrendingUp, 
  Stethoscope, 
  ArrowRight,
  BookOpen,
  Podcast,
  CalendarDays,
  Trophy,
  Medal,
  Users,
  HelpCircle,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation, Link } from 'wouter';

export function DashboardPage() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      {/* Background gradients for depth */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />
      
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-8">
        
        {/* Welcome Header Section */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-1">
              Bem-vindo de volta, Dr. Lucas
            </h1>
            <p className="text-muted-foreground font-medium">
              Pronto para evoluir hoje?
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle className="hidden sm:flex" />
            <Link href="/admin">
              <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/30 dark:bg-white/[0.04] backdrop-blur-md border border-black/5 dark:border-white/10 text-xs font-bold text-muted-foreground hover:text-[#00F3E3] hover:border-[#00F3E3]/40 transition-all duration-300 group" title="Painel Administrativo">
                <ShieldAlert className="h-4 w-4 group-hover:text-[#00F3E3] transition-colors" />
                <span className="hidden lg:inline">Painel Admin</span>
              </button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-sm font-bold text-foreground">Dr. Lucas</span>
                <span className="text-xs text-muted-foreground font-medium">Residente</span>
              </div>
              <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] p-[2px] shadow-lg">
                <div className="h-full w-full rounded-full bg-background flex items-center justify-center">
                  <span className="font-bold text-sm text-foreground">DL</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Status Cards Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
          <GlassCard className="p-6 flex items-center justify-between group">
            <div className="flex flex-col">
              <span className="text-muted-foreground text-sm font-semibold mb-1 uppercase tracking-wider">Dias seguidos</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tighter">7</span>
              </div>
              <span className="text-xs text-[#00A3A6] dark:text-[#00F3E3] mt-2 font-bold">Continue assim!</span>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <Zap className="h-7 w-7 text-[#00A3A6] dark:text-[#00F3E3]" />
            </div>
          </GlassCard>

          <GlassCard className="p-6 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-5">
              <div className="flex flex-col">
                <span className="text-foreground font-extrabold text-2xl tracking-tight">Nível 12</span>
                <span className="text-xs text-muted-foreground mt-1 font-semibold uppercase tracking-wider">2.340 / 3.000 XP</span>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-[#00A3A6] dark:text-[#00F3E3]" />
              </div>
            </div>
            <div className="w-full h-2.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden relative">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] rounded-full w-[78%] shadow-[0_0_10px_rgba(0,243,227,0.5)]" 
              />
            </div>
          </GlassCard>
        </section>

        {/* "Iniciar Treino" Banner */}
        <section>
          <button onClick={() => setLocation('/lobby')} className="w-full relative overflow-hidden rounded-3xl group transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] shadow-[0_10px_40px_-10px_rgba(0,243,227,0.4)]" data-testid="btn-start-training">
            <div className="absolute inset-0 bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] dark:from-[#01162B] dark:to-[#0A2540] transition-colors" />
            
            <div className="absolute inset-0 dark:bg-gradient-to-r dark:from-[#01162B] dark:via-[#00A3A6]/40 dark:to-[#00F3E3]/40 transition-colors" />
            
            <div className="absolute inset-0 bg-black/10 dark:bg-transparent backdrop-blur-sm transition-colors" />
            
            <div className="absolute inset-0 border-[3px] border-[#00F3E3]/50 dark:border-[#00F3E3]/30 rounded-3xl animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]" />

            <div className="relative z-10 flex items-center justify-between p-6 md:p-10 min-h-[120px]">
              <div className="flex items-center gap-5 md:gap-8">
                <div className="h-14 w-14 md:h-20 md:w-20 rounded-2xl bg-white/20 dark:bg-white/10 backdrop-blur-md border border-white/30 dark:border-white/10 flex items-center justify-center shrink-0 shadow-xl">
                  <Stethoscope className="h-8 w-8 md:h-12 md:w-12 text-white" />
                </div>
                <div className="flex flex-col text-left">
                  <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-1 md:mb-2 drop-shadow-md tracking-tight">
                    Iniciar treino
                  </h2>
                  <p className="text-sm md:text-lg text-white/90 font-medium">
                    Simule estações da prova prática
                  </p>
                </div>
              </div>
              <div className="h-12 w-12 md:h-16 md:w-16 rounded-full bg-white/20 dark:bg-white/10 backdrop-blur-sm border border-white/30 dark:border-white/10 flex items-center justify-center shrink-0 group-hover:translate-x-2 transition-transform shadow-lg">
                <ArrowRight className="h-6 w-6 md:h-8 md:w-8 text-white" />
              </div>
            </div>
          </button>
        </section>

        {/* Secondary Feature Grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { icon: BookOpen,    title: "Resumos",          desc: "Conteúdo essencial",       color: "text-[#00A3A6] dark:text-[#00F3E3]", href: "/resumos"   },
            { icon: Podcast,     title: "Elitecast",        desc: "Aulas em áudio",            color: "text-[#00F3E3]",                      href: "/elitecast" },
            { icon: CalendarDays,title: "Plano de estudos", desc: "Organize sua rotina",       color: "text-[#00A3A6] dark:text-[#00F3E3]", href: null         },
            { icon: Trophy,      title: "Conquistas",       desc: "Seus marcos alcançados",    color: "text-[#00F3E3]",                      href: "/conquistas" },
            { icon: Medal,       title: "Rankings",         desc: "Compare seu desempenho",    color: "text-[#00A3A6] dark:text-[#00F3E3]", href: "/rankings"   },
            { icon: Users,       title: "Mentorias",        desc: "Sessões com especialistas", color: "text-[#00F3E3]",                      href: null         },
            { icon: HelpCircle,  title: "Ajuda",            desc: "Suporte e tutoriais",       color: "text-[#00A3A6] dark:text-[#00F3E3]", href: null         },
          ].map((feature, i) => {
            const Icon = feature.icon;
            const card = (
              <GlassCard className="p-6 flex flex-col h-full cursor-pointer group hover:-translate-y-1 transition-all duration-300 hover:border-[#00F3E3]/50 hover:shadow-[0_8px_30px_rgba(0,243,227,0.15)]">
                <div className="h-12 w-12 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="font-bold text-foreground mb-1.5 text-base md:text-lg tracking-tight">{feature.title}</h3>
                <p className="text-xs md:text-sm text-muted-foreground font-medium">{feature.desc}</p>
              </GlassCard>
            );
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="h-full"
              >
                {feature.href ? <Link href={feature.href} className="h-full block">{card}</Link> : card}
              </motion.div>
            );
          })}
        </section>

      </main>
    </div>
  );
}