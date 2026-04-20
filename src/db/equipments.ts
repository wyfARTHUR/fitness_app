import { db } from './index';
import type { Equipment } from '../types';
import { v4 as uuidv4 } from 'uuid';

export async function getAllEquipments(): Promise<Equipment[]> {
  return db.equipments.orderBy('name').toArray();
}

export async function addEquipment(name: string, category?: string): Promise<Equipment> {
  const equipment: Equipment = {
    id: uuidv4(),
    name: name.trim(),
    category: category?.trim(),
    createdAt: Date.now(),
  };
  await db.equipments.add(equipment);
  return equipment;
}

export async function updateEquipment(id: string, updates: Partial<Pick<Equipment, 'name' | 'category'>>): Promise<void> {
  await db.equipments.update(id, updates);
}

export async function deleteEquipment(id: string): Promise<void> {
  await db.transaction('rw', [db.equipments, db.workoutSets], async () => {
    await db.workoutSets.where('equipmentId').equals(id).delete();
    await db.equipments.delete(id);
  });
}

export async function getEquipmentById(id: string): Promise<Equipment | undefined> {
  return db.equipments.get(id);
}

// 一次性清理因 StrictMode 双重渲染导致的重复器械数据。
// 对于同名器械：保留 createdAt 最早的，将其余的 WorkoutSet 重新指向保留项后删除重复项。
export async function deduplicateEquipments(): Promise<void> {
  const STORAGE_KEY = 'fitness_dedup_done_v1';
  if (localStorage.getItem(STORAGE_KEY)) return;

  await db.transaction('rw', [db.equipments, db.workoutSets], async () => {
    const all = await db.equipments.toArray();

    // 按名称分组
    const byName = new Map<string, Equipment[]>();
    for (const eq of all) {
      const group = byName.get(eq.name) ?? [];
      group.push(eq);
      byName.set(eq.name, group);
    }

    for (const [, group] of byName) {
      if (group.length <= 1) continue;

      // 保留 createdAt 最早的
      group.sort((a, b) => a.createdAt - b.createdAt);
      const [keep, ...duplicates] = group;

      for (const dup of duplicates) {
        // 把重复项的训练记录重新指向保留项
        await db.workoutSets
          .where('equipmentId')
          .equals(dup.id)
          .modify({ equipmentId: keep.id });
        await db.equipments.delete(dup.id);
      }
    }
  });

  localStorage.setItem(STORAGE_KEY, '1');
}
