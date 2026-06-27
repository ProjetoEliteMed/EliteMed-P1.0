export type UserRole = 'aluno' | 'mentor' | 'admin';

export interface Profile {
  id: string;
  email: string;
  nome_completo: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}
