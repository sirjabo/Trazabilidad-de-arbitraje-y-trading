import { useAppStore } from '../../store/useAppStore';
import { useComputedData } from '../../hooks/useComputedData';
import { diasAbierta } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface TopbarProps {
  title: string;
  onImportCSV?: () => void;
  onImportText?: () => void;
  onAlertas?: () => void;
}

export function Topbar({ title, onImportCSV, onImportText, onAlertas }: TopbarProps) {
  const operaciones = useAppStore((state) => state.operaciones);
  const alertas = useAppStore((state) => state.alertas);
  const { operacionesAbiertas } = useComputedData();

  // Check if any open position exceeds alert threshold
  const posicionesMuyAbierta = operacionesAbiertas.filter((op) => {
    const dias = diasAbierta(op.fecha);
    return alertas?.dias_abierta && dias > alertas.dias_abierta;
  });

  return (
    <div className="bg-bg1 border-b border-border p-4 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold text-text">{title}</h2>
        {posicionesMuyAbierta.length > 0 && (
          <Badge variant="warning">
            {posicionesMuyAbierta.length} pos. > {alertas?.dias_abierta} días
          </Badge>
        )}
      </div>

      <div className="flex gap-2">
        {onImportCSV && (
          <button
            onClick={onImportCSV}
            className="px-4 py-2 bg-accent text-white rounded font-medium hover:bg-accent/90 transition-colors"
          >
            Importar CSV
          </button>
        )}
        {onImportText && (
          <button
            onClick={onImportText}
            className="px-4 py-2 bg-bg3 text-text border border-border rounded font-medium hover:bg-border transition-colors"
          >
            Importar AI
          </button>
        )}
        {onAlertas && (
          <button
            onClick={onAlertas}
            className="px-4 py-2 bg-bg3 text-text border border-border rounded font-medium hover:bg-border transition-colors"
          >
            ⚙️ Alertas
          </button>
        )}
      </div>
    </div>
  );
}
