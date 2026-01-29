import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Layers,
  BrainCircuit,
  FileText,
  CornerDownLeft,
  Upload,
  Plus,
} from 'lucide-react';
import * as RRD from 'react-router-dom';
import { getAllShows } from '../../services/shows/getShows';
import { ShowDefinition } from '../../types';

interface CommandItem {
  type: 'action' | 'nav' | 'show';
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<Props> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [shows, setShows] = useState<ShowDefinition[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = RRD.useNavigate();

  useEffect(() => {
    if (isOpen) {
      getAllShows().then((data) =>
        setShows(data.filter((s) => !s.is_archived))
      );
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredItems = React.useMemo(() => {
    const q = query.toLowerCase();

    const actions: CommandItem[] = [
      {
        type: 'action',
        label: 'Import Sales CSV',
        icon: Upload,
        path: '/dashboard',
        action: 'import',
      },
      {
        type: 'action',
        label: 'Create New Production',
        icon: Plus,
        path: '/inventory',
        action: 'new',
      },
    ];

    const navItems: CommandItem[] = [
      {
        type: 'nav',
        label: 'Pulse Portfolio',
        path: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        type: 'nav',
        label: 'Production Registry',
        path: '/inventory',
        icon: Layers,
      },
      {
        type: 'nav',
        label: 'Forecasting Suite',
        path: '/intelligence',
        icon: BrainCircuit,
      },
    ];

    const showItems: CommandItem[] = Array.from(
      new Set(shows.map((s) => s.event_name))
    ).map((name: string) => ({
      type: 'show',
      label: name,
      path: `/event/${encodeURIComponent(name)}`,
      icon: FileText,
    }));

    const all: CommandItem[] = [...actions, ...navItems, ...showItems];
    return all.filter((i) => i.label.toLowerCase().includes(q)).slice(0, 10);
  }, [query, shows]);

  const handleSelect = (item: CommandItem) => {
    navigate(item.path);
    onClose();
    if (item.action)
      window.dispatchEvent(new CustomEvent(`trigger-${item.action}`));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((p) => (p + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(
          (p) => (p - 1 + filteredItems.length) % filteredItems.length
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex])
          handleSelect(filteredItems[selectedIndex]);
      } else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] px-4">
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-[#151A29] border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center px-4 py-3 border-b border-white/5">
          <Search className="w-5 h-5 text-slate-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search productions or commands..."
            className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder:text-slate-600 px-4 text-lg font-medium"
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto py-2">
          {filteredItems.map((item, idx) => (
            <div
              key={`${item.type}-${idx}`}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                idx === selectedIndex
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              {idx === selectedIndex && (
                <CornerDownLeft className="w-4 h-4 opacity-50" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
