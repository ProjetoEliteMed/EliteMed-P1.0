import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/context/ThemeContext';
import { PlayerProvider } from '@/context/PlayerContext';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LobbyPage } from '@/pages/LobbyPage';
import { SimulacaoPage } from '@/pages/SimulacaoPage';
import { ResumosPage } from '@/pages/ResumosPage';
import { ElitecastPage } from '@/pages/ElitecastPage';
import { AdminPage } from '@/pages/AdminPage';
import { ChatPage } from '@/pages/ChatPage';
import { PerfilPage } from '@/pages/PerfilPage';
import { ProgressoPage } from '@/pages/ProgressoPage';
import { NoticiasPage } from '@/pages/NoticiasPage';
import { ConquistasPage } from '@/pages/ConquistasPage';
import { RankingsPage } from '@/pages/RankingsPage';
import { RecuperarSenhaPage } from '@/pages/RecuperarSenhaPage';
import { NovaSenhaPage } from '@/pages/NovaSenhaPage';
import { NavBar } from '@/components/NavBar';
import { BottomPlayer } from '@/components/BottomPlayer';
import { AuthProvider } from '@/context/AuthContext';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/cadastro" component={RegisterPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/lobby" component={LobbyPage} />
      <Route path="/simulacao" component={SimulacaoPage} />
      <Route path="/resumos" component={ResumosPage} />
      <Route path="/elitecast" component={ElitecastPage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/perfil" component={PerfilPage} />
      <Route path="/progresso" component={ProgressoPage} />
      <Route path="/noticias" component={NoticiasPage} />
      <Route path="/conquistas" component={ConquistasPage} />
      <Route path="/rankings" component={RankingsPage} />
      <Route path="/recuperar-senha" component={RecuperarSenhaPage} />
      <Route path="/nova-senha" component={NovaSenhaPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PlayerProvider>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
                <NavBar />
                <Router />
                <BottomPlayer />
              </WouterRouter>
              <Toaster />
            </TooltipProvider>
          </QueryClientProvider>
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;