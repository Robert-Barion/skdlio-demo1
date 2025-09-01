#!/usr/bin/env node

/**
 * Test Login Script
 * 
 * This script tests login with different common passwords to find the correct one.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseAnonKey = process.env.PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const commonPasswords = [
  'password123',
  'password',
  '123456',
  'admin',
  'admin123',
  'test',
  'test123',
  'demo',
  'demo123',
  'supabase',
  'supabase123'
];

async function testLogin(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    return { success: true, user: data.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function testAllPasswords() {
  const users = [
    'admin@example.com',
    'demo@example.com', 
    'test@example.com'
  ];
  
  console.log('🔐 Testing login credentials...\n');
  
  for (const email of users) {
    console.log(`📧 Testing user: ${email}`);
    
    for (const password of commonPasswords) {
      const result = await testLogin(email, password);
      
      if (result.success) {
        console.log(`✅ SUCCESS! Email: ${email}, Password: ${password}`);
        console.log(`   User ID: ${result.user.id}`);
        console.log('');
        return { email, password };
      }
    }
    
    console.log(`❌ No working password found for ${email}\n`);
  }
  
  console.log('❌ No working credentials found');
  return null;
}

// Run the test
testAllPasswords();
