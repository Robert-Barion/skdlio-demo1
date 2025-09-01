import type { BadgeVariant } from '$lib/components/ui/badge/index.js';

// Base badge color configuration
export interface BadgeColorConfig {
  variant: BadgeVariant;
  class: string;
}

// Status-based badge colors
export interface StatusBadgeColors {
  active: BadgeColorConfig;
  inactive: BadgeColorConfig;
  pending: BadgeColorConfig;
  completed: BadgeColorConfig;
  error: BadgeColorConfig;
  warning: BadgeColorConfig;
  info: BadgeColorConfig;
  success: BadgeColorConfig;
}

// Roster-based badge colors
export interface RosterBadgeColors {
  roster: BadgeColorConfig;
  rosterType: BadgeColorConfig;
}

// Type-based badge colors for different entities
export interface TypeBadgeColors {
  location: BadgeColorConfig;
  role: BadgeColorConfig;
  roster: BadgeColorConfig;
  rosterType: BadgeColorConfig;
  weekly: BadgeColorConfig;
  biweekly: BadgeColorConfig;
  monthly: BadgeColorConfig;
  custom: BadgeColorConfig;
  default: BadgeColorConfig;
}

// Priority-based badge colors
export interface PriorityBadgeColors {
  high: BadgeColorConfig;
  medium: BadgeColorConfig;
  low: BadgeColorConfig;
  critical: BadgeColorConfig;
}

// Comprehensive badge color system
export interface BadgeColorSystem {
  roster: RosterBadgeColors;
  rosterType: RosterBadgeColors;
  status: StatusBadgeColors;
  type: TypeBadgeColors;
  priority: PriorityBadgeColors;
}

// Default badge color configurations
export const defaultBadgeColors: BadgeColorSystem = {
  roster: {
    roster: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    },
    rosterType: {
      variant: 'outline',
      class: 'bg-purple-50 text-purple-700 border-purple-200'
    }
  },
  rosterType: {
    roster: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    },
    rosterType: {
      variant: 'outline',
      class: 'bg-purple-50 text-purple-700 border-purple-200'
    }
  },
  status: {
    active: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    },
    inactive: {
      variant: 'outline',
      class: 'bg-red-50 text-red-700 border-red-200'
    },
    pending: {
      variant: 'outline',
      class: 'bg-yellow-50 text-yellow-700 border-yellow-200'
    },
    completed: {
      variant: 'outline',
      class: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    error: {
      variant: 'destructive',
      class: ''
    },
    warning: {
      variant: 'outline',
      class: 'bg-orange-50 text-orange-700 border-orange-200'
    },
    info: {
      variant: 'outline',
      class: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    success: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    }
  },
  type: {
    location: {
      variant: 'outline',
      class: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    role: {
      variant: 'outline',
      class: 'bg-purple-50 text-purple-700 border-purple-200'
    },
    weekly: {
      variant: 'outline',
      class: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    biweekly: {
      variant: 'outline',
      class: 'bg-purple-50 text-purple-700 border-purple-200'
    },
    monthly: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    },
    custom: {
      variant: 'outline',
      class: 'bg-orange-50 text-orange-700 border-orange-200'
    },
    default: {
      variant: 'outline',
      class: 'bg-yellow-50 text-yellow-700 border-yellow-200'
    },
    roster: {
      variant: 'outline',
      class: 'bg-green-50 text-green-700 border-green-200'
    },
    rosterType: {
      variant: 'outline',
      class: 'bg-purple-50 text-purple-700 border-purple-200'
    }
  },
  priority: {
    high: {
      variant: 'destructive',
      class: ''
    },
    medium: {
      variant: 'outline',
      class: 'bg-yellow-50 text-yellow-700 border-yellow-200'
    },
    low: {
      variant: 'outline',
      class: 'bg-gray-50 text-gray-700 border-gray-200'
    },
    critical: {
      variant: 'destructive',
      class: 'bg-red-100 text-red-800 border-red-300'
    }
  }
};

// Utility functions for getting badge colors
export function getStatusBadgeColor(status: keyof StatusBadgeColors): BadgeColorConfig {
  return defaultBadgeColors.status[status];
}

export function getRosterBadgeColor(roster: keyof RosterBadgeColors): BadgeColorConfig {
  return defaultBadgeColors.roster[roster];
}

export function getRosterTypeBadgeColor(rosterType: keyof RosterBadgeColors): BadgeColorConfig {
  return defaultBadgeColors.rosterType[rosterType];
}

export function getTypeBadgeColor(type: keyof TypeBadgeColors): BadgeColorConfig {
  return defaultBadgeColors.type[type];
}

export function getPriorityBadgeColor(priority: keyof PriorityBadgeColors): BadgeColorConfig {
  return defaultBadgeColors.priority[priority];
}

// Specialized functions for common use cases
export function getActiveStatusBadgeColor(isActive: boolean): BadgeColorConfig {
  return isActive ? defaultBadgeColors.status.active : defaultBadgeColors.status.inactive;
}

export function getCostCentreTypeBadgeColor(type: 'location' | 'role'): BadgeColorConfig {
  return defaultBadgeColors.type[type];
}

export function getScheduleTypeBadgeColor(scheduleType: string): BadgeColorConfig {
  const typeKey = scheduleType as keyof TypeBadgeColors;
  return defaultBadgeColors.type[typeKey] || defaultBadgeColors.type.default;
}

// Type guards for better type safety
export function isStatusKey(key: string): key is keyof StatusBadgeColors {
  return key in defaultBadgeColors.status;
}

export function isRosterKey(key: string): key is keyof RosterBadgeColors {
  return key in defaultBadgeColors.roster;
}

export function isRosterTypeKey(key: string): key is keyof RosterBadgeColors {
  return key in defaultBadgeColors.rosterType;
}

export function isTypeKey(key: string): key is keyof TypeBadgeColors {
  return key in defaultBadgeColors.type;
}

export function isPriorityKey(key: string): key is keyof PriorityBadgeColors {
  return key in defaultBadgeColors.priority;
}
