import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ChevronRight, Search, Trash2, X } from 'lucide-react';
import type { Equipment } from '../types';
import { addEquipment, deleteEquipment } from '../db/equipments';

interface Props {
  equipments: Equipment[];
  onRefresh: () => void;
}

const CATEGORIES = ['胸', '背', '肩', '腿', '手臂', '核心', '有氧', '其他'];

export default function Equipments({ equipments, onRefresh }: Props) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = equipments.filter(
    (e) =>
      e.name.includes(search) ||
      (e.category?.includes(search) ?? false)
  );

  // 按分类分组
  const grouped = filtered.reduce<Record<string, Equipment[]>>((acc, e) => {
    const key = e.category || '其他';
    if (!acc[key]) acc[key] = [];
    acc[key].push(e);
    return acc;
  }, {});

  async function handleAdd() {
    if (!newName.trim()) return;
    setSaving(true);
    await addEquipment(newName, newCategory || undefined);
    setSaving(false);
    setNewName('');
    setNewCategory('');
    setShowAdd(false);
    onRefresh();
  }

  async function handleDelete(e: Equipment, evt: React.MouseEvent) {
    evt.preventDefault();
    if (!confirm(`确定删除「${e.name}」及其所有训练记录？`)) return;
    await deleteEquipment(e.id);
    onRefresh();
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">器械管理</h1>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700"
          >
            <Plus size={16} />
            添加
          </button>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索器械或分类..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* 列表 */}
      <div className="px-5 py-4 space-y-5">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
              {category}
            </h2>
            <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
              {items.map((equipment) => (
                <Link
                  key={equipment.id}
                  to={`/equipments/${equipment.id}`}
                  className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 group"
                >
                  <span className="font-medium text-gray-800">{equipment.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(equipment, e)}
                      className="p-1.5 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p>未找到匹配器械</p>
          </div>
        )}
      </div>

      {/* 添加器械弹窗 */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">添加器械</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">名称 *</label>
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  placeholder="例如：卧推、深蹲..."
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">分类（可选）</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setNewCategory(cat === newCategory ? '' : cat)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                        newCategory === cat
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button
                onClick={() => setShowAdd(false)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAdd}
                disabled={!newName.trim() || saving}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-40"
              >
                {saving ? '添加中...' : '添加'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
