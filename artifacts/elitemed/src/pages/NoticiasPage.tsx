import { useState } from 'react';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ChevronLeft, ChevronRight, Clock, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ── mock data ───────────────────────────────────────────────── */
const FILTERS = ['Todos', 'Residência', 'Provas', 'OSCE', 'Medicina', 'Tecnologia'];

interface Article {
  id: number;
  title: string;
  summary: string;
  body: string;
  tag: string;
  time: string;
  color: string;
  breaking?: boolean;
}

const ARTICLES: Article[] = [
  {
    id: 1, breaking: true,
    title: 'INEP anuncia novo formato para o OSCE 2027',
    summary: 'Mudanças incluem estações de comunicação clínica e casos de emergência integrados ao exame prático.',
    body: 'O INEP divulgou nesta semana as diretrizes para o novo formato do OSCE a partir de 2027. As principais mudanças incluem a inclusão de estações focadas em comunicação clínica com pacientes simulados, além de cenários de emergência integrados. As bancas de especialidade também passarão por revisão. Candidatos com residência ativa terão bônus de pontuação na avaliação prática.',
    tag: 'OSCE', time: '2h atrás', color: '#00F3E3',
  },
  {
    id: 2, breaking: true,
    title: 'Residência Médica: vagas aumentam 18% nas federais',
    summary: 'MEC confirma abertura de 4.200 novas vagas em programas de residência médica para 2026/2027.',
    body: 'O Ministério da Educação confirmou a ampliação de 18% nas vagas de residência médica nas universidades federais para o ciclo 2026/2027. As especialidades com maior crescimento são Medicina de Família, Psiquiatria e Medicina de Emergência. Inscrições abrem no terceiro trimestre.',
    tag: 'Residência', time: '4h atrás', color: '#00A3A6',
  },
  {
    id: 3,
    title: 'Inteligência Artificial na triagem de pacientes do SUS',
    summary: 'Projeto piloto em hospitais do Rio analisa IA para agilizar diagnóstico em pronto-socorro.',
    body: 'Um projeto piloto no Hospital Municipal Souza Aguiar está usando modelos de linguagem para auxiliar triagem no pronto-socorro. A IA analisa sintomas relatados, histórico e sinais vitais para sugerir classificação de risco. Médicos supervisionam todas as decisões.',
    tag: 'Tecnologia', time: '6h atrás', color: '#a855f7',
  },
  {
    id: 4,
    title: 'CFM aprova novas diretrizes para telemedicina',
    summary: 'Resolução amplia possibilidades de atendimento remoto, incluindo primeira consulta em municípios carentes.',
    body: 'O Conselho Federal de Medicina publicou a Resolução 2.345/2026 que atualiza as diretrizes para telemedicina. A principal novidade é a permissão de primeira consulta remota em municípios com menos de 10.000 habitantes e sem médico presencial. Todos os atendimentos devem ser registrados no prontuário eletrônico.',
    tag: 'Medicina', time: '1 dia atrás', color: '#22c55e',
  },
  {
    id: 5,
    title: 'Prova do Revalida 2026: datas e locais confirmados',
    summary: 'Exame acontece nos dias 12 e 13 de setembro em capitais e cidades de médio porte.',
    body: 'O INEP divulgou o edital completo do Revalida 2026. A prova teórica ocorre em 12 de setembro e a prática (OSCE) em 13 de setembro. São 42 cidades participantes em todas as regiões. A inscrição custa R$ 300 e pode ser parcelada em até 3 vezes.',
    tag: 'Provas', time: '2 dias atrás', color: '#f59e0b',
  },
  {
    id: 6,
    title: 'Estudo liga burnout a mais erros médicos em UTI',
    summary: 'Pesquisa da USP com 1.200 residentes aponta correlação significativa entre esgotamento e incidentes clínicos.',
    body: 'Um estudo publicado na Revista Brasileira de Medicina Intensiva analisou 1.200 médicos residentes em UTIs de todo o país. O grupo com sinais severos de burnout apresentou 3,2x mais incidentes clínicos. Os pesquisadores recomendam jornadas de no máximo 12h e supervisão psicológica obrigatória.',
    tag: 'Medicina', time: '3 dias atrás', color: '#ef4444',
  },
];

const BREAKING = ARTICLES.filter(a => a.breaking);

