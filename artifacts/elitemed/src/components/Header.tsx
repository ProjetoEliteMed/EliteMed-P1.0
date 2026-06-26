import { Activity } from 'lucide-react';
import { Link } from 'wouter';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between px-6 backdrop-blur-md border-b border-black/5 dark:border-white/10 bg-white/20 dark:bg-[#01162B]/50 transition-colors">
      <Link href="/" className="flex items-center gap-2 group cursor-pointer" data-testid="link-home">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
          <Activity className="h-5 w-5 text-primary" />
        </div>
        <span className="text-xl font-bold tracking-tight text-foreground">
          EliteMed
        </span>
      </Link>
      
      <div className="flex items-center gap-4">
        <ThemeToggle />
      </div>
    </header>
  );
}
