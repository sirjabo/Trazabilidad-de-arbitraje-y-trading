import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export function usePrices() {
  const setPrecioBTC = useAppStore((state) => state.setPrecioBTC);
  const setPrecioETH = useAppStore((state) => state.setPrecioETH);
  const setPrecioUSDT = useAppStore((state) => state.setPrecioUSDT);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether&vs_currencies=ars'
        );

        if (!response.ok) throw new Error('Failed to fetch prices');

        const data = await response.json();

        if (data.bitcoin?.ars) setPrecioBTC(data.bitcoin.ars);
        if (data.ethereum?.ars) setPrecioETH(data.ethereum.ars);
        if (data.tether?.ars) setPrecioUSDT(data.tether.ars);
      } catch (err) {
        console.error('Error fetching prices:', err);
      }
    };

    fetchPrices();

    // Refresh every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, [setPrecioBTC, setPrecioETH, setPrecioUSDT]);

  return {
    precioBTC: useAppStore((state) => state.precioBTC),
    precioETH: useAppStore((state) => state.precioETH),
    precioUSDT: useAppStore((state) => state.precioUSDT),
  };
}
