import { useState, useRef, useEffect } from 'react';
import { Header } from '@/components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, UserPlus, Send, Paperclip, Mic, Info, Globe, X, ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PublicProfileModal, type PublicProfile } from '@/components/PublicProfileModal';

/* ── mock data ───────────────────────────────────────────────── */
interface Contact {
  id: string;
  name: string;
  initials: string;
  lastMsg: string;
  time: string;
  unread: number;
  online: boolean;
  profile: PublicProfile;
}

interface Message {
  id: number;
  from: 'me' | 'them';
  text: string;
  time: string;
}

const MOCK_PROFILES: Record<string, PublicProfile> = {
  c1: { id: 'c1', name: 'Dra. Ana Carolina', initials: 'AC', specialty: 'Cardiologia', ranking: 3, stations: 62, hoursTraining: 48, avgGeneral: 88, avgByArea: [{ area: 'Clínica Médica', avg: 90 },{ area: 'Cirurgia', avg: 82 },{ area: 'Pediatria', avg: 87 },{ area: 'Ginecologia', avg: 91 },{ area: 'Preventiva', avg: 84 }] },
  c2: { id: 'c2', name: 'Dr. Bruno Tavares', initials: 'BT', specialty: 'Cirurgia',    ranking: 7, stations: 45, hoursTraining: 34, avgGeneral: 79, avgByArea: [{ area: 'Clínica Médica', avg: 75 },{ area: 'Cirurgia', avg: 91 },{ area: 'Pediatria', avg: 70 },{ area: 'Ginecologia', avg: 78 },{ area: 'Preventiva', avg: 68 }] },
  c3: { id: 'c3', name: 'Dra. Cláudia Fonseca', initials: 'CF', specialty: 'Pediatria', ranking: 11, stations: 38, hoursTraining: 27, avgGeneral: 74, avgByArea: [{ area: 'Clínica Médica', avg: 71 },{ area: 'Cirurgia', avg: 65 },{ area: 'Pediatria', avg: 89 },{ area: 'Ginecologia', avg: 72 },{ area: 'Preventiva', avg: 77 }] },
};

const CONTACTS: Contact[] = [
  { id: 'c1', name: 'Dra. Ana Carolina',    initials: 'AC', lastMsg: 'Viu minha pontuação no OSCE?',       time: '09:41', unread: 2, online: true,  profile: MOCK_PROFILES.c1 },
  { id: 'c2', name: 'Dr. Bruno Tavares',    initials: 'BT', lastMsg: 'Bora simular amanhã?',               time: '08:20', unread: 0, online: true,  profile: MOCK_PROFILES.c2 },
  { id: 'c3', name: 'Dra. Cláudia Fonseca', initials: 'CF', lastMsg: 'Obrigada pela dica de Pediatria!', time: 'Ontem', unread: 0, online: false, profile: MOCK_PROFILES.c3 },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  public: [
    { id: 1, from: 'them', text: 'Galera, alguém sabe a data do próximo simulado de Cardiologia?', time: '09:00' },
    { id: 2, from: 'them', text: 'Eu vi que vai ser semana que vem, quinta-feira às 19h.', time: '09:02' },
    { id: 3, from: 'me',   text: 'Perfeito! Já marquei no calendário. 🎯', time: '09:05' },
    { id: 4, from: 'them', text: 'Dr. Lucas, sua nota em Cirurgia foi incrível!', time: '09:10' },
    { id: 5, from: 'me',   text: 'Obrigado! Pratiquei muito na plataforma rs', time: '09:12' },
  ],
  c1: [
    { id: 1, from: 'them', text: 'Oi Dr. Lucas! Vi que você passou de nível 12 🎉', time: '09:30' },
    { id: 2, from: 'me',   text: 'Oi Ana! Sim, finalmente consegui haha', time: '09:32' },
    { id: 3, from: 'them', text: 'Viu minha pontuação no OSCE?', time: '09:41' },
  ],
  c2: [
    { id: 1, from: 'them', text: 'E aí Dr. Lucas, como foi o simulado de hoje?', time: '08:10' },
    { id: 2, from: 'me',   text: 'Foi bem! Consegui 85% em Clínica Médica', time: '08:15' },
    { id: 3, from: 'them', text: 'Bora simular amanhã?', time: '08:20' },
  ],
  c3: [
    { id: 1, from: 'me',   text: 'Cláudia, tem alguma dica boa de Pediatria?', time: 'Ontem' },
    { id: 2, from: 'them', text: 'Sim! Foca nos critérios de desidratação, cai muito.', time: 'Ontem' },
    { id: 3, from: 'them', text: 'Obrigada pela dica de Pediatria!', time: 'Ontem' },
  ],
};

