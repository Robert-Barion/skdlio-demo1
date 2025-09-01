<script lang="ts">
  import { onMount } from 'svelte'
  import { supabase } from '$lib/supabase/client.js'
  import { getSupabaseConfig, isDevelopment } from '$lib/supabase/config.js'

  // Get server-side data
  export let data: any

  let config: any = {}
  let status = 'Loading...'
  let error: string | null = null

  onMount(async () => {
    try {
      // Get current configuration
      config = getSupabaseConfig()
      
      // Test Supabase connection
      const { data, error: supabaseError } = await supabase.from('tenant_templates').select('count').limit(1)
      
      if (supabaseError) {
        error = supabaseError.message
        status = 'Connection failed'
      } else {
        status = 'Connected successfully!'
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unknown error occurred'
      status = 'Error occurred'
    }
  })
</script>

<svelte:head>
  <title>Supabase Test</title>
</svelte:head>

<div class="container mx-auto p-8 max-w-4xl">
  <h1 class="text-3xl font-bold mb-8">Supabase Configuration Test</h1>
  
  <div class="grid gap-6">
    <!-- Environment Info -->
    <div class="bg-blue-50 p-6 rounded-lg">
      <h2 class="text-xl font-semibold mb-4">Environment</h2>
      <div class="space-y-2">
        <p><strong>Development Mode:</strong> {isDevelopment ? 'Yes' : 'No'}</p>
        <p><strong>Node Environment:</strong> {typeof process !== 'undefined' && process.env ? process.env.NODE_ENV : 'Browser'}</p>
      </div>
    </div>

    <!-- Configuration -->
    <div class="bg-green-50 p-6 rounded-lg">
      <h2 class="text-xl font-semibold mb-4">Current Configuration</h2>
      <div class="space-y-2">
        <p><strong>URL:</strong> {config.url}</p>
        <p><strong>Anon Key:</strong> {config.anonKey ? config.anonKey.substring(0, 20) + '...' : 'Not set'}</p>
        <p><strong>Service Role Key:</strong> {config.serviceRoleKey ? config.serviceRoleKey.substring(0, 20) + '...' : 'Not set'}</p>
      </div>
    </div>

    <!-- Connection Status -->
    <div class="bg-gray-50 p-6 rounded-lg">
      <h2 class="text-xl font-semibold mb-4">Connection Status</h2>
      <div class="space-y-2">
        <p><strong>Status:</strong> 
          <span class="font-mono px-2 py-1 rounded text-sm {status.includes('success') ? 'bg-green-100 text-green-800' : status.includes('failed') || status.includes('Error') ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}">
            {status}
          </span>
        </p>
        {#if error}
          <div class="bg-red-100 p-4 rounded">
            <p class="text-red-800 font-mono text-sm">{error}</p>
          </div>
        {/if}
      </div>
    </div>

    <!-- Server-Side Configuration -->
    <div class="bg-orange-50 p-6 rounded-lg">
      <h2 class="text-xl font-semibold mb-4">Server-Side Configuration</h2>
      <div class="space-y-2">
        <p><strong>URL:</strong> {data.serverConfig.url}</p>
        <p><strong>Has Anon Key:</strong> {data.serverConfig.hasAnonKey ? 'Yes' : 'No'}</p>
        <p><strong>Has Service Role Key:</strong> {data.serverConfig.hasServiceRoleKey ? 'Yes' : 'No'}</p>
        <p><strong>Anon Key Length:</strong> {data.serverConfig.anonKeyLength || 'N/A'}</p>
        <p><strong>Service Role Key Length:</strong> {data.serverConfig.serviceRoleKeyLength || 'N/A'}</p>
        <p><strong>Anon Key Start:</strong> {data.serverConfig.anonKeyStart || 'N/A'}</p>
        <p><strong>Service Role Key Start:</strong> {data.serverConfig.serviceRoleKeyStart || 'N/A'}</p>
        <p><strong>Development Mode:</strong> {data.serverConfig.isDevelopment ? 'Yes' : 'No'}</p>
        <p><strong>Server Connection:</strong> 
          <span class="font-mono px-2 py-1 rounded text-sm {data.serverConnection.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
            {data.serverConnection.success ? 'Success' : 'Failed'}
          </span>
        </p>
        {#if data.serverConnection.error}
          <div class="bg-red-100 p-4 rounded">
            <p class="text-red-800 font-mono text-sm"><strong>Error:</strong> {data.serverConnection.error}</p>
            {#if data.serverConnection.errorCode}
              <p class="text-red-800 font-mono text-sm"><strong>Error Code:</strong> {data.serverConnection.errorCode}</p>
            {/if}
          </div>
        {/if}
      </div>
    </div>

    <!-- Local Services -->
    {#if isDevelopment}
      <div class="bg-purple-50 p-6 rounded-lg">
        <h2 class="text-xl font-semibold mb-4">Local Supabase Services</h2>
        <div class="space-y-2">
          <p><strong>API:</strong> <a href="http://127.0.0.1:54321" target="_blank" class="text-blue-600 hover:underline">http://127.0.0.1:54321</a></p>
          <p><strong>Studio:</strong> <a href="http://127.0.0.1:54323" target="_blank" class="text-blue-600 hover:underline">http://127.0.0.1:54323</a></p>
          <p><strong>Database:</strong> postgresql://postgres:postgres@127.0.0.1:54322/postgres</p>
          <p><strong>Email Testing:</strong> <a href="http://127.0.0.1:54324" target="_blank" class="text-blue-600 hover:underline">http://127.0.0.1:54324</a></p>
        </div>
      </div>
    {/if}
  </div>
</div>
