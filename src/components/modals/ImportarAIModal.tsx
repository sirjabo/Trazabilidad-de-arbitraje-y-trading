import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useOperaciones } from '../../hooks/useOperaciones';

interface ImportarAIModalProps {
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

export function ImportarAIModal({ isOpen, onClose }: ImportarAIModalProps) {
  const user = useAppStore((state) => state.user);
  const { createOperacion } = useOperaciones();
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!texto.trim()) {
      setError('Ingresa algo de texto');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/parse-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto }),
      });

      if (!response.ok) {
        throw new Error('Error parsing text');
      }

      const data: ParseResponse = await response.json();
      setParsed(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error parsing text');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!parsed || !user) return;

    setLoading(true);
    try {
      for (const op of parsed.operaciones) {
        const montoNeto = (op.montoARS || 0) - op.comision;
        await createOperacion({
          user_id: user.id,
          fecha: op.fecha,
          tipo: 'p2p',
          activo: parsed.moneda,
          lado: op.lado,
          exchange: parsed.exchange,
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

      setTexto('');
      setParsed(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error importing operations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Importar con AI"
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
            <label className="block text-sm text-text2 mb-2">
              Describe tus operaciones (texto libre)
            </label>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Ej: Compré 100 USDT en Binance P2P el 1 de enero a $200 cada uno..."
              className="w-full h-40 font-mono text-sm"
              disabled={loading}
            />
            <button
              onClick={handleAnalyze}
              className="mt-2 px-4 py-2 bg-accent text-white rounded font-medium hover:bg-accent/90 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Analizando...' : 'Analizar'}
            </button>
          </div>
        )}

        {error && <div className="text-dn text-sm">{error}</div>}

        {parsed && (
          <div className="space-y-4">
            <div className="bg-bg3 p-3 rounded">
              <div className="text-sm">
                <div>
                  <strong>Exchange:</strong> {parsed.exchange}
                </div>
                <div>
                  <strong>Moneda:</strong> {parsed.moneda}
                </div>
                <div>
                  <strong>Operaciones detectadas:</strong> {parsed.operaciones.length}
                </div>
              </div>
            </div>

            {parsed.advertencias.length > 0 && (
              <div className="bg-warn/20 border border-warn p-3 rounded text-sm text-warn">
                <div className="font-semibold mb-1">Advertencias:</div>
                {parsed.advertencias.map((adv, i) => (
                  <div key={i}>• {adv}</div>
                ))}
              </div>
            )}

            <div className="bg-bg2 p-3 rounded text-sm font-mono">
              <pre className="whitespace-pre-wrap break-words">
                {JSON.stringify(parsed.operaciones, null, 2)}
              </pre>
            </div>

            <button
              onClick={() => {
                setTexto('');
                setParsed(null);
              }}
              className="px-4 py-2 bg-bg3 text-text border border-border rounded font-medium hover:bg-border transition-colors"
            >
              Analizar otro texto
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
