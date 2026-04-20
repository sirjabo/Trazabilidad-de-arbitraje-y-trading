import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useOperaciones } from '../../hooks/useOperaciones';
import { fmtARS } from '../../lib/utils';

interface ImportarCSVModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ParseResponse = {
  exchange: string;
  moneda: string;
  operaciones: Array<{
    fecha: string;
    lado: 'compra' | 'venta';
    montoCrypto: number;
    precioUnitarioARS: number | null;
    montoARS: number | null;
    comision: number;
    contraparte: string;
    notas: string;
  }>;
  advertencias: string[];
};

export function ImportarCSVModal({ isOpen, onClose }: ImportarCSVModalProps) {
  const user = useAppStore((state) => state.user);
  const { createOperacion } = useOperaciones();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParseResponse | null>(null);
  const [editingPreview, setEditingPreview] = useState<ParseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setLoading(true);
    setError(null);
    setParsed(null);

    try {
      const content = await selectedFile.text();
      const response = await fetch('/api/parse-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, filename: selectedFile.name }),
      });

      if (!response.ok) {
        throw new Error('Error parsing CSV');
      }

      const data: ParseResponse = await response.json();
      setParsed(data);
      setEditingPreview(JSON.parse(JSON.stringify(data))); // Deep copy
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error parsing CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!editingPreview || !user) return;

    setLoading(true);
    try {
      for (const op of editingPreview.operaciones) {
        const montoNeto = (op.montoARS || 0) - op.comision;
        await createOperacion({
          user_id: user.id,
          fecha: op.fecha,
          tipo: 'p2p',
          activo: editingPreview.moneda,
          lado: op.lado,
          exchange: editingPreview.exchange,
          wallet_id: null,
          monto_crypto: op.montoCrypto,
          precio_unitario_ars: op.precioUnitarioARS,
          monto_ars: op.montoARS,
          comision: op.comision,
          monto_neto: montoNeto,
          contraparte: op.contraparte,
          operacion_par: null,
          ganancia_ars: null,
          spread: null,
          notas: op.notas,
        });
      }

      setFile(null);
      setParsed(null);
      setEditingPreview(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error importing operations');
    } finally {
      setLoading(false);
    }
  };

  const updateOpAtIndex = (index: number, field: string, value: any) => {
    if (!editingPreview) return;
    const updated = { ...editingPreview };
    updated.operaciones[index] = { ...updated.operaciones[index], [field]: value };
    setEditingPreview(updated);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Importar CSV"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          {parsed && (
            <Button
              variant="primary"
              onClick={handleImport}
              disabled={loading}
            >
              {loading ? 'Importando...' : 'Importar'}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {!parsed && (
          <div>
            <label className="block text-sm text-text2 mb-2">Selecciona un archivo CSV</label>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileChange}
              disabled={loading}
            />
            {loading && <p className="text-text3 mt-2">Procesando con AI...</p>}
          </div>
        )}

        {error && <div className="text-dn text-sm">{error}</div>}

        {editingPreview && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-text2 mb-1">Exchange:</label>
              <input
                type="text"
                value={editingPreview.exchange}
                onChange={(e) =>
                  setEditingPreview({
                    ...editingPreview,
                    exchange: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm text-text2 mb-1">Moneda:</label>
              <input
                type="text"
                value={editingPreview.moneda}
                onChange={(e) =>
                  setEditingPreview({
                    ...editingPreview,
                    moneda: e.target.value,
                  })
                }
              />
            </div>

            {editingPreview.advertencias.length > 0 && (
              <div className="bg-warn/20 border border-warn p-3 rounded text-sm text-warn">
                <div className="font-semibold mb-1">Advertencias:</div>
                {editingPreview.advertencias.map((adv, i) => (
                  <div key={i}>• {adv}</div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-bg3">
                  <tr>
                    <th className="border border-border p-2 text-left">Fecha</th>
                    <th className="border border-border p-2 text-left">Lado</th>
                    <th className="border border-border p-2 text-right">Crypto</th>
                    <th className="border border-border p-2 text-right">Precio ARS</th>
                    <th className="border border-border p-2 text-right">Monto ARS</th>
                    <th className="border border-border p-2 text-right">Comisión</th>
                  </tr>
                </thead>
                <tbody>
                  {editingPreview.operaciones.map((op, i) => (
                    <tr key={i} className="hover:bg-bg2">
                      <td className="border border-border p-2">
                        <input
                          type="date"
                          value={op.fecha.split('T')[0]}
                          onChange={(e) =>
                            updateOpAtIndex(i, 'fecha', e.target.value + 'T00:00:00Z')
                          }
                          className="text-sm"
                        />
                      </td>
                      <td className="border border-border p-2">{op.lado}</td>
                      <td className="border border-border p-2 text-right">
                        <input
                          type="number"
                          value={op.montoCrypto}
                          onChange={(e) =>
                            updateOpAtIndex(i, 'montoCrypto', parseFloat(e.target.value))
                          }
                          className="text-sm w-24 text-right"
                        />
                      </td>
                      <td className="border border-border p-2 text-right">
                        <input
                          type="number"
                          value={op.precioUnitarioARS || ''}
                          onChange={(e) =>
                            updateOpAtIndex(
                              i,
                              'precioUnitarioARS',
                              e.target.value ? parseFloat(e.target.value) : null
                            )
                          }
                          className="text-sm w-28 text-right"
                        />
                      </td>
                      <td className="border border-border p-2 text-right">
                        <input
                          type="number"
                          value={op.montoARS || ''}
                          onChange={(e) =>
                            updateOpAtIndex(
                              i,
                              'montoARS',
                              e.target.value ? parseFloat(e.target.value) : null
                            )
                          }
                          className="text-sm w-28 text-right"
                        />
                      </td>
                      <td className="border border-border p-2 text-right">
                        <input
                          type="number"
                          value={op.comision}
                          onChange={(e) =>
                            updateOpAtIndex(i, 'comision', parseFloat(e.target.value))
                          }
                          className="text-sm w-24 text-right"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={() => {
                setFile(null);
                setParsed(null);
                setEditingPreview(null);
              }}
              className="px-4 py-2 bg-bg3 text-text border border-border rounded font-medium hover:bg-border transition-colors"
            >
              Importar otro archivo
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
