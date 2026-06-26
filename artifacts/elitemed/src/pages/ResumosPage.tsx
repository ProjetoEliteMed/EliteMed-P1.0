import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { usePlayer } from '@/context/PlayerContext';
import {
  Search,
  Clock,
  BookOpen,
  X,
  CheckCircle2,
  ChevronRight,
  Filter,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type Area = 'Todos' | 'Clínica Médica' | 'Cirurgia' | 'Pediatria' | 'Ginecologia' | 'Preventiva';

interface Resumo {
  id: string;
  title: string;
  area: Exclude<Area, 'Todos'>;
  readMin: number;
  intro: string;
  topics: string[];
  conduct: string[];
}

// ─── Mock data ─────────────────────────────────────────────────────────────────

const AREA_STYLES: Record<Exclude<Area, 'Todos'>, { bg: string; text: string; dot: string }> = {
  'Clínica Médica': { bg: 'bg-[#00A3A6]/10 border-[#00A3A6]/30', text: 'text-[#00A3A6]',    dot: 'bg-[#00A3A6]'  },
  'Cirurgia':       { bg: 'bg-amber-400/10 border-amber-400/30',  text: 'text-amber-500',   dot: 'bg-amber-500'  },
  'Pediatria':      { bg: 'bg-violet-400/10 border-violet-400/30',text: 'text-violet-500',  dot: 'bg-violet-500' },
  'Ginecologia':    { bg: 'bg-rose-400/10 border-rose-400/30',    text: 'text-rose-500',    dot: 'bg-rose-500'   },
  'Preventiva':     { bg: 'bg-emerald-400/10 border-emerald-400/30', text: 'text-emerald-500', dot: 'bg-emerald-500' },
};

const RESUMOS: Resumo[] = [
  {
    id: '1', area: 'Clínica Médica', title: 'Crise Hipertensiva na Emergência', readMin: 8,
    intro: 'A crise hipertensiva é definida como uma elevação aguda e grave da pressão arterial (PA ≥ 180/120 mmHg), podendo ou não se associar a lesão aguda de órgão-alvo. A abordagem inicial diferencia urgência de emergência hipertensiva.',
    topics: ['Definição e classificação', 'Fisiopatologia da urgência vs. emergência', 'Drogas de escolha por cenário clínico', 'Metas pressóricas e velocidade de redução', 'Erros comuns na conduta'],
    conduct: ['Verificar sinais de lesão de órgão-alvo (neurológico, cardíaco, renal)', 'Na urgência: redução oral gradual em 24–48h (captopril, clonidina)', 'Na emergência: Nitroprussiato EV ou Labetalol EV — queda máx 25% nas primeiras horas', 'Monitorar PA a cada 15 min durante tratamento EV', 'Afastar pseudocrise (ansiedade, dor, bexiga cheia)'],
  },
  {
    id: '2', area: 'Pediatria', title: 'Crise Asmática na Emergência Pediátrica', readMin: 6,
    intro: 'A asma é a doença respiratória crônica mais comum na infância. O reconhecimento precoce da gravidade e o tratamento escalonado são fundamentais para evitar falência respiratória.',
    topics: ['Classificação da gravidade (leve/moderada/grave/iminente parada)', 'Escore de Wood-Downes simplificado', 'Broncodilatadores: técnica e doses', 'Papel do corticoide sistêmico', 'Critérios de alta e retorno'],
    conduct: ['Oxigenioterapia se SpO₂ < 94%', 'Salbutamol 4–8 jatos (IDC + espaçador) ou nebulização — pode ser repetido a cada 20 min', 'Prednisolona 1–2 mg/kg (máx 40 mg) VO por 3–5 dias', 'Sulfato de Magnésio 25–75 mg/kg EV em crises graves', 'Internação se não houver melhora após 3 ciclos de broncodilatador'],
  },
  {
    id: '3', area: 'Cirurgia', title: 'Abdome Agudo: Diagnóstico Diferencial', readMin: 10,
    intro: 'O abdome agudo é uma síndrome clínica caracterizada por dor abdominal intensa de instalação súbita ou progressiva, que requer avaliação cirúrgica urgente. A correta classificação orienta a prioridade do tratamento.',
    topics: ['Classificação etiológica (inflamatório, obstrutivo, perfurativo, vascular, hemorrágico)', 'Semiologia abdominal direcionada', 'Exames complementares essenciais', 'Sinais de peritonite e indicação cirúrgica de urgência', 'Armadilhas diagnósticas no OSCE'],
    conduct: ['Monitorar sinais vitais e sinais de choque', 'Acesso venoso calibroso + reposição volêmica se instabilidade', 'Analgesia não mascara o diagnóstico — use com critério', 'Exames: Hemograma, PCR, lactato, Amilase, Beta-hCG (mulheres), TC de abdome com contraste', 'Cirurgia de urgência em: peritonite, perfuração, isquemia mesentérica'],
  },
  {
    id: '4', area: 'Ginecologia', title: 'Pré-eclâmpsia: Critérios e Manejo', readMin: 7,
    intro: 'A pré-eclâmpsia complica 2–8% das gestações e é uma das principais causas de mortalidade materna e perinatal no Brasil. O diagnóstico correto e a definição do momento do parto são decisivos.',
    topics: ['Critérios diagnósticos atuais (ACOG 2013)', 'Pré-eclâmpsia com e sem sinais de gravidade', 'Síndrome HELLP', 'Sulfato de Magnésio: protocolo e antídoto', 'Decisão do parto e via preferencial'],
    conduct: ['PA ≥ 140/90 em duas aferições + proteinúria ≥ 300 mg/24h ou relação P/C ≥ 0,3', 'Internação hospitalar para monitorização', 'Sulfato de Magnésio 4g EV em 20 min + manutenção 1–2 g/h para profilaxia de eclâmpsia', 'Anti-hipertensivo: Hidralazina ou Nifedipina para PA ≥ 160/110', 'Interrupção da gestação conforme IG e gravidade'],
  },
  {
    id: '5', area: 'Preventiva', title: 'Calendário Vacinal do Adulto (SBIm)', readMin: 5,
    intro: 'A vacinação do adulto é frequentemente negligenciada tanto pelos pacientes quanto pelos médicos. O conhecimento do calendário atual é cobrado no OSCE de forma direta (aconselhamento preventivo).',
    topics: ['Vacinas obrigatórias vs. recomendadas', 'Grupos especiais: imunossuprimidos, gestantes, idosos', 'Vacinas combinadas disponíveis no SUS', 'Contraindicações absolutas e relativas', 'Como registrar e orientar no prontuário'],
    conduct: ['Checar carteirinha de vacinação em toda consulta', 'Influenza: anual para > 60 anos, gestantes, profissionais de saúde', 'dTpa em gestantes entre 20–36 semanas', 'Hepatite B: série completa com anti-HBs pós-vacinação em profissionais', 'HPV: até 45 anos para mulheres; até 26 para homens'],
  },
  {
    id: '6', area: 'Clínica Médica', title: 'Insuficiência Cardíaca Descompensada', readMin: 9,
    intro: 'A IC descompensada é uma emergência frequente que exige manejo rápido para estabilizar hemodinâmica, aliviar congestão e tratar o fator precipitante. A estratificação perfil hemodinâmico guia a terapia.',
    topics: ['Perfis hemodinâmicos (Quente/Frio × Úmido/Seco)', 'Critérios de Framingham', 'Diuréticos: dose e monitorização', 'Vasodilatadores e inotrópicos', 'Precipitantes mais comuns'],
    conduct: ['Furosemida EV: dose inicial 40–80 mg (2–2,5× dose oral diária)', 'Monitorar diurese, eletrólitos e função renal diariamente', 'Nitroglicerina EV em congestão grave com PA preservada', 'Tratar precipitante: infecção, FA, isquemia, má adesão', 'Oxigenioterapia: alvo SpO₂ ≥ 94%'],
  },
  {
    id: '7', area: 'Cirurgia', title: 'Trauma Abdominal: ATLS Resumido', readMin: 8,
    intro: 'O trauma abdominal é a terceira causa de morte por trauma. A avaliação primária (ABCDE), o FAST e a tomografia são pilares do diagnóstico nas primeiras horas.',
    topics: ['ABCDE do trauma aplicado ao abdome', 'FAST (Focused Assessment with Sonography in Trauma)', 'Trauma abdominal fechado vs. penetrante', 'Indicações de laparotomia de emergência', 'Damage control surgery'],
    conduct: ['Acesso venoso calibroso + hemotransfusão precoce se choque', 'FAST positivo + instabilidade → laparotomia imediata', 'FAST negativo + estabilidade → TC de abdome com contraste', 'Trauma penetrante: ferida por arma de fogo → exploração cirúrgica', 'Protocolo de transfusão maciça (proporção 1:1:1 hemácias:plasma:plaquetas)'],
  },
  {
    id: '8', area: 'Pediatria', title: 'Desidratação Aguda em Lactentes', readMin: 5,
    intro: 'A desidratação por diarreia aguda é uma das principais causas de hospitalização em menores de 5 anos no Brasil. A avaliação clínica do grau e a escolha correta da terapia de reidratação são essenciais.',
    topics: ['Classificação da gravidade (leve/moderada/grave)', 'Planos A, B e C do Ministério da Saúde', 'Soro de reidratação oral (SRO): composição e técnica', 'Soluções EV: fase de expansão vs. manutenção', 'Critérios de internação'],
    conduct: ['Plano A (< 5%): domiciliar, SRO 50–100 mL por evacuação', 'Plano B (5–10%): TRO 50–100 mL/kg em 4h na UBS', 'Plano C (> 10% ou choque): SF 0,9% 20 mL/kg EV em bólus, repetir se necessário', 'Não suspender aleitamento materno', 'Probióticos e zinco como adjuvantes'],
  },
  {
    id: '9', area: 'Ginecologia', title: 'Endometriose: Diagnóstico e Tratamento', readMin: 7,
    intro: 'A endometriose afeta 10–15% das mulheres em idade reprodutiva e é subdiagnosticada por média de 7 anos. O conhecimento dos critérios diagnósticos e opções terapêuticas é fundamental para o OSCE.',
    topics: ['Fisiopatologia e teorias', 'Apresentações clínicas: 3 Ds (dismenorreia, dispareunia, disquezia)', 'Papel da laparoscopia no diagnóstico definitivo', 'Tratamento clínico: COC, progestágenos, DIU-LNG, análogos de GnRH', 'Tratamento cirúrgico e fertilidade'],
    conduct: ['Suspeitar em toda paciente com dor pélvica crônica + dismenorreia intensa', 'Solicitar USG transvaginal (detecta endometriomas > 1 cm)', 'Tratamento clínico de primeira linha: COC ou progestágeno contínuo', 'Encaminhar para laparoscopia diagnóstico-terapêutica se falha ao tratamento ou infertilidade', 'CA-125 não é diagnóstico, pode auxiliar monitorização'],
  },
  {
    id: '10', area: 'Preventiva', title: 'Rastreamento de Câncer: Condutas Atuais', readMin: 6,
    intro: 'As recomendações de rastreamento oncológico estão em constante atualização. Conhecer as diretrizes do INCA, SBU e FEBRASGO é fundamental para a atenção primária e para o OSCE de medicina preventiva.',
    topics: ['Mama: idade de início da mamografia e periodicidade', 'Colo uterino: Papanicolau e teste HPV', 'Cólon e reto: colonoscopia e sangue oculto', 'Próstata: PSA — rastrear ou não?', 'Pulmão: LDCT em tabagistas de alto risco'],
    conduct: ['Mama: mamografia bianual 50–69 anos (MS/INCA) ou anual 40–74 anos (FEBRASGO)', 'Colo: citologia 3/3 anos (25–64 anos), após 2 negativos anuais', 'Cólon: colonoscopia aos 45 anos, ou 10 anos antes do caso familiar mais jovem', 'Próstata: decisão compartilhada 50–75 anos com PSA + TR', 'Pulmão: LDCT anual 50–80 anos com ≥ 20 maços-ano e tabagista atual ou cessou < 15 anos'],
  },
];

const AREAS: Area[] = ['Todos', 'Clínica Médica', 'Cirurgia', 'Pediatria', 'Ginecologia', 'Preventiva'];

// ─── Component ─────────────────────────────────────────────────────────────────

export function ResumosPage() {
  const { episode } = usePlayer();
  const [search, setSearch] = useState('');
  const [activeArea, setActiveArea] = useState<Area>('Todos');
  const [openId, setOpenId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const filtered = RESUMOS.filter((r) => {
    const matchArea = activeArea === 'Todos' || r.area === activeArea;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase());
    return matchArea && matchSearch;
  });

  const openResumo = openId ? RESUMOS.find((r) => r.id === openId) ?? null : null;

  function markRead(id: string) {
    setReadIds((prev) => { const s = new Set(prev); s.add(id); return s; });
    setOpenId(null);
  }

  // Extra padding when bottom player is visible
  const playerPb = episode ? 'pb-44 md:pb-20' : 'pb-20 md:pb-4';

  return (
    <div className={`min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 transition-all duration-300 ${playerPb}`}>
      <Header />

      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-violet-500/5 blur-[100px] pointer-events-none" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 relative z-10">

        {/* Page header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Biblioteca de Resumos</h1>
          <p className="text-sm text-muted-foreground mt-1">Conteúdo técnico essencial para o Revalida OSCE</p>
        </div>

        {/* Search + filter row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl border border-black/5 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm outline-none focus:ring-2 focus:ring-[#00F3E3]/40 transition-all"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex gap-1.5 flex-wrap">
              {AREAS.map((area) => (
                <button
                  key={area}
                  onClick={() => setActiveArea(area)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
                    activeArea === area
                      ? 'bg-[#00F3E3]/15 border-[#00F3E3]/40 text-[#00A3A6] dark:text-[#00F3E3]'
                      : 'border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-12">Nenhum resumo encontrado.</p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((r, i) => {
            const style = AREA_STYLES[r.area];
            const isRead = readIds.has(r.id);
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <GlassCard className="p-5 flex flex-col h-full group cursor-pointer hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,243,227,0.12)] transition-all duration-300">
                  {/* Area badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${style.bg} ${style.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {r.area}
                    </span>
                    {isRead && (
                      <CheckCircle2 className="w-4 h-4 text-[#00A3A6] shrink-0" />
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold text-foreground leading-snug flex-1 mb-3">{r.title}</h3>

                  {/* Read time */}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
                    <Clock className="w-3.5 h-3.5" />
                    <span>⏱ {r.readMin} min de leitura</span>
                  </div>

                  {/* CTA */}
                  <button
                    onClick={() => setOpenId(r.id)}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(0,243,227,0.25)] group-hover:shadow-[0_0_20px_rgba(0,243,227,0.45)] transition-all"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {isRead ? 'Reler Resumo' : 'Ler Resumo'}
                  </button>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </main>

      {/* ── Reading Modal ── */}
      <AnimatePresence>
        {openResumo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center px-0 sm:px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setOpenId(null); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-full sm:max-w-2xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-background/95 dark:bg-[#01162B]/95 backdrop-blur-2xl border border-black/5 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Modal header */}
              <div className="flex items-start gap-3 px-6 pt-6 pb-4 border-b border-black/5 dark:border-white/10 shrink-0">
                <div className="flex-1">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border mb-2 ${AREA_STYLES[openResumo.area].bg} ${AREA_STYLES[openResumo.area].text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${AREA_STYLES[openResumo.area].dot}`} />
                    {openResumo.area}
                  </span>
                  <h2 className="text-lg font-bold text-foreground leading-tight">{openResumo.title}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ⏱ {openResumo.readMin} min de leitura
                  </p>
                </div>
                <button onClick={() => setOpenId(null)} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground transition-all mt-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                {/* Intro paragraph */}
                <p className="text-sm text-foreground leading-relaxed">{openResumo.intro}</p>

                {/* Topics */}
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Tópicos abordados</h3>
                  <ul className="space-y-2">
                    {openResumo.topics.map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <ChevronRight className="w-4 h-4 text-[#00A3A6] mt-0.5 shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Conduct checklist */}
                <div className="p-4 rounded-2xl bg-[#00F3E3]/5 border border-[#00F3E3]/20">
                  <h3 className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Checklist de Conduta
                  </h3>
                  <ul className="space-y-2.5">
                    {openResumo.conduct.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#00A3A6]/15 text-[#00A3A6] dark:text-[#00F3E3] text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-black/5 dark:border-white/10 flex gap-3 shrink-0">
                <button onClick={() => setOpenId(null)} className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-muted-foreground text-sm font-semibold hover:text-foreground transition-all">
                  Fechar
                </button>
                <button
                  onClick={() => markRead(openResumo.id)}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,243,227,0.3)] hover:shadow-[0_0_30px_rgba(0,243,227,0.5)] transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {readIds.has(openResumo.id) ? 'Já lido ✓' : 'Marcar como Lido'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
