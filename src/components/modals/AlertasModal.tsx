import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useAlertas } from '../../hooks/useAlertas';

interface AlertasModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AlertasModal({ isOpen, onClose }: AlertasModalProps) {
  const user = useAppStore((state) => state.user);
  const alertas = useAppStore((state) => state.alertas);
  const { updateAlertas, createAlertas } = useAlertas();

  const [formData, setFormData] = useState({
    spread_min: 1.5,
    spread_optimo: 3.0,
    dias_abierta: 3,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (alertas) {
      setFormData({
        spread_min: alertas.spread_min || 1.5,
        spread_optimo: alertas.spread_optimo || 3.0,
        dias_abierta: alertas.dias_abierta || 3,
      });
    }
  }, [alertas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (alertas) {
        await updateAlertas({
          spread_min: parseFloat(String(formData.spread_min)),
          spread_optimo: parseFloat(String(formData.spread_optimo)),
          dias_abierta: parseInt(String(formData.dias_abierta)),
        });
      } else {
        await createAlertas({
          user_id: user.id,
          spread_min: parseFloat(String(formData.spread_min)),
          spread_optimo: parseFloat(String(formData.spread_optimo)),
          dias_abierta: parseInt(String(formData.dias_abierta)),
        });
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating alerts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configurar Alertas"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-dn text-sm">{error}</div>}
        {success && <div className="text-up text-sm">✓ Alertas guardadas</div>}

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-text2 mb-1">
              Spread Mínimo (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.spread_min}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  spread_min: parseFloat(e.target.value),
                })
              }
              required
            />
            <div className="text-xs text-text3 mt-1">
              Alerta si el spread está por debajo de este valor
            </div>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">
              Spread Óptimo (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.spread_optimo}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  spread_optimo: parseFloat(e.target.value),
                })
              }
              required
            />
            <div className="text-xs text-text3 mt-1">
              Buena noticia si alcanzas este spread
            </div>
          </div>

          <div>
            <label className="block text-sm text-text2 mb-1">
              Días Posición Abierta
            </label>
            <input
              type="number"
              value={formData.dias_abierta}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dias_abierta: parseInt(e.target.value),
                })
              }
              required
            />
            <div className="text-xs text-text3 mt-1">
              Alerta si una posición está abierta más de este tiempo
            </div>
          </div>
        </div>

        <div className="bg-bg3 p-3 rounded text-sm">
          <div className="font-semibold mb-2">Resumen de alertas:</div>
          <ul className="space-y-1 text-text3">
            <li>
              • Spread {'<'} {formData.spread_min}% → Alerta de spread bajo
            </li>
            <li>
              • Spread {'≥'} {formData.spread_optimo}% → Spread óptimo
            </li>
            <li>
              • Posición abierta {'>'} {formData.dias_abierta} días → Alerta
            </li>
          </ul>
        </div>
      </form>
    </Modal>
  );
}