export function NoticiasPage() {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [query, setQuery] = useState('');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [reading, setReading] = useState<Article | null>(null);

  const displayed = ARTICLES.filter(a => {
    const matchFilter = activeFilter === 'Todos' || a.tag === activeFilter;
    const matchQuery = a.title.toLowerCase().includes(query.toLowerCase()) || a.summary.toLowerCase().includes(query.toLowerCase());
    return matchFilter && matchQuery;
  });

  function prevSlide() { setCarouselIdx(i => (i - 1 + BREAKING.length) % BREAKING.length); }
  function nextSlide() { setCarouselIdx(i => (i + 1) % BREAKING.length); }

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-[-5%] w-[400px] h-[400px] rounded-full bg-[#00A3A6]/8 blur-[100px]" />
      </div>
      <Header />

      {/* Reading modal */}
      <AnimatePresence>
        {reading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setReading(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.93, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.93, y: 20 }} className="bg-white/60 dark:bg-[#0A2540]/90 backdrop-blur-2xl rounded-3xl border border-black/5 dark:border-white/10 shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="relative h-24 rounded-t-3xl overflow-hidden" style={{ background: `linear-gradient(135deg, ${reading.color}55, ${reading.color}22)` }}>
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,white,transparent)]" />
                <button onClick={() => setReading(null)} className="absolute top-4 right-4 h-8 w-8 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/30 transition-all">
                  <X className="h-4 w-4" />
                </button>
                <span className="absolute bottom-4 left-5 px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: reading.color + '44', border: `1px solid ${reading.color}66` }}>{reading.tag}</span>
              </div>
              <div className="p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-foreground leading-snug">{reading.title}</h2>
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{reading.time}</span>
                </div>
                <p className="text-muted-foreground font-semibold text-sm leading-relaxed border-l-2 border-[#00F3E3]/40 pl-4 italic">{reading.summary}</p>
                <p className="text-sm text-foreground leading-relaxed">{reading.body}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Notícias</h1>
          <p className="text-sm text-muted-foreground mt-1">Fique por dentro do mundo médico e das residências</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar notícias..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
          />
          {query && <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mb-1 scrollbar-none">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={cn('px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all', activeFilter === f ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_2px_12px_rgba(0,243,227,0.3)]' : 'bg-white/20 dark:bg-white/[0.04] text-muted-foreground hover:text-foreground border border-black/10 dark:border-white/10')}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Breaking news carousel */}
        {!query && activeFilter === 'Todos' && (
          <div className="relative">
            <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
              Breaking News
            </p>
            <div className="relative overflow-hidden rounded-3xl h-48">
              <AnimatePresence mode="wait">
                <motion.div
                  key={carouselIdx}
                  initial={{ opacity: 0, x: 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -60 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0 rounded-3xl overflow-hidden cursor-pointer"
                  onClick={() => setReading(BREAKING[carouselIdx])}
                  style={{ background: `linear-gradient(135deg, ${BREAKING[carouselIdx].color}55 0%, ${BREAKING[carouselIdx].color}22 100%)` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-14">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white mb-2 inline-block" style={{ backgroundColor: BREAKING[carouselIdx].color + '66' }}>{BREAKING[carouselIdx].tag}</span>
                    <h3 className="text-white font-extrabold text-lg leading-snug line-clamp-2">{BREAKING[carouselIdx].title}</h3>
                    <p className="text-white/70 text-xs mt-1">{BREAKING[carouselIdx].time}</p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* nav arrows */}
              <button onClick={e => { e.stopPropagation(); prevSlide(); }} className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-all z-10">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button onClick={e => { e.stopPropagation(); nextSlide(); }} className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-all z-10">
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* dots */}
              <div className="absolute bottom-3 right-5 flex gap-1.5 z-10">
                {BREAKING.map((_, i) => (
                  <button key={i} onClick={() => setCarouselIdx(i)} className={cn('h-1.5 rounded-full transition-all', i === carouselIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/40')} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* News feed */}
        <div className="flex flex-col gap-4">
          {displayed.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">Nenhuma notícia encontrada.</p>
            </div>
          )}
          {displayed.map((article, i) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
            >
              <GlassCard
                className="p-5 cursor-pointer group hover:-translate-y-0.5 hover:border-[#00F3E3]/30 transition-all duration-300"
                onClick={() => setReading(article)}
              >
                <div className="flex items-start gap-4">
                  {/* color strip */}
                  <div className="h-full w-1 rounded-full shrink-0 self-stretch" style={{ backgroundColor: article.color, boxShadow: `0 0 8px ${article.color}66` }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: article.color }}>
                        <Tag className="h-3 w-3" />{article.tag}
                      </span>
                      {article.breaking && <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">● Breaking</span>}
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 ml-auto"><Clock className="h-3 w-3" />{article.time}</span>
                    </div>
                    <h3 className="font-extrabold text-foreground text-sm sm:text-base leading-snug group-hover:text-[#00F3E3] transition-colors mb-1">{article.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{article.summary}</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
