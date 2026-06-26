import { Link, useLocation } from "wouter";
import { Home, MessageSquare, BarChart3, Newspaper, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { name: "Início", path: "/dashboard", icon: Home },
  { name: "Chat", path: "/chat", icon: MessageSquare },
  { name: "Progresso", path: "/progresso", icon: BarChart3 },
  { name: "Notícias", path: "/noticias", icon: Newspaper },
  { name: "Perfil", path: "/perfil", icon: User },
];

export function NavBar() {
  const [location] = useLocation();

  // Hide navigation on auth pages and admin page
  if (location === '/' || location === '/cadastro' || location === '/admin') return null;

  return (
    <>
      {/* Mobile NavBar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[60] h-20 bg-white/40 backdrop-blur-xl border-t border-black/5 dark:bg-white/[0.03] dark:border-white/10 px-2 pb-2 pt-2 transition-colors duration-300">
        <ul className="flex items-center justify-around h-full">
          {tabs.map((tab) => {
            const isActive = location === tab.path;
            const Icon = tab.icon;
            return (
              <li key={tab.path} className="flex-1 h-full">
                <Link href={tab.path} className="flex flex-col items-center justify-center h-full w-full gap-1.5 relative group" data-testid={`nav-${tab.name.toLowerCase()}`}>
                  {isActive && (
                    <div className="absolute top-[-8px] left-1/2 -translate-x-1/2 w-8 h-1 bg-[#00F3E3] rounded-b-md shadow-[0_0_10px_rgba(0,243,227,0.8)]" />
                  )}
                  <Icon className={cn("h-6 w-6 transition-all duration-300", isActive ? "text-[#00F3E3] drop-shadow-[0_0_8px_rgba(0,243,227,0.6)]" : "text-muted-foreground group-hover:text-foreground")} />
                  <span className={cn("text-[10px] font-semibold transition-colors", isActive ? "text-[#00F3E3]" : "text-muted-foreground group-hover:text-foreground")}>
                    {tab.name}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Desktop NavBar */}
      <nav className="hidden md:flex fixed top-16 left-0 bottom-0 z-[40] w-[72px] lg:w-56 flex-col bg-white/40 backdrop-blur-xl border-r border-black/5 dark:bg-white/[0.03] dark:border-white/10 py-6 transition-all duration-300">
        <ul className="flex flex-col gap-2 px-3">
          {tabs.map((tab) => {
            const isActive = location === tab.path;
            const Icon = tab.icon;
            return (
              <li key={tab.path}>
                <Link href={tab.path} className={cn("flex items-center gap-3 px-3 py-3 rounded-xl relative group transition-all duration-300", isActive ? "bg-white/50 dark:bg-white/5" : "hover:bg-black/5 dark:hover:bg-white/5")} data-testid={`nav-${tab.name.toLowerCase()}`}>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#00F3E3] rounded-r-md shadow-[0_0_10px_rgba(0,243,227,0.8)]" />
                  )}
                  <Icon className={cn("h-5 w-5 shrink-0 transition-all duration-300", isActive ? "text-[#00F3E3] drop-shadow-[0_0_8px_rgba(0,243,227,0.6)]" : "text-muted-foreground group-hover:text-foreground")} />
                  <span className={cn("hidden lg:block text-sm font-semibold transition-colors", isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                    {tab.name}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  );
}