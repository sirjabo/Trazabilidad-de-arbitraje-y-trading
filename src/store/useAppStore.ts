import { create } from 'zustand';
import type { Operacion, Wallet, BlockchainMov, Alertas } from '../lib/types';

type AppState = {
  user: { id: string; email: string } | null;
  setUser: (user: { id: string; email: string } | null) => void;

  operaciones: Operacion[];
  setOperaciones: (ops: Operacion[]) => void;
  addOperacion: (op: Operacion) => void;
  updateOperacion: (op: Operacion) => void;
  deleteOperacion: (id: string) => void;

  wallets: Wallet[];
  setWallets: (wallets: Wallet[]) => void;
  addWallet: (wallet: Wallet) => void;
  updateWallet: (wallet: Wallet) => void;
  deleteWallet: (id: string) => void;

  blockchain_movs: BlockchainMov[];
  setBlockchainMovs: (movs: BlockchainMov[]) => void;

  alertas: Alertas | null;
  setAlertas: (alertas: Alertas) => void;

  precioBTC: number | null;
  setPrecioBTC: (precio: number) => void;

  precioETH: number | null;
  setPrecioETH: (precio: number) => void;

  precioUSDT: number | null;
  setPrecioUSDT: (precio: number) => void;

  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
};

export const useAppStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  operaciones: [],
  setOperaciones: (operaciones) => set({ operaciones }),
  addOperacion: (operacion) =>
    set((state) => ({ operaciones: [...state.operaciones, operacion] })),
  updateOperacion: (operacion) =>
    set((state) => ({
      operaciones: state.operaciones.map((op) =>
        op.id === operacion.id ? operacion : op
      ),
    })),
  deleteOperacion: (id) =>
    set((state) => ({
      operaciones: state.operaciones.filter((op) => op.id !== id),
    })),

  wallets: [],
  setWallets: (wallets) => set({ wallets }),
  addWallet: (wallet) =>
    set((state) => ({ wallets: [...state.wallets, wallet] })),
  updateWallet: (wallet) =>
    set((state) => ({
      wallets: state.wallets.map((w) =>
        w.id === wallet.id ? wallet : w
      ),
    })),
  deleteWallet: (id) =>
    set((state) => ({
      wallets: state.wallets.filter((w) => w.id !== id),
    })),

  blockchain_movs: [],
  setBlockchainMovs: (blockchain_movs) => set({ blockchain_movs }),

  alertas: null,
  setAlertas: (alertas) => set({ alertas }),

  precioBTC: null,
  setPrecioBTC: (precioBTC) => set({ precioBTC }),

  precioETH: null,
  setPrecioETH: (precioETH) => set({ precioETH }),

  precioUSDT: null,
  setPrecioUSDT: (precioUSDT) => set({ precioUSDT }),

  isLoading: false,
  setIsLoading: (isLoading) => set({ isLoading }),
}));
