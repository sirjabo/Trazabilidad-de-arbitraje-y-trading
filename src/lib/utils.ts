export const fmtARS = (n: number | null | undefined, decimals = 0): string => {
  if (n === null || n === undefined) return '-';
  return '$' + n.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const fmtPct = (n: number | null | undefined): string => {
  if (n === null || n === undefined) return '-';
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
};

export const fmtCrypto = (n: number | null | undefined, activo: string): string => {
  if (n === null || n === undefined) return '-';
  const decimals = activo === 'BTC' ? 8 : activo === 'ETH' ? 6 : 4;
  return n.toFixed(decimals) + ' ' + activo;
};

export const fmtFecha = (iso: string): string => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-AR');
};

export const fmtFechaHora = (iso: string): string => {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('es-AR');
};

export const diasAbierta = (fechaInicio: string): number => {
  if (!fechaInicio) return 0;
  const inicio = new Date(fechaInicio);
  const ahora = new Date();
  return Math.floor((ahora.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
};

export const parseIsoDate = (iso: string): Date | null => {
  if (!iso) return null;
  return new Date(iso);
};

export const toIsoDate = (date: Date): string => {
  return date.toISOString();
};

export const formatDateInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseFormDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Date(date.toISOString());
};
