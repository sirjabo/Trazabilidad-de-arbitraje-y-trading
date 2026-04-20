import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useOperaciones } from '../../hooks/useOperaciones';
import { useAlertas } from '../../hooks/useAlertas';
import { fmtARS, fmtPct } from '../../lib/utils';

interface CerrarOpModalProps {
  isOpen: boolean;
  onClose: () => void;
  operacionId: string | null;
}

const exchanges = [
  'Bybit',
  'Binance',
  'OKX',
  'Fiwind',
  'Lemon Cash',
  'Uala',
  'Brubank',
  'Naranja X',
  'Ripio',
  'Belo',
  'Buenbit',
  'Otro',
];

export function CerrarOpModal({ isOpen, onClose, operacionId }: CerrarOpModalProps) {
  const user = useAppStore((state) => state.user);
  const operaciones = useAppStore((state) => state.operaciones);
  const alertas = useAppStore((state) => state.alertas);
  const { createOperacion, updateOperacionData } = useOperaciones();
  const { updateAlertas } = useAlertas();

  const compra = operacionId
    ? operaciones.find((op) => op.id === operacionId)
    : null;

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    exchange: 'Binance',
    precioUnitarioARS: '',
    comision: '0',
    contraparte: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!compra) return null;

  const precioVenta = parseFloat(formData.precioUnitarioARS) || 0;
  const montoVenta = compra.monto_crypto * precioVenta;
  const comisionVenta = parseFloat(formData.comision) || 0;
  const montoNetoVenta = montoVenta - comisionVenta;
  const ganancia = montoNetoVenta - (compra.monto_neto || 0);
  const spread =
    compra.precio_unitario_ars && precioVenta
      ? ((precioVenta - compra.precio_unitario_ars) /
          compra.precio_unitario_ars) *
        100
      : 0;
  const roi =
    compra.monto_neto && compra.monto_neto > 0
      ? (ganancia / compra.monto_neto) * 100
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !compra) return;

    setLoading(true);
    setError(null);

    try {
      // Create venta operation
      const venta = await createOperacion({
        user_id: user.id,
        fecha: formData.fecha + 'T00:00:00Z',
        tipo: compra.tipo,
        activo: compra.activo,
        lado: 'venta',
        exchange: formData.exchange,
        wallet_id: compra.wallet_id,
        monto_crypto: compra.monto_crypto,
        precio_unitario_ars: precioVenta || null,
        monto_ars: montoVenta || null,
        comision: comisionVenta,
        monto_neto: montoNetoVenta,
        contraparte: formData.contraparte,
        operacion_par: compra.id,
        ganancia_ars: ganancia,
        spread,
        notas: `Cierre de ${compra.exchange}`,
      });

      // Update compra with operacion_par reference (optional, for consistency)
      await updateOperacionData(compra.id, {
        operacion_par: venta.id,
      });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error closing operation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cerrar Posición"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : 'Cerrar'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-dn text-sm">{error}</div>}

        {/* Compra info */}
        <div className="bg-bg3 p-3 rounded text-sm space-y-1">
          <div>
            <strong>Compra:</strong> {compra.activo} en {compra.exchange}
          </div>
          <div>
            <strong>Cantidad:</strong> {compra.monto_crypto.toFixed(4)}
          </div>
          <div>
            <strong>Precio compra:</strong> {fmtARS(compra.precio_unitario_ars)}
          </div>
          <div>
            <strong>Monto neto:</strong> {fmtARS(compra.monto_neto)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text2 mb-1">Fecha Venta</label>
            <input
              type="date"
              value={formData.fecha}
              onChange={(e) =>
                setFormData({ ...formData, fecha: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Exchange Venta</label>
            <select
              value={formData.exchange}
              onChange={(e) =>
                setFormData({ ...formData, exchange: e.target.value })
              }
            >
              {exchanges.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Precio Venta ARS</label>
            <input
              type="number"
              step="0.01"
              value={formData.precioUnitarioARS}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  precioUnitarioARS: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Comisión</label>
            <input
              type="number"
              step="0.01"
              value={formData.comision}
              onChange={(e) =>
                setFormData({ ...formData, comision: e.target.value })
              }
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm text-text2 mb-1">Contraparte</label>
            <input
              type="text"
              value={formData.contraparte}
              onChange={(e) =>
                setFormData({ ...formData, contraparte: e.target.value })
              }
            />
          </div>
        </div>

        {/* Preview */}
        <div className="bg-bg3 p-3 rounded text-sm space-y-2">
          <div className="font-semibold">Resultado de la operación:</div>
          <div>
            <strong>Monto ARS venta:</strong> {fmtARS(montoVenta)}
          </div>
          <div>
            <strong>Monto neto venta:</strong> {fmtARS(montoNetoVenta)}
          </div>
          <div
            className={
              ganancia >= 0 ? 'text-up font-semibold' : 'text-dn font-semibold'
            }
          >
            <strong>Ganancia:</strong> {fmtARS(ganancia)}
          </div>
          <div>
            <strong>Spread:</strong> {fmtPct(spread)}
          </div>
          <div>
            <strong>ROI:</strong> {fmtPct(roi)}
          </div>

          {alertas && (
            <>
              {spread > 0 && spread < (alertas.spread_min || 1.5) && (
                <div className="text-warn text-xs mt-2">
                  ⚠️ Spread por debajo del mínimo ({alertas.spread_min}%)
                </div>
              )}
              {spread >= (alertas.spread_optimo || 3) && (
                <div className="text-up text-xs">
                  ✓ Spread óptimo alcanzado ({alertas.spread_optimo}%)
                </div>
              )}
            </>
          )}
        </div>
      </form>
    </Modal>
  );
}
