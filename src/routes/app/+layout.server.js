import { redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabase/client.js';

export async function load({ locals, url }) {
  console.log('🏠 App layout load: URL:', url.pathname);
  console.log('🏠 App layout load: User in locals:', !!locals.user);
  
  // If no user in locals, redirect to login
  if (!locals.user) {
    console.log('🚫 App layout load: No user, redirecting to /');
    throw redirect(303, '/');
  }
  
  console.log('✅ App layout load: User authenticated, proceeding');
  
  // Return the user data for use in the layout
  return {
    user: locals.user
  };
}
