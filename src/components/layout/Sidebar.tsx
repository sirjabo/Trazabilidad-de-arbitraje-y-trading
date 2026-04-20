import { useState } from 'react';
import { usePrices } from '../../hooks/usePrices';
import { fmtARS } from '../../lib/utils';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

export function Sidebar({ currentView, onViewChange, onLogout }: SidebarProps) {
  const { precioUSDT } = usePrices();
  const [collapsed, setCollapsed] = useState(false);

  const views = [
    { id: 'resumen', label: 'Resumen', icon: '📊' },
    { id: 'activas', label: 'Posiciones Abiertas', icon: '🔴' },
    { id: 'historial', label: 'Historial', icon: '📜' },
    { id: 'analisis', label: 'Análisis', icon: '📈' },
    { id: 'wallets', label: 'Wallets', icon: '💰' },
  ];

  return (
    <div
      className={`${
        collapsed ? 'w-16' : 'w-64'
      } bg-bg1 border-r border-border h-screen flex flex-col transition-all duration-300`}
    >
      <div className="p-4 border-b border-border flex justify-between items-center">
        <h1 className={`font-bold text-accent ${collapsed ? 'hidden' : 'text-lg'}`}>
          ARB Tracker
        </h1>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-text2 hover:text-text transition-colors"
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <nav className="flex-1 p-2">
        {views.map((view) => (
          <button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            className={`w-full px-4 py-3 rounded mb-2 transition-colors text-left flex items-center gap-3 ${
              currentView === view.id
                ? 'bg-accent text-white'
                : 'text-text2 hover:bg-bg3'
            }`}
          >
            <span className="text-lg">{view.icon}</span>
            <span className={collapsed ? 'hidden' : ''}>{view.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        {!collapsed && precioUSDT && (
          <div className="text-sm">
            <div className="text-text3">USDT/ARS</div>
            <div className="text-lg font-semibold text-text">{fmtARS(precioUSDT)}</div>
          </div>
        )}

        <button
          onClick={onLogout}
          className="w-full px-4 py-2 rounded bg-bg3 text-text2 hover:text-text hover:bg-border transition-colors text-sm"
        >
          {collapsed ? '🚪' : 'Logout'}
        </button>
      </div>
    </div>
  );
}
