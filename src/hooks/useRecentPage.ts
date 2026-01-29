import { useEffect, useState } from 'react';
import * as RRD from 'react-router-dom';

const { useLocation } = RRD as any;

export interface RecentPage {
  path: string;
  label: string;
  timestamp: number;
}

export const useRecentPage = () => {
  const location = useLocation();
  const [recents, setRecents] = useState<RecentPage[]>([]);

  useEffect(() => {
    // Load from storage
    const stored = localStorage.getItem('recent_pages');
    if (stored) {
      setRecents(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    // Update on navigation
    if (location.pathname === '/' || location.pathname.includes('login')) return;

    const label = decodeURIComponent(location.pathname.split('/').pop() || 'Dashboard')
                    .replace(/-/g, ' ')
                    .replace(/\b\w/g, l => l.toUpperCase());

    const newPage: RecentPage = {
      path: location.pathname,
      label: label.length > 15 ? label.substring(0, 12) + '...' : label,
      timestamp: Date.now()
    };

    setRecents(prev => {
      // Remove duplicates of current page
      const filtered = prev.filter(p => p.path !== newPage.path);
      // Add to front, take top 3
      const updated = [newPage, ...filtered].slice(0, 3);
      localStorage.setItem('recent_pages', JSON.stringify(updated));
      return updated;
    });
  }, [location.pathname]);

  return recents;
};