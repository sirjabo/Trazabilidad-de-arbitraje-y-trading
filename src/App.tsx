import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { LoginPage } from './components/LoginPage';
import { Resumen } from './components/views/Resumen';
import { Activas } from './components/views/Activas';
import { Historial } from './components/views/Historial';
import { Analisis } from './components/views/Analisis';
import { Wallets } from './components/views/Wallets';
import { ImportarCSVModal } from './components/modals/ImportarCSVModal';
import { ImportarAIModal } from './components/modals/ImportarAIModal';
import { NuevaOpModal } from './components/modals/NuevaOpModal';
import { CerrarOpModal } from './components/modals/CerrarOpModal';
import { AlertasModal } from './components/modals/AlertasModal';
import { useAuth } from './hooks/useAuth';
import { useOperaciones } from './hooks/useOperaciones';
import { useWallets } from './hooks/useWallets';
import { useBlockchainMovs } from './hooks/useBlockchainMovs';
import { useAlertas } from './hooks/useAlertas';
import { usePrices } from './hooks/usePrices';

function App() {
  const { user, isLoading, logout } = useAuth();
  const { operaciones } = useOperaciones();
  const { wallets } = useWallets();
  const { blockchain_movs } = useBlockchainMovs();
  const { alertas } = useAlertas();
  usePrices();

  const [currentView, setCurrentView] = useState('resumen');
  const [showImportCSV, setShowImportCSV] = useState(false);
  const [showImportAI, setShowImportAI] = useState(false);
  const [showNewOp, setShowNewOp] = useState(false);
  const [showCerrarOp, setShowCerrarOp] = useState(false);
  const [cerrarOpId, setCerrarOpId] = useState<string | null>(null);
  const [showAlertas, setShowAlertas] = useState(false);

  const handleCerrarOp = (opId: string) => {
    setCerrarOpId(opId);
    setShowCerrarOp(true);
  };

  const handleLogout = async () => {
    await logout();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg">
        <div className="text-center">
          <div className="text-accent text-4xl mb-4">↻</div>
          <p className="text-text2">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="flex h-screen bg-bg">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {currentView === 'resumen' && (
          <Resumen
            onImportCSV={() => setShowImportCSV(true)}
            onImportText={() => setShowImportAI(true)}
            onAlertas={() => setShowAlertas(true)}
          />
        )}

        {currentView === 'activas' && (
          <Activas
            onImportCSV={() => setShowImportCSV(true)}
            onImportText={() => setShowImportAI(true)}
            onAlertas={() => setShowAlertas(true)}
            onCerrar={handleCerrarOp}
          />
        )}

        {currentView === 'historial' && (
          <Historial
            onImportCSV={() => setShowImportCSV(true)}
            onImportText={() => setShowImportAI(true)}
            onAlertas={() => setShowAlertas(true)}
          />
        )}

        {currentView === 'analisis' && (
          <Analisis
            onImportCSV={() => setShowImportCSV(true)}
            onImportText={() => setShowImportAI(true)}
            onAlertas={() => setShowAlertas(true)}
          />
        )}

        {currentView === 'wallets' && (
          <Wallets
            onImportCSV={() => setShowImportCSV(true)}
            onImportText={() => setShowImportAI(true)}
            onAlertas={() => setShowAlertas(true)}
          />
        )}
      </div>

      <ImportarCSVModal
        isOpen={showImportCSV}
        onClose={() => setShowImportCSV(false)}
      />
      <ImportarAIModal
        isOpen={showImportAI}
        onClose={() => setShowImportAI(false)}
      />
      <NuevaOpModal
        isOpen={showNewOp}
        onClose={() => setShowNewOp(false)}
      />
      <CerrarOpModal
        isOpen={showCerrarOp}
        onClose={() => {
          setShowCerrarOp(false);
          setCerrarOpId(null);
        }}
        operacionId={cerrarOpId}
      />
      <AlertasModal
        isOpen={showAlertas}
        onClose={() => setShowAlertas(false)}
      />
    </div>
  );
}

export default App;
