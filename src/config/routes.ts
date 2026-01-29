import {
  LayoutDashboard,
  Layers,
  BrainCircuit,
  Archive,
  LineChart,
} from 'lucide-react';

export const APP_ROUTES = [
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Pulse Dashboard',
    icon: LayoutDashboard,
    category: 'Portfolio',
  },
  {
    id: 'inventory',
    path: '/inventory',
    label: 'Production Registry',
    icon: Layers,
    category: 'Portfolio',
  },
  {
    id: 'intelligence',
    path: '/intelligence',
    label: 'AI Intelligence',
    icon: BrainCircuit,
    category: 'Analysis',
  },
  {
    id: 'vault',
    path: '/vault',
    label: 'Historical Vault',
    icon: Archive,
    category: 'Analysis',
  },
  {
    id: 'forecasting',
    path: '/ai-forecasting',
    label: 'Predictive Modeler',
    icon: LineChart,
    category: 'Analysis',
    hiddenInSidebar: true,
  },
];
