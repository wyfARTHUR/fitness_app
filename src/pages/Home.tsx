import { useEffect, useState } from 'react';
import { Trophy, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Equipment, WorkoutSet } from '../types';
import { getActiveSession, getSetsBySession } from '../db/sets';
import { getEquipmentById } from '../db/equipments';

interface SessionSetGroup {
  equipment: Equipment;
  sets: WorkoutSet[];
}

interface Props {
  sessionId: string | null;
  refreshKey: number;
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

function formatDate(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(ts));
}

export default function Home({ sessionId, refreshKey }: Props) {
  const [todaySets, setTodaySets] = useState<WorkoutSet[]>([]);
  const [groups, setGroups] = useState<SessionSetGroup[]>([]);
  const [sessionStart, setSessionStart] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      if (!sessionId) {
        setTodaySets([]);
        setGroups([]);
        return;
      }

      const session = await getActiveSession();
      if (session) setSessionStart(session.startedAt);

      const sets = await getSetsBySession(sessionId);
      setTodaySets(sets);

      // 按器械分组
      const map = new Map<string, WorkoutSet[]>();
      for (const s of sets) {
        if (!map.has(s.equipmentId)) map.set(s.equipmentId, []);
        map.get(s.equipmentId)!.push(s);
      }

      const result: SessionSetGroup[] = [];
      for (const [eqId, eqSets] of map) {
        const equipment = await getEquipmentById(eqId);
        if (equipment) result.push({ equipment, sets: eqSets });
      }
      setGroups(result);
    }
    load();
  }, [sessionId, refreshKey]);

  const totalVolume = todaySets.reduce((sum, s) => sum + s.weight * s.reps, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white px-5 pt-12 pb-5 border-b border-gray-100">
        <p className="text-sm text-gray-400 mb-1">{formatDate(Date.now())}</p>
        <h1 className="text-2xl font-bold text-gray-900">今日训练</h1>
        {sessionId && sessionStart && (
          <p className="mt-1 text-sm text-blue-500">开始于 {formatTime(sessionStart)}</p>
        )}
      </div>

      {/* 统计卡片 */}
      {todaySets.length > 0 && (
        <div className="px-5 py-4 grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-gray-100">
            <p className="text-xs text-gray-400 mb-1">总组数</p>
            <p className="text-2xl font-bold text-gray-900">{todaySets.length}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-100">
            <p className="text-xs text-gray-400 mb-1">总容量</p>
            <p className="text-2xl font-bold text-gray-900">
              {totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}t` : `${totalVolume}kg`}
            </p>
          </div>
        </div>
      )}

      {/* 训练内容 */}
      <div className="px-5 space-y-3">
        {groups.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Trophy size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">今日尚未开始训练</p>
            <p className="text-sm mt-1">点击下方「记录」开始吧</p>
          </div>
        ) : (
          groups.map(({ equipment, sets }) => (
            <Link
              key={equipment.id}
              to={`/equipments/${equipment.id}`}
              className="block bg-white rounded-2xl p-4 border border-gray-100 hover:border-blue-200 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-semibold text-gray-900">{equipment.name}</span>
                  {equipment.category && (
                    <span className="ml-2 text-xs bg-blue-50 text-blue-500 px-2 py-0.5 rounded-full">
                      {equipment.category}
                    </span>
                  )}
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </div>
              <div className="flex flex-wrap gap-2">
                {sets.map((set, i) => (
                  <span
                    key={set.id}
                    className="text-sm bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium"
                  >
                    第{i + 1}组: {set.weight}kg × {set.reps}
                  </span>
                ))}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
