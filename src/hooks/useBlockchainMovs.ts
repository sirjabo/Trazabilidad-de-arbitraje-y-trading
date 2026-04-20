import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';
import type { BlockchainMov } from '../lib/types';

export function useBlockchainMovs() {
  const blockchain_movs = useAppStore((state) => state.blockchain_movs);
  const setBlockchainMovs = useAppStore((state) => state.setBlockchainMovs);

  useEffect(() => {
    const fetchMovs = async () => {
      try {
        const { data, error } = await supabase
          .from('blockchain_movs')
          .select('*')
          .order('fecha', { ascending: false });

        if (error) throw error;
        setBlockchainMovs(data || []);
      } catch (err) {
        console.error('Error fetching blockchain movs:', err);
      }
    };

    fetchMovs();
  }, [setBlockchainMovs]);

  const createBlockchainMov = async (
    mov: Omit<BlockchainMov, 'id' | 'created_at'>
  ) => {
    try {
      const { data, error } = await supabase
        .from('blockchain_movs')
        .insert([mov])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error creating blockchain mov:', err);
      throw err;
    }
  };

  const bulkCreateBlockchainMovs = async (
    movs: Array<Omit<BlockchainMov, 'id' | 'created_at'>>
  ) => {
    try {
      const { data, error } = await supabase
        .from('blockchain_movs')
        .insert(movs)
        .select();

      if (error) throw error;
      if (data) {
        setBlockchainMovs([...blockchain_movs, ...data]);
      }
      return data;
    } catch (err) {
      console.error('Error bulk creating blockchain movs:', err);
      throw err;
    }
  };

  return {
    blockchain_movs,
    createBlockchainMov,
    bulkCreateBlockchainMovs,
  };
}
