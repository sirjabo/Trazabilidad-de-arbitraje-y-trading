import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { KpiCard } from '../ui/KpiCard';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import { Topbar } from '../layout/Topbar';
import { useAppStore } from '../../store/useAppStore';
import { useComputedData } from '../../hooks/useComputedData';
import { fmtARS, fmtPct, fmtFecha } from '../../lib/utils';

interface AnalisisProps {
  onImportCSV: () => void;
  onImportText: () => void;
  onAlertas: () => void;
}

export function Analisis({ onImportCSV, onImportText, onAlertas }: AnalisisProps) {
  const { paresOperaciones, distribucionExchanges } = useComputedData();
  const operaciones = useAppStore((state) => state.operaciones);

  // KPI data
  const roiPromedio =
    paresOperaciones.length > 0
      ? paresOperaciones.reduce((sum, pair) => {
          const roi = pair.compra.monto_neto
            ? ((pair.venta.ganancia_ars || 0) / (pair.compra.monto_neto || 1)) * 100
            : 0;
          return sum + roi;
        }, 0) / paresOperaciones.length
      : 0;

  const mejorOp = paresOperaciones.reduce((best, pair) => {
    const ganancia = pair.venta.ganancia_ars || 0;
    return ganancia > (best?.venta?.ganancia_ars || 0) ? pair : best;
  }, paresOperaciones[0]);

  const peorOp = paresOperaciones.reduce((worst, pair) => {
    const ganancia = pair.venta.ganancia_ars || 0;
    return ganancia < (worst?.venta?.ganancia_ars || 0) ? pair : worst;
  }, paresOperaciones[0]);

  // Top exchanges
  const topExchanges = Object.entries(distribucionExchanges)
    .sort((a, b) => b[1] - a[1])
    .map(([name, ganancia]) => ({ name, ganancia }));

  // Top activos
  const activosData: { [key: string]: number } = {};
  paresOperaciones.forEach((pair) => {
    const activo = pair.compra.activo;
    activosData[activo] = (activosData[activo] || 0) + (pair.venta.ganancia_ars || 0);
  });
  const topActivos = Object.entries(activosData)
    .sort((a, b) => b[1] - a[1])
    .map(([activo, ganancia]) => ({ activo, ganancia }));

  // Spread por activo
  const spreadPorActivo: { [key: string]: number[] } = {};
  paresOperaciones.forEach((pair) => {
    const activo = pair.compra.activo;
    if (!spreadPorActivo[activo]) spreadPorActivo[activo] = [];
    if (pair.venta.spread) spreadPorActivo[activo].push(pair.venta.spread);
  });
  const spreadStats = Object.entries(spreadPorActivo).map(([activo, spreads]) => ({
    activo,
    promedio: spreads.reduce((a, b) => a + b, 0) / spreads.length,
  }));

  // Resumen mensual
  const mensualData: { [key: string]: { ganancia: number; ops: number } } = {};
  paresOperaciones.forEach((pair) => {
    const fecha = new Date(pair.venta.fecha);
    const key = fecha.toLocaleString('es-AR', { year: 'numeric', month: '2-digit' });
    if (!mensualData[key]) mensualData[key] = { ganancia: 0, ops: 0 };
    mensualData[key].ganancia += pair.venta.ganancia_ars || 0;
    mensualData[key].ops += 1;
  });
  const mensualResumen = Object.entries(mensualData)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([mes, data]) => ({
      mes,
      ganancia: data.ganancia,
      ops: data.ops,
      roi: (data.ganancia / paresOperaciones.length) * 100,
    }));

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg overflow-hidden">
      <Topbar
        title="Análisis"
        onImportCSV={onImportCSV}
        onImportText={onImportText}
        onAlertas={onAlertas}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KpiCard
            label="ROI Promedio"
            value={fmtPct(roiPromedio)}
            variant={roiPromedio >= 0 ? 'up' : 'dn'}
          />
          <KpiCard
            label="Mejor Operación"
            value={mejorOp ? fmtARS(mejorOp.venta.ganancia_ars || 0) : '-'}
            variant="up"
          />
          <KpiCard
            label="Peor Operación"
            value={peorOp ? fmtARS(peorOp.venta.ganancia_ars || 0) : '-'}
            variant={peorOp && (peorOp.venta.ganancia_ars || 0) < 0 ? 'dn' : 'neutral'}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {topExchanges.length > 0 && (
            <Panel title="Top Exchanges por Ganancia">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topExchanges}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
                  <XAxis dataKey="name" stroke="#8a96aa" />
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

          {topActivos.length > 0 && (
            <Panel title="Top Activos por Ganancia">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topActivos}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
                  <XAxis dataKey="activo" stroke="#8a96aa" />
                  <YAxis stroke="#8a96aa" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e2535', border: '1px solid #252d3d' }}
                    formatter={(value) => fmtARS(Number(value))}
                  />
                  <Bar dataKey="ganancia" fill="#2962ff" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          )}
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {spreadStats.length > 0 && (
            <Panel title="Spread Promedio por Activo">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={spreadStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
                  <XAxis dataKey="activo" stroke="#8a96aa" />
                  <YAxis stroke="#8a96aa" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e2535', border: '1px solid #252d3d' }}
                    formatter={(value) => fmtPct(Number(value))}
                  />
                  <Bar dataKey="promedio" fill="#f5a623" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          )}

          {mensualResumen.length > 0 && (
            <Panel title="Resumen Mensual">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mensualResumen}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
                  <XAxis dataKey="mes" stroke="#8a96aa" />
                  <YAxis stroke="#8a96aa" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e2535', border: '1px solid #252d3d' }}
                    formatter={(value) => fmtARS(Number(value))}
                  />
                  <Bar dataKey="ganancia" fill="#2962ff" />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          )}
        </div>

        {/* Tables */}
        {topExchanges.length > 0 && (
          <Panel title="Exchanges Detalle">
            <DataTable
              columns={[
                { key: 'name' as const, label: 'Exchange' },
                { key: 'ganancia' as const, label: 'Ganancia Total', render: (v) => fmtARS(v) },
              ]}
              data={topExchanges}
              keyExtractor={(row) => row.name}
            />
          </Panel>
        )}

        {topActivos.length > 0 && (
          <Panel title="Activos Detalle">
            <DataTable
              columns={[
                { key: 'activo' as const, label: 'Activo' },
                { key: 'ganancia' as const, label: 'Ganancia Total', render: (v) => fmtARS(v) },
              ]}
              data={topActivos}
              keyExtractor={(row) => row.activo}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}
