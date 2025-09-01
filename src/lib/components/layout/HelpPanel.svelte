<script lang="ts">
  import { X } from 'lucide-svelte';
  import { helpOpen, currentTopic, closeHelp } from '$lib/stores/help';
  import { helpContent } from '$lib/constants/help';
  import { onMount, onDestroy } from 'svelte';
  import { browser } from '$app/environment';
  
  // Enhanced markdown parser function
  function parseMarkdown(markdown: string): string {
    if (!markdown) return '';
    
    let html = '';
    const lines = markdown.split('\n');
    let inOrderedList = false;
    let inUnorderedList = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Handle headers
      if (line.startsWith('# ')) {
        if (inOrderedList) {
          html += '</ol>\n';
          inOrderedList = false;
        }
        if (inUnorderedList) {
          html += '</ul>\n';
          inUnorderedList = false;
        }
        html += `<h1 class="text-2xl font-bold text-gray-900 mb-4">${line.substring(2)}</h1>\n`;
        continue;
      }
      
      if (line.startsWith('## ')) {
        if (inOrderedList) {
          html += '</ol>\n';
          inOrderedList = false;
        }
        if (inUnorderedList) {
          html += '</ul>\n';
          inUnorderedList = false;
        }
        html += `<h2 class="text-xl font-semibold text-gray-800 mb-3 mt-6">${line.substring(3)}</h2>\n`;
        continue;
      }
      
      if (line.startsWith('### ')) {
        if (inOrderedList) {
          html += '</ol>\n';
          inOrderedList = false;
        }
        if (inUnorderedList) {
          html += '</ul>\n';
          inUnorderedList = false;
        }
        const headerText = line.substring(4);
        const anchorId = headerText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        html += `<h3 id="${anchorId}" class="text-lg font-medium text-gray-700 mb-2 mt-4">${headerText}</h3>\n`;
        continue;
      }
      
      // Handle ordered lists (numbered)
      const orderedListMatch = line.match(/^(\d+)\. (.+)$/);
      if (orderedListMatch) {
        if (!inOrderedList) {
          html += '<ol class="list-decimal list-inside space-y-1 mb-4">\n';
          inOrderedList = true;
        }
        if (inUnorderedList) {
          html += '</ul>\n';
          inUnorderedList = false;
        }
        const content = orderedListMatch[2]
          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
          .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
          .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline">$1</a>');
        html += `<li class="mb-1">${content}</li>\n`;
        continue;
      }
      
      // Handle unordered lists
      if (line.startsWith('- ')) {
        if (!inUnorderedList) {
          html += '<ul class="list-disc list-inside space-y-1 mb-4">\n';
          inUnorderedList = true;
        }
        if (inOrderedList) {
          html += '</ol>\n';
          inOrderedList = false;
        }
        const content = line.substring(2)
          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
          .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
          .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline">$1</a>');
        html += `<li class="mb-1">${content}</li>\n`;
        continue;
      }
      
      // Handle empty lines - close lists
      if (line === '') {
        if (inOrderedList) {
          html += '</ol>\n';
          inOrderedList = false;
        }
        if (inUnorderedList) {
          html += '</ul>\n';
          inUnorderedList = false;
        }
        html += '\n';
        continue;
      }
      
      // Handle regular paragraphs
      if (inOrderedList) {
        html += '</ol>\n';
        inOrderedList = false;
      }
      if (inUnorderedList) {
        html += '</ul>\n';
        inUnorderedList = false;
      }
      
      const content = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline">$1</a>');
      html += `<p class="mb-3 text-gray-700 leading-relaxed">${content}</p>\n`;
    }
    
    // Close any open lists at the end
    if (inOrderedList) {
      html += '</ol>\n';
    }
    if (inUnorderedList) {
      html += '</ul>\n';
    }
    
    return html;
  }
  
  // Handle keyboard shortcuts
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && $helpOpen) {
      closeHelp();
    }
  }
  
  // Only add event listeners in the browser
  onMount(() => {
    if (browser) {
      window.addEventListener('keydown', handleKeydown);
    }
  });
  
  onDestroy(() => {
    if (browser) {
      window.removeEventListener('keydown', handleKeydown);
    }
  });
  
  // Get the current help content based on the topic
  $: content = helpContent[$currentTopic] || helpContent.general;
</script>

{#if $helpOpen}
  <!-- Overlay -->
  <div 
    class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-[60]"
    on:click={closeHelp}
    aria-hidden="true"
  ></div>
  
  <!-- Help Panel -->
  <div 
    class="fixed inset-y-0 right-0 w-full max-w-xl bg-white shadow-xl z-[60] overflow-y-auto"
    role="dialog"
    aria-modal="true"
    aria-labelledby="help-panel-title"
  >
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200">
      <h2 id="help-panel-title" class="text-lg font-medium text-gray-900">
        {content.title}
      </h2>
      <button
        type="button"
        class="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        on:click={closeHelp}
        aria-label="Close help panel"
      >
        <X class="h-6 w-6" />
      </button>
    </div>
    
    <!-- Content -->
    <div class="p-6">
      <div class="prose max-w-none text-sm">
        {@html parseMarkdown(content.content)}
      </div>
      
      {#if content.links && content.links.length > 0}
        <div class="mt-6 border-t border-gray-200 pt-4">
          <h3 class="text-sm font-medium text-gray-900">Learn more</h3>
          <ul class="mt-2 space-y-2">
            {#each content.links as link}
              <li>
                <a href={link.url} class="text-blue-600 hover:text-blue-800 text-sm">
                  {link.text}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>
  </div>
{/if}