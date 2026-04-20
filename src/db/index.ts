import Dexie, { type Table } from 'dexie';
import type { Equipment, WorkoutSet, WorkoutSession } from '../types';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_EQUIPMENTS = [
  { name: '卧推', category: '胸' },
  { name: '深蹲', category: '腿' },
  { name: '硬拉', category: '背' },
  { name: '哑铃飞鸟', category: '胸' },
  { name: '引体向上', category: '背' },
  { name: '肩推', category: '肩' },
  { name: '腿举', category: '腿' },
  { name: '划船机', category: '背' },
];

class FitnessDB extends Dexie {
  equipments!: Table<Equipment, string>;
  workoutSets!: Table<WorkoutSet, string>;
  workoutSessions!: Table<WorkoutSession, string>;

  constructor() {
    super('FitnessDB');
    this.version(1).stores({
      equipments: 'id, name, category, createdAt',
      workoutSets: 'id, equipmentId, sessionId, performedAt',
      workoutSessions: 'id, startedAt, endedAt',
    });

    // populate 仅在数据库首次创建时由 IndexedDB 事务触发一次
    // 不受 React StrictMode 双重渲染影响
    this.on('populate', (tx) => {
      const now = Date.now();
      tx.table('equipments').bulkAdd(
        DEFAULT_EQUIPMENTS.map((item, i) => ({
          id: uuidv4(),
          name: item.name,
          category: item.category,
          createdAt: now + i, // 保证 createdAt 唯一且有序
        }))
      );
    });
  }
}

export const db = new FitnessDB();
