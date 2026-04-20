import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useOperaciones } from '../../hooks/useOperaciones';
import { fmtARS } from '../../lib/utils';

interface NuevaOpModalProps {
  isOpen: boolean;
  onClose: () => void;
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

export function NuevaOpModal({ isOpen, onClose }: NuevaOpModalProps) {
  const user = useAppStore((state) => state.user);
  const wallets = useAppStore((state) => state.wallets);
  const { createOperacion } = useOperaciones();

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'p2p',
    activo: 'USDT',
    lado: 'compra',
    exchange: 'Binance',
    wallet_id: '',
    montoCrypto: '',
    precioUnitarioARS: '',
    comision: '0',
    contraparte: '',
    notas: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const montoCrypto = parseFloat(formData.montoCrypto) || 0;
  const precioUnitario = parseFloat(formData.precioUnitarioARS) || 0;
  const montoARS = montoCrypto * precioUnitario;
  const comision = parseFloat(formData.comision) || 0;
  const montoNeto = montoARS - comision;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      await createOperacion({
        user_id: user.id,
        fecha: formData.fecha + 'T00:00:00Z',
        tipo: formData.tipo as 'p2p' | 'spot',
        activo: formData.activo,
        lado: formData.lado as 'compra' | 'venta',
        exchange: formData.exchange,
        wallet_id: formData.wallet_id || null,
        monto_crypto: montoCrypto,
        precio_unitario_ars: precioUnitario || null,
        monto_ars: montoARS || null,
        comision,
        monto_neto: montoNeto,
        contraparte: formData.contraparte,
        operacion_par: null,
        ganancia_ars: null,
        spread: null,
        notas: formData.notas,
      });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error creating operation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nueva Operación"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : 'Crear'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-dn text-sm">{error}</div>}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text2 mb-1">Fecha</label>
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
            <label className="block text-sm text-text2 mb-1">Tipo</label>
            <select
              value={formData.tipo}
              onChange={(e) =>
                setFormData({ ...formData, tipo: e.target.value })
              }
            >
              <option value="p2p">P2P</option>
              <option value="spot">Spot</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Activo</label>
            <input
              type="text"
              value={formData.activo}
              onChange={(e) =>
                setFormData({ ...formData, activo: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Lado</label>
            <select
              value={formData.lado}
              onChange={(e) =>
                setFormData({ ...formData, lado: e.target.value })
              }
            >
              <option value="compra">Compra</option>
              <option value="venta">Venta</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Exchange</label>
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
            <label className="block text-sm text-text2 mb-1">Wallet</label>
            <select
              value={formData.wallet_id}
              onChange={(e) =>
                setFormData({ ...formData, wallet_id: e.target.value })
              }
            >
              <option value="">Sin wallet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Cantidad Crypto</label>
            <input
              type="number"
              step="0.0001"
              value={formData.montoCrypto}
              onChange={(e) =>
                setFormData({ ...formData, montoCrypto: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">Precio ARS</label>
            <input
              type="number"
              step="0.01"
              value={formData.precioUnitarioARS}
              onChange={(e) =>
                setFormData({ ...formData, precioUnitarioARS: e.target.value })
              }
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

          <div>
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
        <div className="bg-bg3 p-3 rounded text-sm space-y-1">
          <div>
            <strong>Monto ARS:</strong> {fmtARS(montoARS)}
          </div>
          <div>
            <strong>Comisión:</strong> {fmtARS(comision)}
          </div>
          <div>
            <strong>Monto Neto:</strong> {fmtARS(montoNeto)}
          </div>
        </div>

        <div>
          <label className="block text-sm text-text2 mb-1">Notas</label>
          <textarea
            value={formData.notas}
            onChange={(e) =>
              setFormData({ ...formData, notas: e.target.value })
            }
            rows={3}
          />
        </div>
      </form>
    </Modal>
  );
}
