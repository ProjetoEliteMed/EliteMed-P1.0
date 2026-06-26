import { Router, type Request, type Response } from 'express';
import { supabaseAdmin } from '../lib/supabaseAdmin';

const router = Router();

// ── POST /api/auth/login-log ─────────────────────────────────
// Registra uma nova linha de login em user_activity_logs.
// Chamado pelo frontend logo após signInWithEmail ou Google OAuth.
router.post('/login-log', async (req: Request, res: Response) => {
  const { userId } = req.body as { userId?: string };

  if (!userId) {
    res.status(400).json({ error: 'userId obrigatório' });
    return;
  }

  const clientIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ??
    req.socket.remoteAddress ??
    null;

  const userAgent = req.headers['user-agent'] ?? null;

  // Registra a nova sessão ativa
  const { data: sessionRow, error: sessionErr } = await supabaseAdmin
    .from('user_sessions_active')
    .insert({
      user_id:   userId,
      client_ip: clientIp,
      user_agent: userAgent,
    })
    .select('session_id')
    .single();

  if (sessionErr) {
    res.status(500).json({ error: sessionErr.message });
    return;
  }

  // Cria o log de atividade (logout_at null = sessão aberta)
  const { data: logRow, error: logErr } = await supabaseAdmin
    .from('user_activity_logs')
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (logErr) {
    res.status(500).json({ error: logErr.message });
    return;
  }

  res.status(201).json({
    sessionId: sessionRow.session_id,
    logId: logRow.id,
  });
});

// ── POST /api/auth/logout ────────────────────────────────────
// Preenche logout_at + duration_seconds na última sessão aberta.
// Chamado por signOutUser() no frontend antes do supabase.auth.signOut().
router.post('/logout', async (req: Request, res: Response) => {
  const { userId } = req.body as { userId?: string };

  if (!userId) {
    res.status(400).json({ error: 'userId obrigatório' });
    return;
  }

  const now = new Date();

  // Busca a sessão de log mais recente ainda aberta
  const { data: openLog, error: findErr } = await supabaseAdmin
    .from('user_activity_logs')
    .select('id, login_at')
    .eq('user_id', userId)
    .is('logout_at', null)
    .order('login_at', { ascending: false })
    .limit(1)
    .single();

  if (findErr || !openLog) {
    // Nenhuma sessão aberta — não é erro crítico
    res.status(200).json({ updated: false });
    return;
  }

  const loginAt  = new Date(openLog.login_at);
  const durationSeconds = Math.floor((now.getTime() - loginAt.getTime()) / 1000);

  const { error: updateErr } = await supabaseAdmin
    .from('user_activity_logs')
    .update({
      logout_at:        now.toISOString(),
      duration_seconds: durationSeconds,
    })
    .eq('id', openLog.id);

  if (updateErr) {
    res.status(500).json({ error: updateErr.message });
    return;
  }

  // Remove da tabela de sessões ativas
  await supabaseAdmin
    .from('user_sessions_active')
    .delete()
    .eq('user_id', userId);

  res.status(200).json({ updated: true, durationSeconds });
});

// ── POST /api/auth/heartbeat ─────────────────────────────────
// Atualiza last_activity para computar tempo real via polling.
// Frontend deve chamar a cada ~60s enquanto o usuário estiver logado.
router.post('/heartbeat', async (req: Request, res: Response) => {
  const { userId } = req.body as { userId?: string };

  if (!userId) {
    res.status(400).json({ error: 'userId obrigatório' });
    return;
  }

  const { error } = await supabaseAdmin
    .from('user_sessions_active')
    .update({ last_activity: new Date().toISOString() })
    .eq('user_id', userId);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(200).json({ ok: true });
});

export default router;
