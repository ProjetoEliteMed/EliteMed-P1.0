export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  phone?: string;
  cpf?: string;
  city?: string;
  state?: string;
  birthDate?: string;
}

export interface Session {
  id: string;
  title: string;
  date: string;
  instructor: string;
  status: 'upcoming' | 'completed' | 'in-progress';
  type: 'osce' | 'mentoring';
}

export interface ProgressMetric {
  label: string;
  value: number;
  total: number;
}

export interface Doctor {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  status: 'available' | 'away' | 'busy';
}
