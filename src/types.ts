export interface Equipment {
  id: string;
  name: string;
  category?: string;
  createdAt: number;
}

export interface WorkoutSet {
  id: string;
  equipmentId: string;
  weight: number;
  reps: number;
  performedAt: number;
  sessionId: string;
}

export interface WorkoutSession {
  id: string;
  startedAt: number;
  endedAt?: number;
  note?: string;
}
