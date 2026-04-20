import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';
import type { Operacion } from '../lib/types';

export function useOperaciones() {
  const operaciones = useAppStore((state) => state.operaciones);
  const setOperaciones = useAppStore((state) => state.setOperaciones);
  const addOperacion = useAppStore((state) => state.addOperacion);
  const updateOperacion = useAppStore((state) => state.updateOperacion);
  const deleteOperacion = useAppStore((state) => state.deleteOperacion);

  useEffect(() => {
    const fetchOperaciones = async () => {
      try {
        const { data, error } = await supabase
          .from('operaciones')
          .select('*')
          .order('fecha', { ascending: false });

        if (error) throw error;
        setOperaciones(data || []);
      } catch (err) {
        console.error('Error fetching operaciones:', err);
      }
    };

    fetchOperaciones();
  }, [setOperaciones]);

  const createOperacion = async (op: Omit<Operacion, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('operaciones')
        .insert([op])
        .select()
        .single();

      if (error) throw error;
      if (data) addOperacion(data);
      return data;
    } catch (err) {
      console.error('Error creating operacion:', err);
      throw err;
    }
  };

  const updateOperacionData = async (id: string, updates: Partial<Operacion>) => {
    try {
      const { data, error } = await supabase
        .from('operaciones')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      if (data) updateOperacion(data);
      return data;
    } catch (err) {
      console.error('Error updating operacion:', err);
      throw err;
    }
  };

  const deleteOperacionData = async (id: string) => {
    try {
      const { error } = await supabase
        .from('operaciones')
        .delete()
        .eq('id', id);

      if (error) throw error;
      deleteOperacion(id);
    } catch (err) {
      console.error('Error deleting operacion:', err);
      throw err;
    }
  };

  return {
    operaciones,
    createOperacion,
    updateOperacionData,
    deleteOperacionData,
  };
}
