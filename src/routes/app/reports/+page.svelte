<script lang="ts">
  export let data: { user: any };
</script>

<svelte:head>
  <title>Reports - SKDLio</title>
</svelte:head>

<div class="max-w-4xl mx-auto">
  <div class="bg-white shadow rounded-lg p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Reports</h1>
    </div>
    
    <div class="bg-gray-50 rounded-lg p-4 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-2">Analytics & Reports</h2>
      <p class="text-gray-600">Generate insights and reports for your business operations.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-blue-900 mb-2">Performance</h3>
        <p class="text-blue-700">Track team and system performance metrics</p>
      </div>
      
      <div class="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-green-900 mb-2">Financial</h3>
        <p class="text-green-700">Financial reports and cost analysis</p>
      </div>
      
      <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-purple-900 mb-2">Custom Reports</h3>
        <p class="text-purple-700">Create and schedule custom reports</p>
      </div>
    </div>
  </div>
</div>
