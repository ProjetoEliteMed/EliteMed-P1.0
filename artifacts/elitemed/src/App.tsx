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
import { AcessoNegadoPage } from '@/pages/AcessoNegadoPage';
import { CriarEstacaoPage } from '@/pages/CriarEstacaoPage';
import { SimulacaoLobbyPage } from '@/pages/SimulacaoLobbyPage';
import { NavBar } from '@/components/NavBar';
import { BottomPlayer } from '@/components/BottomPlayer';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* ── Rotas públicas ────────────────────────────────────── */}
      <Route path="/" component={LoginPage} />
      <Route path="/cadastro" component={RegisterPage} />
      <Route path="/recuperar-senha" component={RecuperarSenhaPage} />
      <Route path="/nova-senha" component={NovaSenhaPage} />
      <Route path="/403" component={AcessoNegadoPage} />

      {/* ── Rotas protegidas (qualquer usuário autenticado) ───── */}
      <Route path="/dashboard">
        <ProtectedRoute><DashboardPage /></ProtectedRoute>
      </Route>
      <Route path="/lobby">
        <ProtectedRoute><LobbyPage /></ProtectedRoute>
      </Route>
      <Route path="/simulacao">
        <ProtectedRoute><SimulacaoPage /></ProtectedRoute>
      </Route>
      <Route path="/simulacao/lobby">
        <ProtectedRoute><SimulacaoLobbyPage /></ProtectedRoute>
      </Route>
      <Route path="/resumos">
        <ProtectedRoute><ResumosPage /></ProtectedRoute>
      </Route>
      <Route path="/elitecast">
        <ProtectedRoute><ElitecastPage /></ProtectedRoute>
      </Route>
      <Route path="/chat">
        <ProtectedRoute><ChatPage /></ProtectedRoute>
      </Route>
      <Route path="/perfil">
        <ProtectedRoute><PerfilPage /></ProtectedRoute>
      </Route>
      <Route path="/progresso">
        <ProtectedRoute><ProgressoPage /></ProtectedRoute>
      </Route>
      <Route path="/noticias">
        <ProtectedRoute><NoticiasPage /></ProtectedRoute>
      </Route>
      <Route path="/conquistas">
        <ProtectedRoute><ConquistasPage /></ProtectedRoute>
      </Route>
      <Route path="/rankings">
        <ProtectedRoute><RankingsPage /></ProtectedRoute>
      </Route>

      {/* ── Rotas restritas a colaboradores e admins ─────────── */}
      <Route path="/colaborador/criar-estacao">
        <ProtectedRoute allowedRoles={['colaborador', 'admin']}>
          <CriarEstacaoPage />
        </ProtectedRoute>
      </Route>

      {/* ── Rota restrita a administradores ──────────────────── */}
      <Route path="/admin">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminPage />
        </ProtectedRoute>
      </Route>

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
