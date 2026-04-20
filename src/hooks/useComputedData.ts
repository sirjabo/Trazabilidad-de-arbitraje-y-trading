import { useMemo } from 'react';
import type { Operacion } from '../lib/types';
import { useAppStore } from '../store/useAppStore';

export function useComputedData() {
  const operaciones = useAppStore((state) => state.operaciones);

  const paresOperaciones = useMemo(() => {
    const pares: Array<{ compra: Operacion; venta: Operacion }> = [];
    const usadas = new Set<string>();

    operaciones.forEach((op) => {
      if (op.lado === 'venta' && op.operacion_par && !usadas.has(op.id)) {
        const compra = operaciones.find((o) => o.id === op.operacion_par);
        if (compra) {
          pares.push({ compra, venta: op });
          usadas.add(op.id);
          usadas.add(compra.id);
        }
      }
    });

    return pares;
  }, [operaciones]);

  const operacionesAbiertas = useMemo(() => {
    const paresIds = new Set<string>(
      paresOperaciones.flatMap((p) => [p.compra.id, p.venta.id])
    );
    return operaciones.filter((op) => op.lado === 'compra' && !paresIds.has(op.id));
  }, [operaciones, paresOperaciones]);

  const kpiData = useMemo(() => {
    const cerradas = paresOperaciones;

    const totalGanancia = cerradas.reduce((sum, pair) => {
      return sum + (pair.venta.ganancia_ars || 0);
    }, 0);

    const capitalInvertido = cerradas.reduce((sum, pair) => {
      return sum + (pair.compra.monto_neto || 0);
    }, 0);

    const roi = capitalInvertido > 0 ? (totalGanancia / capitalInvertido) * 100 : 0;

    const spreadPromedio =
      cerradas.length > 0
        ? cerradas.reduce((sum, pair) => sum + (pair.venta.spread || 0), 0) /
          cerradas.length
        : 0;

    const volumenARS = operaciones.reduce((sum, op) => {
      return sum + (op.monto_ars || 0);
    }, 0);

    return {
      totalGanancia,
      roi,
      spreadPromedio,
      operacionesCerradas: cerradas.length,
      volumenARS,
    };
  }, [operaciones, paresOperaciones]);

  const plfPorSemana = useMemo(() => {
    const semanas: { [key: string]: number } = {};

    paresOperaciones.forEach((pair) => {
      const fecha = new Date(pair.venta.fecha);
      const semana = Math.floor(fecha.getTime() / (7 * 24 * 60 * 60 * 1000));
      const key = semana.toString();

      semanas[key] = (semanas[key] || 0) + (pair.venta.ganancia_ars || 0);
    });

    return Object.entries(semanas)
      .map(([_, ganancia]) => ganancia)
      .slice(-12); // Last 12 weeks
  }, [paresOperaciones]);

  const distribucionExchanges = useMemo(() => {
    const exchanges: { [key: string]: number } = {};

    paresOperaciones.forEach((pair) => {
      const exchange = pair.compra.exchange;
      exchanges[exchange] = (exchanges[exchange] || 0) + (pair.venta.ganancia_ars || 0);
    });

    return exchanges;
  }, [paresOperaciones]);

  return {
    paresOperaciones,
    operacionesAbiertas,
    kpiData,
    plfPorSemana,
    distribucionExchanges,
  };
}
