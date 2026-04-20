export type Operacion = {
  id: string;
  user_id: string;
  fecha: string;
  tipo: 'p2p' | 'spot';
  activo: string;
  lado: 'compra' | 'venta';
  exchange: string;
  wallet_id: string | null;
  monto_crypto: number;
  precio_unitario_ars: number | null;
  monto_ars: number | null;
  comision: number;
  monto_neto: number | null;
  contraparte: string;
  operacion_par: string | null;
  ganancia_ars: number | null;
  spread: number | null;
  notas: string;
  created_at: string;
};

export type Wallet = {
  id: string;
  user_id: string;
  nombre: string;
  address: string;
  chain: string;
  color: string;
  notas: string;
  created_at: string;
};

export type BlockchainMov = {
  id: string;
  user_id: string;
  wallet_id?: string | null;
  fecha: string | null;
  tipo: string | null;
  asset: string;
  chain: string | null;
  amount: number | null;
  tx_id: string | null;
  status: string | null;
  received_address: string | null;
  created_at: string;
};

export type Alertas = {
  id: string;
  user_id: string;
  spread_min: number | null;
  spread_optimo: number | null;
  dias_abierta: number | null;
  updated_at: string;
};

export type ParseCsvRequest = {
  content: string;
  filename: string;
};

export type ParseCsvResponse = {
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

export type ParseTextRequest = {
  texto: string;
};

export type ParseTextResponse = ParseCsvResponse;
