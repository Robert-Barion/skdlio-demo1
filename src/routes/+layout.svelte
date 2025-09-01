<script lang="ts">
  import '../app.css';
  import { Sonner } from '$lib/components/ui';
  import { page } from '$app/stores';
  
  $: isAppRoute = $page.url.pathname.startsWith('/app');
</script>

{#if isAppRoute}
  <!-- For app routes, just render the slot (app layout will handle structure) -->
  <slot />
{:else}
  <!-- For auth routes, use the 2-column layout -->
  <div class="min-h-screen flex flex-col lg:flex-row">
    <!-- Column 1: Form Content -->
    <div class="flex flex-col justify-center w-full lg:w-1/2 bg-gray-50 py-12 sm:px-6 lg:px-8 min-h-screen">
      <slot />
    </div>

    <!-- Column 2: Full background image, no content -->
    <div
      class="hidden lg:block w-0 lg:w-1/2 min-h-screen bg-cover bg-center bg-no-repeat"
      style="background-image: url('/skdlio-hero-1.avif');"
    ></div>
  </div>
{/if}

<Sonner />