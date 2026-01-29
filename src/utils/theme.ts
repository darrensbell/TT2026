// Centralized Design Tokens for THEATRETRACK (Red/Dark Professional)

export const THEME_COLORS = {
  // Main Accents (Strategic Red)
  primary: '#dc2626', // Red 600
  secondary: '#991b1b', // Red 800
  accent: '#ef4444', // Red 500
  pink: '#fb7185',
  slate: '#475569',

  // Status (Semantic)
  success: '#10b981', // Emerald
  warning: '#f59e0b', // Amber
  danger: '#dc2626', // Changed to Brand Red

  // UI Foundation (Deep Obsidian)
  bg: '#020617', // Near Black
  card: 'rgba(15, 23, 42, 0.6)', // Translucent Slate
  border: 'rgba(255, 255, 255, 0.05)',
  text: '#f8fafc', // Slate 50
  muted: '#64748b', // Slate 500

  // Chart Palette (Red-Led Professional)
  chartPalette: [
    '#dc2626',
    '#991b1b',
    '#ef4444',
    '#475569',
    '#10b981',
    '#fbbf24',
    '#1e293b',
  ],

  scales: {
    emerald: ['#064e3b', '#065f46', '#047857', '#059669', '#10b981'],
  },
};

export const getColorForString = (str: string): string => {
  if (!str) return THEME_COLORS.slate;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % THEME_COLORS.chartPalette.length;
  return THEME_COLORS.chartPalette[index];
};

export const CHART_THEME = {
  cartesianGrid: {
    strokeDasharray: '3 3',
    vertical: false,
    stroke: 'rgba(255, 255, 255, 0.03)',
  },
  xAxis: {
    axisLine: false,
    tickLine: false,
    tick: {
      fill: '#475569',
      fontSize: 10,
      fontWeight: 600,
      fontFamily: 'Inter',
    },
    dy: 10,
  },
  yAxis: {
    axisLine: false,
    tickLine: false,
    tick: {
      fill: '#475569',
      fontSize: 10,
      fontWeight: 600,
      fontFamily: 'Inter',
    },
  },
  tooltip: {
    contentStyle: {
      backgroundColor: '#0f172a',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      color: '#f8fafc',
      padding: '12px',
      fontFamily: 'Inter',
    },
    itemStyle: { fontSize: '11px', fontWeight: 600 },
    cursor: { stroke: 'rgba(255, 255, 255, 0.1)', strokeWidth: 1 },
  },
};

export const getChartTheme = () => ({ ...CHART_THEME, colors: THEME_COLORS });
