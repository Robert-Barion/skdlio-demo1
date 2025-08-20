import { describe, it, expect } from 'vitest';
import { getIconComponent, getCostCentreTypeIcon, isValidIcon } from './iconUtils';
import type { CostCentreType } from '$lib/types';
import { MapPin, Building, HelpCircle } from 'lucide-svelte';

describe('Icon Utils', () => {
  describe('getIconComponent', () => {
    it('should return correct icon for valid icon name', () => {
      const icon = getIconComponent('MapPin');
      expect(icon).toBe(MapPin);
    });

    it('should return HelpCircle for invalid icon name', () => {
      const icon = getIconComponent('InvalidIcon');
      expect(icon).toBe(HelpCircle);
    });

    it('should handle cost centre type icons', () => {
      const icon = getIconComponent('Building');
      expect(icon).toBe(Building);
    });
  });

  describe('getCostCentreTypeIcon', () => {
    it('should return correct icon for valid cost centre type', () => {
      const icon = getCostCentreTypeIcon('location' as CostCentreType);
      expect(icon).toBe(MapPin);
    });

    it('should return HelpCircle for invalid cost centre type', () => {
      const icon = getCostCentreTypeIcon('INVALID' as any);
      expect(icon).toBe(HelpCircle);
    });
  });

  describe('isValidIcon', () => {
    it('should return true for valid icon names', () => {
      expect(isValidIcon('MapPin')).toBe(true);
      expect(isValidIcon('Building')).toBe(true);
    });

    it('should return false for invalid icon names', () => {
      expect(isValidIcon('InvalidIcon')).toBe(false);
    });
  });
}); 