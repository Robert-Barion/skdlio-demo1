import { createClient } from '@supabase/supabase-js';

export async function handle({ event, resolve }) {
  // Get cookies from the request
  const cookies = event.request.headers.get('cookie') || '';
  
  // Parse cookies to find Supabase session
  const cookieMap = new Map();
  cookies.split(';').forEach(cookie => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      cookieMap.set(name, value);
    }
  });
  
  // Try to decode the auth token from cookie
  let user = null;
  const authToken = cookieMap.get('sb-127-auth-token');
  
  if (authToken) {
    try {
      // Decode the JWT token to get user info
      const payload = JSON.parse(atob(authToken.split('.')[1]));
      
      // Check if token is not expired
      if (payload.exp && payload.exp * 1000 > Date.now()) {
        user = {
          id: payload.sub,
          email: payload.email,
          user_metadata: payload.user_metadata || {}
        };
      }
    } catch (error) {
      // Token decoding failed, user remains null
    }
  }
  
  // Add user to event.locals for use in load functions
  event.locals.user = user;
  
  // Continue to the route
  return resolve(event);
}
