#!/usr/bin/env node

/**
 * Reset Admin Password Script
 * 
 * This script resets the admin user password to a known value.
 * Run this script to set the admin password to 'password123'
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function resetAdminPassword() {
  try {
    console.log('🔐 Resetting admin password...');
    
    // Update the admin user password
    const { data, error } = await supabase.auth.admin.updateUserById(
      '3f535c64-0ad8-4c1a-8137-05818f622fc5',
      {
        password: 'password123'
      }
    );
    
    if (error) {
      console.error('❌ Error resetting password:', error);
      return;
    }
    
    console.log('✅ Admin password reset successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: password123');
    console.log('');
    console.log('You can now log in with these credentials.');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the script
resetAdminPassword();
