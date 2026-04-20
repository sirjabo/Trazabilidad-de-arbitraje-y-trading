import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import { Badge } from '../ui/Badge';
import { Topbar } from '../layout/Topbar';
import { useComputedData } from '../../hooks/useComputedData';
import { useAppStore } from '../../store/useAppStore';
import { fmtARS, fmtCrypto, fmtFecha, diasAbierta } from '../../lib/utils';

interface ActivasProps {
  onImportCSV: () => void;
  onImportText: () => void;
  onAlertas: () => void;
  onCerrar: (opId: string) => void;
}

export function Activas({ onImportCSV, onImportText, onAlertas, onCerrar }: ActivasProps) {
  const { operacionesAbiertas } = useComputedData();
  const wallets = useAppStore((state) => state.wallets);
  const alertas = useAppStore((state) => state.alertas);

  const data = operacionesAbiertas.map((op) => {
    const wallet = wallets.find((w) => w.id === op.wallet_id);
    const dias = diasAbierta(op.fecha);
    const exceedsDays = alertas?.dias_abierta && dias > alertas.dias_abierta;

    return {
      id: op.id,
      fecha: op.fecha,
      activo: op.activo,
      exchange: op.exchange,
      wallet: wallet?.nombre || '-',
      tipo: op.tipo,
      montoCrypto: op.monto_crypto,
      precioCompra: op.precio_unitario_ars,
      montoARS: op.monto_ars,
      dias,
      exceedsDays,
    };
  });

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg overflow-hidden">
      <Topbar
        title={`Posiciones Abiertas (${operacionesAbiertas.length})`}
        onImportCSV={onImportCSV}
        onImportText={onImportText}
        onAlertas={onAlertas}
      />

      <div className="flex-1 overflow-y-auto p-6">
        <Panel>
          <DataTable
            columns={[
              { key: 'fecha' as const, label: 'Fecha', render: (v) => fmtFecha(v) },
              { key: 'activo' as const, label: 'Activo', width: '80px' },
              { key: 'exchange' as const, label: 'Exchange' },
              { key: 'wallet' as const, label: 'Wallet' },
              { key: 'tipo' as const, label: 'Tipo', width: '70px' },
              { key: 'montoCrypto' as const, label: 'Crypto', render: (v) => v.toFixed(4), width: '100px' },
              { key: 'precioCompra' as const, label: 'Precio', render: (v) => fmtARS(v), width: '100px' },
              { key: 'montoARS' as const, label: 'Monto ARS', render: (v) => fmtARS(v), width: '100px' },
              {
                key: 'dias' as const,
                label: 'Días Abierta',
                width: '100px',
                render: (v, row: any) => (
                  <span className={row.exceedsDays ? 'text-dn font-semibold' : ''}>
                    {v} días
                  </span>
                ),
              },
              {
                key: 'id' as const,
                label: 'Acción',
                width: '100px',
                render: (id) => (
                  <button
                    onClick={() => onCerrar(id)}
                    className="px-2 py-1 bg-accent text-white rounded text-xs font-medium hover:bg-accent/90"
                  >
                    Cerrar
                  </button>
                ),
              },
            ]}
            data={data}
            keyExtractor={(row) => row.id}
          />
        </Panel>
      </div>
    </div>
  );
}
