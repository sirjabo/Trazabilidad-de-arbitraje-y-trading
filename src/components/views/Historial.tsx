import { useState } from 'react';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import { Badge } from '../ui/Badge';
import { Topbar } from '../layout/Topbar';
import { useAppStore } from '../../store/useAppStore';
import { useComputedData } from '../../hooks/useComputedData';
import { fmtARS, fmtFecha } from '../../lib/utils';

interface HistorialProps {
  onImportCSV: () => void;
  onImportText: () => void;
  onAlertas: () => void;
}

export function Historial({ onImportCSV, onImportText, onAlertas }: HistorialProps) {
  const operaciones = useAppStore((state) => state.operaciones);
  const wallets = useAppStore((state) => state.wallets);
  const { paresOperaciones } = useComputedData();

  const [filters, setFilters] = useState({
    tipo: 'all',
    activo: 'all',
    exchange: 'all',
    lado: 'all',
    fechaDesde: '',
    fechaHasta: '',
  });

  const activosUnicos = [...new Set(operaciones.map((op) => op.activo))];
  const exchangesUnicos = [...new Set(operaciones.map((op) => op.exchange))];

  let filtered = operaciones;

  if (filters.tipo !== 'all') {
    filtered = filtered.filter((op) => op.tipo === filters.tipo);
  }
  if (filters.activo !== 'all') {
    filtered = filtered.filter((op) => op.activo === filters.activo);
  }
  if (filters.exchange !== 'all') {
    filtered = filtered.filter((op) => op.exchange === filters.exchange);
  }
  if (filters.lado !== 'all') {
    filtered = filtered.filter((op) => op.lado === filters.lado);
  }
  if (filters.fechaDesde) {
    filtered = filtered.filter((op) => new Date(op.fecha) >= new Date(filters.fechaDesde));
  }
  if (filters.fechaHasta) {
    filtered = filtered.filter((op) => new Date(op.fecha) <= new Date(filters.fechaHasta));
  }

  const data = filtered.map((op) => {
    const wallet = wallets.find((w) => w.id === op.wallet_id);
    const pair = paresOperaciones.find(
      (p) => p.compra.id === op.id || p.venta.id === op.id
    );
    const isPaired = !!pair;

    let estado = 'ABIERTA';
    let ganancia = 0;
    let roi = 0;

    if (op.lado === 'venta' && op.operacion_par) {
      estado = 'CERRADA';
      ganancia = op.ganancia_ars || 0;
      const compra = operaciones.find((o) => o.id === op.operacion_par);
      if (compra?.monto_neto) {
        roi = (ganancia / compra.monto_neto) * 100;
      }
    } else if (op.lado === 'venta') {
      estado = 'VENTA';
    }

    return {
      id: op.id,
      fecha: op.fecha,
      tipo: op.tipo,
      activo: op.activo,
      lado: op.lado,
      exchange: op.exchange,
      wallet: wallet?.nombre || '-',
      montoCrypto: op.monto_crypto,
      precio: op.precio_unitario_ars,
      monto: op.monto_ars,
      comision: op.comision,
      estado,
      ganancia,
      roi,
    };
  });

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg overflow-hidden">
      <Topbar
        title={`Historial (${filtered.length})`}
        onImportCSV={onImportCSV}
        onImportText={onImportText}
        onAlertas={onAlertas}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Filters */}
        <Panel className="bg-bg3">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-sm text-text2 mb-1">Tipo</label>
              <select
                value={filters.tipo}
                onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                className="w-full"
              >
                <option value="all">Todos</option>
                <option value="p2p">P2P</option>
                <option value="spot">Spot</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text2 mb-1">Activo</label>
              <select
                value={filters.activo}
                onChange={(e) => setFilters({ ...filters, activo: e.target.value })}
                className="w-full"
              >
                <option value="all">Todos</option>
                {activosUnicos.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-text2 mb-1">Exchange</label>
              <select
                value={filters.exchange}
                onChange={(e) => setFilters({ ...filters, exchange: e.target.value })}
                className="w-full"
              >
                <option value="all">Todos</option>
                {exchangesUnicos.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-text2 mb-1">Lado</label>
              <select
                value={filters.lado}
                onChange={(e) => setFilters({ ...filters, lado: e.target.value })}
                className="w-full"
              >
                <option value="all">Todos</option>
                <option value="compra">Compra</option>
                <option value="venta">Venta</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text2 mb-1">Desde</label>
              <input
                type="date"
                value={filters.fechaDesde}
                onChange={(e) => setFilters({ ...filters, fechaDesde: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-text2 mb-1">Hasta</label>
              <input
                type="date"
                value={filters.fechaHasta}
                onChange={(e) => setFilters({ ...filters, fechaHasta: e.target.value })}
              />
            </div>
          </div>
        </Panel>

        {/* Data Table */}
        <Panel>
          <DataTable
            columns={[
              { key: 'fecha' as const, label: 'Fecha', render: (v) => fmtFecha(v), width: '90px' },
              { key: 'tipo' as const, label: 'Tipo', width: '60px' },
              { key: 'activo' as const, label: 'Activo', width: '70px' },
              { key: 'lado' as const, label: 'Lado', width: '70px' },
              { key: 'exchange' as const, label: 'Exchange', width: '80px' },
              { key: 'wallet' as const, label: 'Wallet' },
              { key: 'montoCrypto' as const, label: 'Crypto', render: (v) => v.toFixed(4), width: '80px' },
              { key: 'precio' as const, label: 'Precio', render: (v) => fmtARS(v), width: '80px' },
              { key: 'monto' as const, label: 'Monto', render: (v) => fmtARS(v), width: '100px' },
              { key: 'comision' as const, label: 'Comisión', render: (v) => fmtARS(v), width: '80px' },
              {
                key: 'estado' as const,
                label: 'Estado',
                width: '90px',
                render: (v) => (
                  <Badge
                    variant={
                      v === 'CERRADA' ? 'success' : v === 'VENTA' ? 'neutral' : 'warning'
                    }
                  >
                    {v}
                  </Badge>
                ),
              },
              { key: 'ganancia' as const, label: 'Ganancia', render: (v) => fmtARS(v), width: '100px' },
              { key: 'roi' as const, label: 'ROI', render: (v) => (v ? v.toFixed(2) + '%' : '-'), width: '70px' },
            ]}
            data={data}
            keyExtractor={(row) => row.id}
          />
        </Panel>
      </div>
    </div>
  );
}
