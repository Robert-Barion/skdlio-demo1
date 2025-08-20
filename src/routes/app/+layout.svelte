<script lang="ts">
  // This layout provides the 2-column structure for all onboarding pages
  // Left column: Form content
  // Right column: Background image
</script>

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
