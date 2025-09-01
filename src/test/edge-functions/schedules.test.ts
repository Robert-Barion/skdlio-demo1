import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { supabase } from '$lib/supabase/client.js';

// Mock the fetch function
global.fetch = vi.fn();

describe('Schedules Edge Functions', () => {
  const mockSupabaseUrl = 'https://test.supabase.co';
  const mockAuthToken = 'mock-auth-token';

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock supabase auth
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { access_token: mockAuthToken } },
      error: null
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('schedules-get-all', () => {
    it('should fetch schedules with default parameters', async () => {
      const mockResponse = {
        schedules: [
          {
            id: '1',
            name: 'Test Schedule',
            description: 'Test description',
            scheduleType: 'weekly',
            isActive: true,
            isDefault: false,
            createdBy: 'user-1',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
            shifts: [],
            employeeCount: 0
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          pages: 1
        }
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const { getSchedules } = await import('$lib/api/schedules/schedules.js');
      const result = await getSchedules();

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-get-all?tenantId=default-tenant`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${mockAuthToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      expect(result).toEqual(mockResponse);
    });

    it('should fetch schedules with filters', async () => {
      const mockResponse = {
        schedules: [],
        pagination: { page: 1, limit: 5, total: 0, pages: 0 }
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const { getSchedules } = await import('$lib/api/schedules/schedules.js');
      await getSchedules({
        search: 'test',
        scheduleType: 'weekly',
        isActive: true,
        page: 2,
        limit: 5
      });

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-get-all?tenantId=default-tenant&search=test&scheduleType=weekly&isActive=true&page=2&limit=5`,
        expect.any(Object)
      );
    });

    it('should handle authentication errors', async () => {
      vi.mocked(supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
        error: null
      });

      const { getSchedules } = await import('$lib/api/schedules/schedules.js');
      
      await expect(getSchedules()).rejects.toThrow('User not authenticated');
    });
  });

  describe('schedules-create', () => {
    it('should create a new schedule', async () => {
      const mockSchedule = {
        id: '1',
        name: 'New Schedule',
        description: 'New description',
        scheduleType: 'weekly' as const,
        isActive: true,
        isDefault: false,
        createdBy: 'user-1',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        shifts: []
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSchedule
      } as Response);

      const { createSchedule } = await import('$lib/api/schedules/schedules.js');
      const result = await createSchedule({
        name: 'New Schedule',
        description: 'New description',
        scheduleType: 'weekly',
        shifts: []
      });

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-create`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${mockAuthToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tenantId: 'default-tenant',
            name: 'New Schedule',
            description: 'New description',
            scheduleType: 'weekly',
            shifts: []
          }),
        }
      );

      expect(result).toEqual(mockSchedule);
    });

    it('should create a schedule with shifts', async () => {
      const mockSchedule = {
        id: '1',
        name: 'Schedule with Shifts',
        scheduleType: 'weekly' as const,
        shifts: [
          {
            id: 'shift-1',
            scheduleId: '1',
            dayOfWeek: 1,
            startTime: '09:00',
            endTime: '17:00',
            breakDuration: 60,
            isWorkingDay: true,
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        ]
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSchedule
      } as Response);

      const { createSchedule } = await import('$lib/api/schedules/schedules.js');
      await createSchedule({
        name: 'Schedule with Shifts',
        scheduleType: 'weekly',
        shifts: [
          {
            dayOfWeek: 1,
            startTime: '09:00',
            endTime: '17:00',
            breakDuration: 60,
            isWorkingDay: true
          }
        ]
      });

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-create`,
        expect.objectContaining({
          body: expect.stringContaining('"shifts"')
        })
      );
    });
  });

  describe('schedules-update', () => {
    it('should update an existing schedule', async () => {
      const mockSchedule = {
        id: '1',
        name: 'Updated Schedule',
        description: 'Updated description',
        scheduleType: 'biweekly' as const,
        isActive: false,
        isDefault: true,
        shifts: []
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSchedule
      } as Response);

      const { updateSchedule } = await import('$lib/api/schedules/schedules.js');
      const result = await updateSchedule('1', {
        name: 'Updated Schedule',
        description: 'Updated description',
        scheduleType: 'biweekly',
        isActive: false,
        isDefault: true
      });

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-update?id=1`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${mockAuthToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tenantId: 'default-tenant',
            name: 'Updated Schedule',
            description: 'Updated description',
            scheduleType: 'biweekly',
            isActive: false,
            isDefault: true
          }),
        }
      );

      expect(result).toEqual(mockSchedule);
    });
  });

  describe('schedules-delete', () => {
    it('should delete a schedule', async () => {
      const mockResponse = {
        message: 'Schedule deleted successfully',
        deletedSchedule: {
          id: '1',
          name: 'Deleted Schedule'
        }
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const { deleteSchedule } = await import('$lib/api/schedules/schedules.js');
      const result = await deleteSchedule('1');

      expect(fetch).toHaveBeenCalledWith(
        `${mockSupabaseUrl}/functions/v1/schedules-delete?id=1&tenantId=default-tenant`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${mockAuthToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      expect(result).toEqual(mockResponse);
    });

    it('should handle delete errors', async () => {
      const mockError = {
        error: 'Cannot delete schedule. It has 2 active employee assignment(s).',
        details: 'Business rule violation'
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => mockError
      } as Response);

      const { deleteSchedule } = await import('$lib/api/schedules/schedules.js');
      
      await expect(deleteSchedule('1')).rejects.toThrow('Cannot delete schedule');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

      const { getSchedules } = await import('$lib/api/schedules/schedules.js');
      
      await expect(getSchedules()).rejects.toThrow('Network error');
    });

    it('should handle API errors', async () => {
      const mockError = {
        error: 'Invalid schedule type',
        details: 'Validation failed'
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => mockError
      } as Response);

      const { createSchedule } = await import('$lib/api/schedules/schedules.js');
      
      await expect(createSchedule({
        name: 'Test',
        scheduleType: 'invalid' as any
      })).rejects.toThrow('Invalid schedule type');
    });
  });
});
