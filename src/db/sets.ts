import { db } from './index';
import type { WorkoutSet, WorkoutSession } from '../types';
import { v4 as uuidv4 } from 'uuid';

export async function addSet(params: {
  equipmentId: string;
  weight: number;
  reps: number;
  sessionId: string;
}): Promise<WorkoutSet> {
  const set: WorkoutSet = {
    id: uuidv4(),
    ...params,
    performedAt: Date.now(),
  };
  await db.workoutSets.add(set);
  return set;
}

export async function deleteSet(id: string): Promise<void> {
  await db.workoutSets.delete(id);
}

// 获取某器械的历史最大重量（PR）
export async function getPersonalRecord(equipmentId: string): Promise<number | null> {
  const sets = await db.workoutSets
    .where('equipmentId')
    .equals(equipmentId)
    .toArray();
  if (sets.length === 0) return null;
  return Math.max(...sets.map((s) => s.weight));
}

// 获取某器械的最后一组记录（用于自动填充）
export async function getLastSet(equipmentId: string): Promise<WorkoutSet | null> {
  const sets = await db.workoutSets
    .where('equipmentId')
    .equals(equipmentId)
    .sortBy('performedAt');
  return sets.length > 0 ? sets[sets.length - 1] : null;
}

// 获取某器械按日期聚合的最大重量（用于进展图表）
export async function getProgressData(equipmentId: string): Promise<{ date: string; maxWeight: number }[]> {
  const sets = await db.workoutSets
    .where('equipmentId')
    .equals(equipmentId)
    .sortBy('performedAt');

  const byDate: Record<string, number> = {};
  for (const set of sets) {
    const date = new Date(set.performedAt).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    byDate[date] = Math.max(byDate[date] ?? 0, set.weight);
  }

  return Object.entries(byDate).map(([date, maxWeight]) => ({ date, maxWeight }));
}

// 获取某器械按日期分组的完整历史记录
export async function getSetsByEquipment(equipmentId: string): Promise<WorkoutSet[]> {
  return db.workoutSets
    .where('equipmentId')
    .equals(equipmentId)
    .sortBy('performedAt');
}

// 获取当前会话的所有记录
export async function getSetsBySession(sessionId: string): Promise<WorkoutSet[]> {
  return db.workoutSets
    .where('sessionId')
    .equals(sessionId)
    .sortBy('performedAt');
}

// Session 管理
export async function createSession(): Promise<WorkoutSession> {
  const session: WorkoutSession = {
    id: uuidv4(),
    startedAt: Date.now(),
  };
  await db.workoutSessions.add(session);
  return session;
}

export async function endSession(sessionId: string): Promise<void> {
  await db.workoutSessions.update(sessionId, { endedAt: Date.now() });
}

export async function getActiveSession(): Promise<WorkoutSession | null> {
  // 找最近未结束的 session（24小时内）
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const sessions = await db.workoutSessions
    .where('startedAt')
    .above(cutoff)
    .toArray();
  const active = sessions.find((s) => !s.endedAt);
  return active ?? null;
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  return db.workoutSessions.orderBy('startedAt').reverse().toArray();
}
