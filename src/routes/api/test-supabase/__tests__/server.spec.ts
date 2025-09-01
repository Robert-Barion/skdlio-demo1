import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../+server';

// Mock the Supabase client
vi.mock('../../../../lib/supabase/server.js', () => ({
  supabaseAdmin: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        limit: vi.fn()
      }))
    }))
  }
}));

describe('GET /api/test-supabase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(console.log).mockClear();
    vi.mocked(console.error).mockClear();
  });

  it('should return success response when Supabase connection works', async () => {
    const mockData = [{ name: 'Test Module' }];
    const mockLimit = vi.fn().mockResolvedValue({ data: mockData, error: null });
    const mockSelect = vi.fn(() => ({ limit: mockLimit }));
    const mockFrom = vi.fn(() => ({ select: mockSelect }));

    // Get the mocked module and set up the mock
    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      success: true,
      data: mockData,
      message: 'Supabase connection working'
    });
  });

  it('should return error response when Supabase returns an error', async () => {
    const mockError = { message: 'Database connection failed' };
    const mockLimit = vi.fn().mockResolvedValue({ data: null, error: mockError });
    const mockSelect = vi.fn(() => ({ limit: mockLimit }));
    const mockFrom = vi.fn(() => ({ select: mockSelect }));

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: 'Database connection failed'
    });
  });

  it('should handle unexpected errors gracefully', async () => {
    const mockFrom = vi.fn(() => {
      throw new Error('Unexpected database error');
    });

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: 'Unexpected database error',
      stack: expect.any(String)
    });
  });

  it('should handle non-Error exceptions', async () => {
    const mockFrom = vi.fn(() => {
      throw 'String error';
    });

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: 'Unknown error'
    });
  });

  it('should call the correct Supabase query', async () => {
    const mockLimit = vi.fn().mockResolvedValue({ data: [], error: null });
    const mockSelect = vi.fn(() => ({ limit: mockLimit }));
    const mockFrom = vi.fn(() => ({ select: mockSelect }));

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    await GET();

    expect(mockFrom).toHaveBeenCalledWith('module_definitions');
    expect(mockSelect).toHaveBeenCalledWith('name');
    expect(mockLimit).toHaveBeenCalledWith(1);
  });

  it('should log appropriate messages', async () => {
    const mockData = [{ name: 'Test Module' }];
    const mockLimit = vi.fn().mockResolvedValue({ data: mockData, error: null });
    const mockSelect = vi.fn(() => ({ limit: mockLimit }));
    const mockFrom = vi.fn(() => ({ select: mockSelect }));

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    await GET();

    expect(console.log).toHaveBeenCalledWith('Testing Supabase connection...');
    expect(console.log).toHaveBeenCalledWith('Supabase connection successful, data:', mockData);
  });

  it('should log errors when they occur', async () => {
    const mockError = { message: 'Database error' };
    const mockLimit = vi.fn().mockResolvedValue({ data: null, error: mockError });
    const mockSelect = vi.fn(() => ({ limit: mockLimit }));
    const mockFrom = vi.fn(() => ({ select: mockSelect }));

    const { supabaseAdmin } = await import('../../../../lib/supabase/server.js');
    vi.mocked(supabaseAdmin.from).mockImplementation(mockFrom);

    await GET();

    expect(console.error).toHaveBeenCalledWith('Supabase error:', mockError);
  });
});
