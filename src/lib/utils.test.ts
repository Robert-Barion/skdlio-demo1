import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('Utils', () => {
  describe('cn', () => {
    it('should merge class names correctly', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
      expect(cn('p-4', 'p-2')).toBe('p-2');
      expect(cn('bg-red-500', 'bg-blue-500', 'bg-green-500')).toBe('bg-green-500');
    });

    it('should handle conditional classes', () => {
      expect(cn('base-class', true && 'conditional-class')).toBe('base-class conditional-class');
      expect(cn('base-class', false && 'conditional-class')).toBe('base-class');
      expect(cn('base-class', null, undefined, 'valid-class')).toBe('base-class valid-class');
    });

    it('should handle arrays and objects', () => {
      expect(cn(['class1', 'class2'], 'class3')).toBe('class1 class2 class3');
      expect(cn({ 'conditional-class': true, 'other-class': false })).toBe('conditional-class');
      expect(cn('base', { 'conditional': true }, 'end')).toBe('base conditional end');
    });

    it('should handle empty inputs', () => {
      expect(cn()).toBe('');
      expect(cn('')).toBe('');
      expect(cn(null, undefined, '')).toBe('');
    });

    it('should handle complex combinations', () => {
      expect(cn(
        'base-class',
        'text-red-500',
        { 'bg-blue-500': true, 'p-4': false },
        ['nested', 'classes'],
        'text-blue-500'
      )).toBe('base-class bg-blue-500 nested classes text-blue-500');
    });

    it('should deduplicate conflicting classes', () => {
      expect(cn('text-red-500 text-blue-500')).toBe('text-blue-500');
      expect(cn('p-4 m-2', 'p-2 m-4')).toBe('p-2 m-4');
    });
  });
});
