import * as LucideIcons from 'lucide-svelte';
import type { CostCentreType } from '$lib/types';
import {
  MapPin,
  Utensils,
  Building,
  Warehouse,
  ShoppingBag,
  Factory,
  Truck,
  Wrench,
  Users,
  Megaphone,
  TrendingUp,
  Monitor,
  Heart,
  DollarSign,
  Settings,
  HelpCircle,
  Store,
  UserCheck,
  Network,
  Circle,
  Folder
} from 'lucide-svelte';

// Icon mapping for cost centre types
const costCentreTypeIcons: Record<CostCentreType, typeof MapPin> = {
  location: MapPin,
  department: Building,
  project: Folder,
  custom: Settings,
};

// Extended icon map for custom types and other icons
const extendedIconMap: Record<string, typeof MapPin> = {
  // Cost centre type icons
  ...costCentreTypeIcons,
  
  // Additional icons that might be used
  Store,
  UserCheck,
  Network,
  Circle,
  
  // Common icons
  MapPin,
  Utensils,
  Building,
  Warehouse,
  ShoppingBag,
  Factory,
  Truck,
  Wrench,
  Users,
  Megaphone,
  TrendingUp,
  Monitor,
  Heart,
  DollarSign,
  Settings,
  HelpCircle,
};

/**
 * Get icon component for a cost centre type
 */
export function getCostCentreTypeIcon(type: CostCentreType): typeof MapPin {
  return costCentreTypeIcons[type] || HelpCircle;
}

/**
 * Get icon component by name (for custom types)
 */
export function getIconComponent(iconName: string): typeof MapPin {
  // First try the extended icon map
  if (extendedIconMap[iconName]) {
    return extendedIconMap[iconName];
  }
  
  // Then try to get from LucideIcons
  const iconComponent = (LucideIcons as any)[iconName];
  if (iconComponent) {
    return iconComponent;
  }
  
  // Fallback to HelpCircle
  return HelpCircle;
}

/**
 * Get icon component with proper fallback
 */
export function getIconComponentSafe(iconName: string): typeof MapPin {
  try {
    return getIconComponent(iconName);
  } catch (error) {
    console.warn(`Icon not found: ${iconName}`, error);
    return HelpCircle;
  }
}

/**
 * Check if an icon name is valid
 */
export function isValidIcon(iconName: string): boolean {
  try {
    const icon = getIconComponent(iconName);
    // Check if it's not the fallback icon
    return icon !== HelpCircle || iconName === 'HelpCircle';
  } catch (error) {
    return false;
  }
}

/**
 * Get all available icon names
 */
export function getAvailableIconNames(): string[] {
  return Object.keys(extendedIconMap);
} 