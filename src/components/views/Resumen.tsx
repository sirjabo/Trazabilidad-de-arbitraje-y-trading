import { useState } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { KpiCard } from '../ui/KpiCard';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import { Topbar } from '../layout/Topbar';
import { useComputedData } from '../../hooks/useComputedData';
import { fmtARS, fmtPct, fmtFecha } from '../../lib/utils';

interface ResumenProps {
  onImportCSV: () => void;
  onImportText: () => void;
  onAlertas: () => void;
}

const COLORS = ['#26a69a', '#ef5350', '#f5a623', '#2962ff', '#9c27b0', '#ff9800'];

export function Resumen({ onImportCSV, onImportText, onAlertas }: ResumenProps) {
  const { kpiData, paresOperaciones, plfPorSemana, distribucionExchanges } = useComputedData();

  const ultimasOperaciones = paresOperaciones
    .slice(0, 8)
    .map((pair) => ({
      fecha: pair.venta.fecha,
      activo: pair.compra.activo,
      exchange: pair.compra.exchange,
      montoCrypto: pair.compra.monto_crypto,
      montoARS: pair.compra.monto_ars,
      ganancia: pair.venta.ganancia_ars,
      roi: pair.compra.monto_neto
        ? ((pair.venta.ganancia_ars || 0) / (pair.compra.monto_neto || 1)) * 100
        : 0,
      spread: pair.venta.spread,
    }));

  const plfChartData = plfPorSemana.map((ganancia, idx) => ({
    week: `W${idx + 1}`,
    ganancia,
  }));

  const exchangeChartData = Object.entries(distribucionExchanges).map(
    ([exchange, ganancia]) => ({
      name: exchange,
      value: ganancia,
    })
  );

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg overflow-hidden">
      <Topbar
        title="Resumen"
        onImportCSV={onImportCSV}
        onImportText={onImportText}
        onAlertas={onAlertas}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard
            label="P&L Total"
            value={fmtARS(kpiData.totalGanancia)}
            variant={kpiData.totalGanancia >= 0 ? 'up' : 'dn'}
          />
          <KpiCard
            label="ROI Capital"
            value={fmtPct(kpiData.roi)}
            variant={kpiData.roi >= 0 ? 'up' : 'dn'}
          />
          <KpiCard
            label="Spread Promedio"
            value={fmtPct(kpiData.spreadPromedio)}
            variant={kpiData.spreadPromedio >= 1.5 ? 'up' : 'warn'}
          />
          <KpiCard
            label="Ops Cerradas"
            value={kpiData.operacionesCerradas}
          />
          <KpiCard
            label="Volumen ARS"
            value={fmtARS(kpiData.volumenARS)}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {plfChartData.length > 0 && (
            <Panel title="P&L por Semana">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={plfChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
                  <XAxis dataKey="week" stroke="#8a96aa" />
                  <YAxis stroke="#8a96aa" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e2535', border: '1px solid #252d3d' }}
                    formatter={(value) => fmtARS(Number(value))}
                  />
                  <Bar dataKey="ganancia" fill="#26a69a" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          )}

          {exchangeChartData.length > 0 && (
            <Panel title="Distribución por Exchange">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={exchangeChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${fmtARS(value)}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {exchangeChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => fmtARS(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </Panel>
          )}
        </div>

        {/* Últimas operaciones */}
        <Panel title="Últimas Operaciones Cerradas">
          <DataTable
            columns={[
              { key: 'fecha' as const, label: 'Fecha', render: (v) => fmtFecha(v) },
              { key: 'activo' as const, label: 'Activo' },
              { key: 'exchange' as const, label: 'Exchange' },
              { key: 'montoCrypto' as const, label: 'Crypto', render: (v) => v.toFixed(4) },
              { key: 'montoARS' as const, label: 'Monto ARS', render: (v) => fmtARS(v) },
              { key: 'ganancia' as const, label: 'Ganancia', render: (v) => fmtARS(v), width: '100px' },
              { key: 'roi' as const, label: 'ROI', render: (v) => fmtPct(v), width: '80px' },
              { key: 'spread' as const, label: 'Spread', render: (v) => fmtPct(v), width: '80px' },
            ]}
            data={ultimasOperaciones}
            keyExtractor={(row) => row.fecha}
          />
        </Panel>
      </div>
    </div>
  );
}
