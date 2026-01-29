import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { salesService } from '../services/salesService';
import { getSystemStatus } from '../services/admin/getSystemStatus';

interface PortfolioContextType {
  data: any | null;
  system: { online: boolean; latency: number; count: number };
  loading: boolean;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(
  undefined
);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [system, setSystem] = useState({ online: true, latency: 0, count: 0 });

  const refresh = useCallback(async () => {
    try {
      const [summaries, sStatus] = await Promise.all([
        salesService.getSummaries(),
        getSystemStatus(),
      ]);
      setData({ summaries });
      setSystem({
        online: sStatus.isConnected,
        latency: sStatus.latencyMs,
        count: sStatus.recordCount,
      });
    } catch (e) {
      console.error('Pulse sync failed', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, [refresh]);

  return (
    <PortfolioContext.Provider value={{ data, system, loading, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context)
    throw new Error('usePortfolio must be used within PortfolioProvider');
  return context;
};
