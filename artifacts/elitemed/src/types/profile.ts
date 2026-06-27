export type UserRole = 'aluno' | 'mentor' | 'colaborador' | 'admin';

export interface Profile {
  id: string;
  email: string;
  nome_completo: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}
