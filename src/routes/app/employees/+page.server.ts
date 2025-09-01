import type { PageServerLoad } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';

export const load: PageServerLoad = async () => {
  try {
    const { data: employees, error } = await supabaseAdmin
      .from('employees')
      .select('*')
      .order('first_name', { ascending: true });

    if (error) {
      console.error('Error fetching employees:', error);
      return {
        employees: [],
        error: error.message
      };
    }

    return {
      employees: employees || []
    };
  } catch (err) {
    console.error('Error in employees load function:', err);
    return {
      employees: [],
      error: 'Failed to load employees'
    };
  }
};
