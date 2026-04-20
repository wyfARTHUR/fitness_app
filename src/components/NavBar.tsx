import { Link, useLocation } from 'react-router-dom';
import { Home, Dumbbell, PlusCircle } from 'lucide-react';

interface Props {
  onAddSet: () => void;
}

export default function NavBar({ onAddSet }: Props) {
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 safe-area-pb">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 px-6 text-xs font-medium transition-colors ${pathname === '/' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Home size={22} />
          <span>今日</span>
        </Link>

        <button
          onClick={onAddSet}
          className="flex flex-col items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
        >
          <PlusCircle size={32} />
          <span className="text-xs font-medium">记录</span>
        </button>

        <Link
          to="/equipments"
          className={`flex flex-col items-center gap-1 px-6 text-xs font-medium transition-colors ${pathname.startsWith('/equipments') ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Dumbbell size={22} />
          <span>器械</span>
        </Link>
      </div>
    </nav>
  );
}