let nextMsgId = 100;

export function ChatPage() {
  const [activeId, setActiveId] = useState<string>('public');
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, activeId]);

  function sendMessage() {
    const text = input.trim();
    if (!text) return;
    setMessages(prev => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), { id: nextMsgId++, from: 'me', text, time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }],
    }));
    setInput('');
  }

  const activeContact = CONTACTS.find(c => c.id === activeId);
  const currentMessages = messages[activeId] ?? [];
  const filteredContacts = CONTACTS.filter(c => c.name.toLowerCase().includes(searchQ.toLowerCase()));

  function selectContact(id: string) {
    setActiveId(id);
    setMobileView('chat');
  }

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300 flex flex-col">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-[#00A3A6]/8 blur-[100px]" />
        <div className="absolute bottom-[5%] right-[-5%] w-[400px] h-[400px] rounded-full bg-[#00F3E3]/6 blur-[90px]" />
      </div>
      <Header />
      <PublicProfileModal profile={publicProfile} onClose={() => setPublicProfile(null)} />

      <div className="flex-1 flex p-3 md:p-5 gap-0 relative z-10 overflow-hidden" style={{ height: 'calc(100dvh - 4rem - 5rem)' }}>
        {/* ── Unified glass panel ── */}
        <div className="flex-1 flex rounded-3xl overflow-hidden border border-black/5 dark:border-white/10 shadow-2xl bg-white/20 dark:bg-white/[0.02] backdrop-blur-2xl">

          {/* LEFT COLUMN – contacts */}
          <div className={cn(
            'flex flex-col w-full md:w-[300px] lg:w-[320px] shrink-0 bg-black/5 dark:bg-black/20 border-r border-black/5 dark:border-white/10',
            mobileView === 'chat' ? 'hidden md:flex' : 'flex'
          )}>
            {/* title */}
            <div className="px-5 pt-5 pb-3">
              <h1 className="text-xl font-extrabold text-foreground tracking-tight mb-3">Messages</h1>
              <AnimatePresence mode="wait">
                {showSearch ? (
                  <motion.div key="searchbar" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      autoFocus
                      value={searchQ}
                      onChange={e => setSearchQ(e.target.value)}
                      placeholder="Buscar médico..."
                      className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white/30 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
                    />
                    <button onClick={() => { setShowSearch(false); setSearchQ(''); }} className="absolute right-2 top-1/2 -translate-y-1/2">
                      <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="searchicon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input readOnly onClick={() => setShowSearch(true)} placeholder="Buscar..." className="w-full pl-9 py-2.5 rounded-xl bg-white/20 dark:bg-white/[0.04] border border-black/5 dark:border-white/10 text-sm text-muted-foreground cursor-pointer focus:outline-none" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* contact list */}
            <div className="flex-1 overflow-y-auto">
              {/* Public Chat pinned */}
              <button
                onClick={() => selectContact('public')}
                className={cn('w-full flex items-center gap-3 px-4 py-3 transition-colors', activeId === 'public' ? 'bg-white/20 dark:bg-white/5' : 'hover:bg-white/10 dark:hover:bg-white/[0.03]')}
              >
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,243,227,0.4)]">
                  <Globe className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-foreground">Chat Público (Geral)</span>
                    <span className="text-[10px] text-muted-foreground">09:12</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">Canal global dos médicos</p>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#00F3E3] shadow-[0_0_6px_rgba(0,243,227,0.8)] shrink-0 animate-pulse" />
              </button>

              <div className="px-4 py-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Contatos Recentes</span>
              </div>

              {filteredContacts.map(c => (
                <button
                  key={c.id}
                  onClick={() => selectContact(c.id)}
                  className={cn('w-full flex items-center gap-3 px-4 py-3 transition-colors', activeId === c.id ? 'bg-white/20 dark:bg-white/5' : 'hover:bg-white/10 dark:hover:bg-white/[0.03]')}
                >
                  <div className="relative shrink-0">
                    <div className="h-11 w-11 rounded-full bg-gradient-to-tr from-[#00A3A6]/60 to-[#00F3E3]/40 border border-[#00F3E3]/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-foreground">{c.initials}</span>
                    </div>
                    {c.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-foreground truncate">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0 ml-1">{c.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{c.lastMsg}</p>
                  </div>
                  {c.unread > 0 && (
                    <span className="h-5 w-5 rounded-full bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-center justify-center text-[10px] font-bold text-white shrink-0">{c.unread}</span>
                  )}
                </button>
              ))}
            </div>

            {/* initiate conversation button */}
            <div className="p-4 border-t border-black/5 dark:border-white/10">
              <button
                onClick={() => setShowSearch(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/20 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/30 transition-all"
              >
                <UserPlus className="h-4 w-4" />
                Iniciar conversa
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN – conversation */}
          <div className={cn(
            'flex-1 flex flex-col min-w-0',
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          )}>
            {/* chat header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-black/5 dark:border-white/10 bg-white/10 dark:bg-white/[0.01]">
              <button className="md:hidden p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all" onClick={() => setMobileView('list')}>
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </button>
              {activeId === 'public' ? (
                <>
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-center justify-center shadow-[0_0_10px_rgba(0,243,227,0.4)]">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground text-sm">Chat Público (Geral)</p>
                    <p className="text-xs text-emerald-500 font-semibold">● 42 médicos online</p>
                  </div>
                </>
              ) : activeContact ? (
                <>
                  <div className="relative">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#00A3A6]/60 to-[#00F3E3]/40 border border-[#00F3E3]/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-foreground">{activeContact.initials}</span>
                    </div>
                    {activeContact.online && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-background" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => setPublicProfile(activeContact.profile)}
                      className="font-bold text-foreground text-sm hover:text-[#00F3E3] transition-colors"
                    >
                      {activeContact.name}
                    </button>
                    <p className="text-xs text-muted-foreground">+55 (11) 9{activeContact.id}000-0000</p>
                  </div>
                  <button className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
                    <Info className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>

            {/* messages area */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
              {currentMessages.map(msg => (
                <div key={msg.id} className={cn('flex', msg.from === 'me' ? 'justify-end' : 'justify-start')}>
                  <div className={cn(
                    'max-w-[70%] px-4 py-2.5 rounded-2xl text-sm font-medium leading-relaxed relative',
                    msg.from === 'me'
                      ? 'bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] text-white rounded-br-sm shadow-[0_4px_15px_rgba(0,243,227,0.25)]'
                      : 'bg-white/30 dark:bg-white/[0.08] text-foreground border border-black/5 dark:border-white/10 rounded-bl-sm backdrop-blur-sm'
                  )}>
                    {msg.text}
                    <span className={cn('block text-[10px] mt-1 font-normal', msg.from === 'me' ? 'text-white/70 text-right' : 'text-muted-foreground')}>{msg.time}</span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* input bar */}
            <div className="px-4 py-3 border-t border-black/5 dark:border-white/10 bg-white/10 dark:bg-white/[0.01]">
              <div className="flex items-center gap-2 bg-white/30 dark:bg-white/[0.05] rounded-2xl border border-black/5 dark:border-white/10 px-4 py-2">
                <button className="text-muted-foreground hover:text-[#00F3E3] transition-colors">
                  <Paperclip className="h-5 w-5" />
                </button>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Digite uma mensagem..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button className="text-muted-foreground hover:text-[#00F3E3] transition-colors mr-1">
                  <Mic className="h-5 w-5" />
                </button>
                <button
                  onClick={sendMessage}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white text-sm font-bold shadow-[0_2px_10px_rgba(0,243,227,0.3)] hover:opacity-90 active:scale-95 transition-all"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
