import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';
import type { Alertas } from '../lib/types';

export function useAlertas() {
  const alertas = useAppStore((state) => state.alertas);
  const setAlertas = useAppStore((state) => state.setAlertas);
  const user = useAppStore((state) => state.user);

  useEffect(() => {
    if (!user) return;

    const fetchAlertas = async () => {
      try {
        const { data, error } = await supabase
          .from('alertas')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') throw error;

        if (data) {
          setAlertas(data);
        }
      } catch (err) {
        console.error('Error fetching alertas:', err);
      }
    };

    fetchAlertas();
  }, [user, setAlertas]);

  const updateAlertas = async (updates: Partial<Alertas>) => {
    if (!user || !alertas) return;

    try {
      const { data, error } = await supabase
        .from('alertas')
        .update(updates)
        .eq('id', alertas.id)
        .select()
        .single();

      if (error) throw error;
      if (data) setAlertas(data);
      return data;
    } catch (err) {
      console.error('Error updating alertas:', err);
      throw err;
    }
  };

  const createAlertas = async (alerts: Omit<Alertas, 'id' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('alertas')
        .insert([alerts])
        .select()
        .single();

      if (error) throw error;
      if (data) setAlertas(data);
      return data;
    } catch (err) {
      console.error('Error creating alertas:', err);
      throw err;
    }
  };

  return {
    alertas,
    updateAlertas,
    createAlertas,
  };
}
