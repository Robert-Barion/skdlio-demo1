import { describe, it, expect } from 'vitest';
import {
  defaultBadgeColors,
  getStatusBadgeColor,
  getTypeBadgeColor,
  getPriorityBadgeColor,
  getActiveStatusBadgeColor,
  getCostCentreTypeBadgeColor,
  getScheduleTypeBadgeColor,
  isStatusKey,
  isTypeKey,
  isPriorityKey
} from './badge-colors.js';

describe('Badge Color System', () => {
  describe('defaultBadgeColors', () => {
    it('should have all required status colors', () => {
      expect(defaultBadgeColors.status.active).toBeDefined();
      expect(defaultBadgeColors.status.inactive).toBeDefined();
      expect(defaultBadgeColors.status.pending).toBeDefined();
      expect(defaultBadgeColors.status.completed).toBeDefined();
      expect(defaultBadgeColors.status.error).toBeDefined();
      expect(defaultBadgeColors.status.warning).toBeDefined();
      expect(defaultBadgeColors.status.info).toBeDefined();
      expect(defaultBadgeColors.status.success).toBeDefined();
    });

    it('should have all required type colors', () => {
      expect(defaultBadgeColors.type.location).toBeDefined();
      expect(defaultBadgeColors.type.role).toBeDefined();
      expect(defaultBadgeColors.type.weekly).toBeDefined();
      expect(defaultBadgeColors.type.biweekly).toBeDefined();
      expect(defaultBadgeColors.type.monthly).toBeDefined();
      expect(defaultBadgeColors.type.custom).toBeDefined();
      expect(defaultBadgeColors.type.default).toBeDefined();
    });

    it('should have all required priority colors', () => {
      expect(defaultBadgeColors.priority.high).toBeDefined();
      expect(defaultBadgeColors.priority.medium).toBeDefined();
      expect(defaultBadgeColors.priority.low).toBeDefined();
      expect(defaultBadgeColors.priority.critical).toBeDefined();
    });
  });

  describe('getStatusBadgeColor', () => {
    it('should return correct color for active status', () => {
      const result = getStatusBadgeColor('active');
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-green-50');
      expect(result.class).toContain('text-green-700');
    });

    it('should return correct color for inactive status', () => {
      const result = getStatusBadgeColor('inactive');
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-red-50');
      expect(result.class).toContain('text-red-700');
    });
  });

  describe('getTypeBadgeColor', () => {
    it('should return correct color for location type', () => {
      const result = getTypeBadgeColor('location');
      expect(result.variant).toBe('default');
    });

    it('should return correct color for role type', () => {
      const result = getTypeBadgeColor('role');
      expect(result.variant).toBe('secondary');
    });
  });

  describe('getActiveStatusBadgeColor', () => {
    it('should return active color for true', () => {
      const result = getActiveStatusBadgeColor(true);
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-green-50');
    });

    it('should return inactive color for false', () => {
      const result = getActiveStatusBadgeColor(false);
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-red-50');
    });
  });

  describe('getCostCentreTypeBadgeColor', () => {
    it('should return correct color for location', () => {
      const result = getCostCentreTypeBadgeColor('location');
      expect(result.variant).toBe('default');
    });

    it('should return correct color for role', () => {
      const result = getCostCentreTypeBadgeColor('role');
      expect(result.variant).toBe('secondary');
    });
  });

  describe('getScheduleTypeBadgeColor', () => {
    it('should return correct color for weekly', () => {
      const result = getScheduleTypeBadgeColor('weekly');
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-blue-50');
    });

    it('should return default color for unknown type', () => {
      const result = getScheduleTypeBadgeColor('unknown');
      expect(result.variant).toBe('outline');
      expect(result.class).toContain('bg-yellow-50');
    });
  });

  describe('Type guards', () => {
    it('should correctly identify status keys', () => {
      expect(isStatusKey('active')).toBe(true);
      expect(isStatusKey('inactive')).toBe(true);
      expect(isStatusKey('unknown')).toBe(false);
    });

    it('should correctly identify type keys', () => {
      expect(isTypeKey('location')).toBe(true);
      expect(isTypeKey('role')).toBe(true);
      expect(isTypeKey('unknown')).toBe(false);
    });

    it('should correctly identify priority keys', () => {
      expect(isPriorityKey('high')).toBe(true);
      expect(isPriorityKey('low')).toBe(true);
      expect(isPriorityKey('unknown')).toBe(false);
    });
  });
});
