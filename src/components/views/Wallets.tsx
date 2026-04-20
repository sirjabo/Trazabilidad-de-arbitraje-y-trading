import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import { Button } from '../ui/Button';
import { Topbar } from '../layout/Topbar';
import { useAppStore } from '../../store/useAppStore';
import { useWallets } from '../../hooks/useWallets';
import { fmtARS, fmtFecha } from '../../lib/utils';

interface WalletsProps {
  onImportCSV: () => void;
  onImportText: () => void;
  onAlertas: () => void;
  onNewWallet?: () => void;
}

const COLORS = ['#26a69a', '#ef5350', '#f5a623', '#2962ff', '#9c27b0', '#ff9800', '#8bc34a'];

export function Wallets({
  onImportCSV,
  onImportText,
  onAlertas,
  onNewWallet,
}: WalletsProps) {
  const wallets = useAppStore((state) => state.wallets);
  const operaciones = useAppStore((state) => state.operaciones);
  const blockchain_movs = useAppStore((state) => state.blockchain_movs);

  // Calculate capital por wallet
  const capitalPorWallet = wallets.map((wallet) => {
    const capital = operaciones
      .filter((op) => op.wallet_id === wallet.id && op.lado === 'compra')
      .reduce((sum, op) => sum + (op.monto_neto || 0), 0);

    return {
      name: wallet.nombre,
      value: capital,
      wallet,
    };
  });

  const capitalChartData = capitalPorWallet.filter((item) => item.value > 0);

  const walletDetails = wallets.map((wallet) => {
    const ops = operaciones.filter((op) => op.wallet_id === wallet.id);
    const capital = ops
      .filter((op) => op.lado === 'compra')
      .reduce((sum, op) => sum + (op.monto_neto || 0), 0);
    const deposits = blockchain_movs
      .filter((mov) => mov.wallet_id === wallet.id && mov.tipo === 'Deposit')
      .reduce((sum, mov) => sum + (mov.amount || 0), 0);
    const withdraws = blockchain_movs
      .filter((mov) => mov.wallet_id === wallet.id && mov.tipo === 'Withdraw')
      .reduce((sum, mov) => sum + (mov.amount || 0), 0);

    return {
      id: wallet.id,
      nombre: wallet.nombre,
      chain: wallet.chain,
      address: wallet.address ? wallet.address.slice(0, 10) + '...' : '-',
      capital,
      operaciones: ops.length,
    };
  });

  const movementData = blockchain_movs
    .sort((a, b) => new Date(b.fecha || 0).getTime() - new Date(a.fecha || 0).getTime())
    .slice(0, 20)
    .map((mov) => ({
      id: mov.id,
      fecha: mov.fecha,
      tipo: mov.tipo,
      asset: mov.asset,
      chain: mov.chain,
      amount: mov.amount,
      status: mov.status,
      wallet: wallets.find((w) => w.id === mov.wallet_id)?.nombre || '-',
    }));

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg overflow-hidden">
      <Topbar
        title={`Wallets (${wallets.length})`}
        onImportCSV={onImportCSV}
        onImportText={onImportText}
        onAlertas={onAlertas}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Wallet Capital Distribution */}
        {capitalChartData.length > 0 && (
          <Panel title="Capital por Wallet">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={capitalChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${fmtARS(value)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {capitalChartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <ResponsiveContainer />
              </PieChart>
            </ResponsiveContainer>
          </Panel>
        )}

        {/* Wallets Table */}
        <Panel title="Wallets" className="flex justify-between items-center mb-4">
          <div className="w-full">
            <DataTable
              columns={[
                { key: 'nombre' as const, label: 'Nombre' },
                { key: 'chain' as const, label: 'Chain' },
                { key: 'address' as const, label: 'Address', width: '120px' },
                {
                  key: 'capital' as const,
                  label: 'Capital',
                  render: (v) => fmtARS(v),
                  width: '100px',
                },
                { key: 'operaciones' as const, label: 'Operaciones', width: '100px' },
              ]}
              data={walletDetails}
              keyExtractor={(row) => row.id}
            />
          </div>
        </Panel>

        {/* Blockchain Movements */}
        {movementData.length > 0 && (
          <Panel title="Movimientos Blockchain (últimos 20)">
            <DataTable
              columns={[
                {
                  key: 'fecha' as const,
                  label: 'Fecha',
                  render: (v) => (v ? fmtFecha(v) : '-'),
                  width: '100px',
                },
                { key: 'tipo' as const, label: 'Tipo', width: '80px' },
                { key: 'asset' as const, label: 'Asset', width: '70px' },
                { key: 'chain' as const, label: 'Chain', width: '70px' },
                { key: 'amount' as const, label: 'Monto', render: (v) => v?.toFixed(4) || '-', width: '100px' },
                { key: 'status' as const, label: 'Status', width: '80px' },
                { key: 'wallet' as const, label: 'Wallet' },
              ]}
              data={movementData}
              keyExtractor={(row) => row.id}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}
