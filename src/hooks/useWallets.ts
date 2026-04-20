import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';
import type { Wallet } from '../lib/types';

export function useWallets() {
  const wallets = useAppStore((state) => state.wallets);
  const setWallets = useAppStore((state) => state.setWallets);
  const addWallet = useAppStore((state) => state.addWallet);
  const updateWallet = useAppStore((state) => state.updateWallet);
  const deleteWallet = useAppStore((state) => state.deleteWallet);

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const { data, error } = await supabase
          .from('wallets')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) throw error;
        setWallets(data || []);
      } catch (err) {
        console.error('Error fetching wallets:', err);
      }
    };

    fetchWallets();
  }, [setWallets]);

  const createWallet = async (wallet: Omit<Wallet, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('wallets')
        .insert([wallet])
        .select()
        .single();

      if (error) throw error;
      if (data) addWallet(data);
      return data;
    } catch (err) {
      console.error('Error creating wallet:', err);
      throw err;
    }
  };

  const updateWalletData = async (id: string, updates: Partial<Wallet>) => {
    try {
      const { data, error } = await supabase
        .from('wallets')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      if (data) updateWallet(data);
      return data;
    } catch (err) {
      console.error('Error updating wallet:', err);
      throw err;
    }
  };

  const deleteWalletData = async (id: string) => {
    try {
      const { error } = await supabase
        .from('wallets')
        .delete()
        .eq('id', id);

      if (error) throw error;
      deleteWallet(id);
    } catch (err) {
      console.error('Error deleting wallet:', err);
      throw err;
    }
  };

  return {
    wallets,
    createWallet,
    updateWalletData,
    deleteWalletData,
  };
}
