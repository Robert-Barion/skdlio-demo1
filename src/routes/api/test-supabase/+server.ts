import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '../../../lib/supabase/server.js';

export const GET: RequestHandler = async () => {
  try {
    console.log('Testing Supabase connection...');
    
    // Test basic connection
    const { data, error } = await supabaseAdmin
      .from('module_definitions')
      .select('name')
      .limit(1);

    if (error) {
      console.error('Supabase error:', error);
      return json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    console.log('Supabase connection successful, data:', data);
    
    return json({
      success: true,
      data: data,
      message: 'Supabase connection working'
    });
  } catch (error) {
    console.error('Test endpoint error:', error);
    return json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
};
