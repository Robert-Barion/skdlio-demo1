#!/usr/bin/env node

/**
 * Create Admin User Script
 * 
 * This script creates a new admin user with a known password.
 * Run this script to create an admin user with email 'admin@example.com' and password 'password123'
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createAdminUser() {
  try {
    console.log('👤 Creating new admin user...');
    
    // Create a new admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'admin@example.com',
      password: 'password123',
      email_confirm: true,
      user_metadata: {
        name: 'Admin User',
        role: 'system_admin'
      }
    });
    
    if (error) {
      console.error('❌ Error creating admin user:', error);
      return;
    }
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: password123');
    console.log('🆔 User ID:', data.user.id);
    console.log('');
    console.log('You can now log in with these credentials.');
    
    // Assign the user to the system_admin role
    console.log('🔐 Assigning system_admin role...');
    
    // Insert into user_roles table
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({
        user_id: data.user.id,
        role_id: (await supabase.from('rbac_roles').select('id').eq('name', 'system_admin').single()).data.id
      });
    
    if (roleError) {
      console.error('❌ Error assigning role:', roleError);
    } else {
      console.log('✅ System admin role assigned successfully!');
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the script
createAdminUser();
