import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import type { Equipment, WorkoutSet } from './types';
import { getAllEquipments, deduplicateEquipments } from './db/equipments';
import { getActiveSession, createSession } from './db/sets';
import NavBar from './components/NavBar';
import AddSetDialog from './components/AddSetDialog';
import Home from './pages/Home';
import Equipments from './pages/Equipments';
import EquipmentDetail from './pages/EquipmentDetail';

export default function App() {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function init() {
      // 清理历史重复数据（一次性，localStorage 标记防止重复执行）
      await deduplicateEquipments();

      const eqs = await getAllEquipments();
      setEquipments(eqs);

      // 恢复或创建 session（24小时内未结束的 session 自动恢复）
      let session = await getActiveSession();
      if (!session) session = await createSession();
      setSessionId(session.id);
    }
    init();
  }, []);

  async function refreshEquipments() {
    const eqs = await getAllEquipments();
    setEquipments(eqs);
  }

  function handleSetAdded(_set: WorkoutSet) {
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen relative">
      <Routes>
        <Route
          path="/"
          element={<Home sessionId={sessionId} refreshKey={refreshKey} />}
        />
        <Route
          path="/equipments"
          element={<Equipments equipments={equipments} onRefresh={refreshEquipments} />}
        />
        <Route path="/equipments/:id" element={<EquipmentDetail />} />
      </Routes>

      <NavBar onAddSet={() => setShowDialog(true)} />

      {showDialog && sessionId && (
        <AddSetDialog
          equipments={equipments}
          sessionId={sessionId}
          onClose={() => setShowDialog(false)}
          onSetAdded={handleSetAdded}
        />
      )}
    </div>
  );
}
