import type { CostCentreTypeConfig } from '$lib/types';

export function getCostCentreTypeConfig(type: string): CostCentreTypeConfig {
  const configs: Record<string, CostCentreTypeConfig> = {
    location: {
      label: 'Location',
      icon: 'MapPin',
      color: '#3B82F6'
    },
    department: {
      label: 'Department',
      icon: 'Building',
      color: '#10B981'
    },
    project: {
      label: 'Project',
      icon: 'Folder',
      color: '#F59E0B'
    },
    custom: {
      label: 'Custom',
      icon: 'Settings',
      color: '#6B7280'
    }
  };

  return configs[type] || configs.custom;
}
