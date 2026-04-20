import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Trash2 } from 'lucide-react';
import type { Equipment, WorkoutSet } from '../types';
import { getEquipmentById } from '../db/equipments';
import { getSetsByEquipment, getPersonalRecord, getProgressData, deleteSet } from '../db/sets';
import ProgressChart from '../components/ProgressChart';

interface DataPoint {
  date: string;
  maxWeight: number;
}

function formatDate(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(ts));
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export default function EquipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [pr, setPr] = useState<number | null>(null);
  const [chartData, setChartData] = useState<DataPoint[]>([]);

  useEffect(() => {
    if (!id) return;
    async function load() {
      const eq = await getEquipmentById(id!);
      if (!eq) { navigate('/equipments'); return; }
      setEquipment(eq);
      const [allSets, record, progress] = await Promise.all([
        getSetsByEquipment(id!),
        getPersonalRecord(id!),
        getProgressData(id!),
      ]);
      setSets([...allSets].reverse()); // 倒序显示，最新在上
      setPr(record);
      setChartData(progress);
    }
    load();
  }, [id, navigate]);

  async function handleDeleteSet(setId: string) {
    if (!confirm('删除这一组记录？')) return;
    await deleteSet(setId);
    const [allSets, record, progress] = await Promise.all([
      getSetsByEquipment(id!),
      getPersonalRecord(id!),
      getProgressData(id!),
    ]);
    setSets([...allSets].reverse());
    setPr(record);
    setChartData(progress);
  }

  if (!equipment) return null;

  // 按日期分组历史记录
  const byDate: { date: string; ts: number; sets: WorkoutSet[] }[] = [];
  for (const set of sets) {
    const dateStr = formatDate(set.performedAt);
    const existing = byDate.find((g) => g.date === dateStr);
    if (existing) {
      existing.sets.push(set);
    } else {
      byDate.push({ date: dateStr, ts: set.performedAt, sets: [set] });
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white px-5 pt-12 pb-5 border-b border-gray-100">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 mb-4 -ml-1"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">返回</span>
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{equipment.name}</h1>
            {equipment.category && (
              <span className="mt-1 inline-block text-sm bg-blue-50 text-blue-500 px-2.5 py-0.5 rounded-full">
                {equipment.category}
              </span>
            )}
          </div>
          {pr !== null && (
            <div className="flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-2 rounded-xl">
              <Trophy size={16} />
              <span className="text-sm font-semibold">PR: {pr} kg</span>
            </div>
          )}
        </div>
      </div>

      {/* 图表 */}
      <div className="mx-5 mt-4 bg-white rounded-2xl p-4 border border-gray-100">
        <h2 className="text-sm font-semibold text-gray-500 mb-3">重量进展</h2>
        <ProgressChart data={chartData} />
      </div>

      {/* 历史记录 */}
      <div className="px-5 mt-4 space-y-4">
        <h2 className="text-sm font-semibold text-gray-500">历史记录</h2>
        {byDate.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">暂无训练记录</div>
        ) : (
          byDate.map((group) => (
            <div key={group.date} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">{group.date}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {group.sets.map((set, i) => (
                  <div key={set.id} className="flex items-center justify-between px-4 py-3 group">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-12">第{group.sets.length - i}组</span>
                      <span className="font-semibold text-gray-900">{set.weight} kg</span>
                      <span className="text-gray-400">×</span>
                      <span className="text-gray-700">{set.reps} 次</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-300">{formatTime(set.performedAt)}</span>
                      <button
                        onClick={() => handleDeleteSet(set.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
