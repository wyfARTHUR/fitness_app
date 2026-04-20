import { useEffect, useRef, useState } from 'react';
import { X, ChevronDown, Check } from 'lucide-react';
import type { Equipment, WorkoutSet } from '../types';
import { addSet, getLastSet } from '../db/sets';

interface Props {
  equipments: Equipment[];
  sessionId: string;
  initialEquipmentId?: string;
  onClose: () => void;
  onSetAdded: (set: WorkoutSet) => void;
}

export default function AddSetDialog({ equipments, sessionId, initialEquipmentId, onClose, onSetAdded }: Props) {
  const [equipmentId, setEquipmentId] = useState(initialEquipmentId ?? equipments[0]?.id ?? '');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [setCount, setSetCount] = useState(0);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const weightRef = useRef<HTMLInputElement>(null);

  const selectedEquipment = equipments.find((e) => e.id === equipmentId);
  const filtered = equipments.filter(
    (e) =>
      e.name.includes(search) ||
      (e.category?.includes(search) ?? false)
  );

  // 切换器械时自动带入上一组数据
  useEffect(() => {
    if (!equipmentId) return;
    getLastSet(equipmentId).then((last) => {
      if (last) {
        setWeight(String(last.weight));
        setReps(String(last.reps));
      } else {
        setWeight('');
        setReps('');
      }
    });
    setSetCount(0);
  }, [equipmentId]);

  async function handleSave() {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    if (!equipmentId || isNaN(w) || isNaN(r) || w <= 0 || r <= 0) return;

    setSaving(true);
    const set = await addSet({ equipmentId, weight: w, reps: r, sessionId });
    setSaving(false);
    setSaved(true);
    setSetCount((c) => c + 1);
    onSetAdded(set);

    setTimeout(() => setSaved(false), 1200);
    weightRef.current?.focus();
  }

  function handleSelectEquipment(id: string) {
    setEquipmentId(id);
    setSearch('');
    setShowDropdown(false);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">记录训练组</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* 器械选择 */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">器械</label>
            <button
              onClick={() => setShowDropdown((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 border border-gray-200 rounded-xl bg-white text-left hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <span className="text-gray-900">
                {selectedEquipment ? (
                  <>
                    {selectedEquipment.name}
                    {selectedEquipment.category && (
                      <span className="ml-2 text-sm text-gray-400">{selectedEquipment.category}</span>
                    )}
                  </>
                ) : (
                  <span className="text-gray-400">选择器械</span>
                )}
              </span>
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && (
              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                <div className="p-2">
                  <input
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索器械..."
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <ul className="max-h-48 overflow-y-auto divide-y divide-gray-50">
                  {filtered.map((e) => (
                    <li key={e.id}>
                      <button
                        onClick={() => handleSelectEquipment(e.id)}
                        className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 text-sm flex items-center justify-between ${e.id === equipmentId ? 'text-blue-600 bg-blue-50' : 'text-gray-700'}`}
                      >
                        <span>
                          {e.name}
                          {e.category && <span className="ml-2 text-gray-400 text-xs">{e.category}</span>}
                        </span>
                        {e.id === equipmentId && <Check size={14} />}
                      </button>
                    </li>
                  ))}
                  {filtered.length === 0 && (
                    <li className="px-4 py-3 text-sm text-gray-400 text-center">未找到匹配器械</li>
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* 重量和次数 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">重量 (kg)</label>
              <input
                ref={weightRef}
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                min="0"
                step="0.5"
                placeholder="0"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">次数</label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                min="1"
                step="1"
                placeholder="0"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 已记录组数提示 */}
          {setCount > 0 && (
            <p className="text-center text-sm text-green-600 font-medium">
              已记录 {setCount} 组 ✓
            </p>
          )}
        </div>

        {/* 按钮区 */}
        <div className="flex gap-3 px-5 pb-5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
          >
            完成
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !equipmentId || !weight || !reps}
            className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            {saved ? '已保存 ✓' : saving ? '保存中...' : '保存此组'}
          </button>
        </div>
      </div>
    </div>
  );
}
