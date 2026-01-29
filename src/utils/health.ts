/**
 * ITEM 12: Unified Health Score Algorithm
 * Standardizes how production performance is visualised across the ecosystem.
 */

export interface HealthScore {
  status: 'good' | 'average' | 'critical';
  colorClass: string;
  label: string;
  occupancy: number;
}

export const getProductionHealth = (
  sold: number,
  capacity: number
): HealthScore => {
  const occupancy = capacity > 0 ? (sold / capacity) * 100 : 0;

  if (occupancy >= 80) {
    return {
      status: 'good',
      colorClass: 'emerald',
      label: 'Strong',
      occupancy: Math.round(occupancy),
    };
  }

  if (occupancy < 40) {
    return {
      status: 'critical',
      colorClass: 'rose',
      label: 'Critical',
      occupancy: Math.round(occupancy),
    };
  }

  return {
    status: 'average',
    colorClass: 'indigo',
    label: 'Tracking',
    occupancy: Math.round(occupancy),
  };
};
