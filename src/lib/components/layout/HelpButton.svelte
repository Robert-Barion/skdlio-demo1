<script lang="ts">
  import { HelpCircle } from 'lucide-svelte';
  import { toggleHelp, helpOpen } from '$lib/stores/help';
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';

  let buttonRef: HTMLButtonElement;

  // Handle keyboard shortcuts
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      toggleHelp();
    }
  }

  onMount(() => {
    if (browser) {
      window.addEventListener('keydown', handleKeydown);
      
      return () => {
        window.removeEventListener('keydown', handleKeydown);
      };
    }
  });
</script>

<!-- Fixed Help Button -->
<button
  bind:this={buttonRef}
  type="button"
  class="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[var(--app-gradient)] shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500/50 {$helpOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}"
  on:click={toggleHelp}
  aria-label="Open contextual help"
  title="Press ? for help"
>
  <HelpCircle class="w-6 h-6 text-white mx-auto" />
</button>

<style>
  /* Ensure the button stays above other content */
  button {
    position: fixed;
    bottom: 1.5rem;
    right: 1.5rem;
    z-index: 50;
  }

  /* Add a subtle pulse animation on hover */
  button:hover {
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
    }
    50% {
      box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
    }
  }

  /* Ensure the button is accessible on mobile */
  @media (max-width: 768px) {
    button {
      bottom: 1rem;
      right: 1rem;
      width: 3rem;
      height: 3rem;
    }
    
    button :global(svg) {
      width: 1.25rem;
      height: 1.25rem;
    }
  }
</style> 