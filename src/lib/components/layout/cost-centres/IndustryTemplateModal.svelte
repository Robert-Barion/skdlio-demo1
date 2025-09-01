<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
  import { Badge } from '$lib/components/ui/badge';
  import { Building2, Users, CheckCircle, AlertTriangle, Loader2 } from 'lucide-svelte';
  import type { IndustryTemplate } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';

  export let tenantId: string = 'default';
  export let open: boolean = false;

  const dispatch = createEventDispatcher();
  const costCentreService = new CostCentreService(tenantId);

  // State
  let templates: IndustryTemplate[] = [];
  let selectedTemplate: IndustryTemplate | null = null;
  let loading = false;
  let applying = false;
  let error: string | null = null;

  // Load templates
  async function loadTemplates() {
    try {
      loading = true;
      error = null;
      templates = await costCentreService.getIndustryTemplates();
    } catch (err) {
      console.error('Error loading templates:', err);
      error = err instanceof Error ? err.message : 'Failed to load templates';
    } finally {
      loading = false;
    }
  }

  // Apply template
  async function applyTemplate(template: IndustryTemplate) {
    try {
      applying = true;
      error = null;

      await costCentreService.applyIndustryTemplate(template.id);
      
      dispatch('applied', { template });
    } catch (err) {
      console.error('Error applying template:', err);
      error = err instanceof Error ? err.message : 'Failed to apply template';
    } finally {
      applying = false;
    }
  }

  function handleClose() {
    if (!applying) {
      dispatch('close');
    }
  }

  onMount(() => {
    if (open) {
      loadTemplates();
    }
  });

  $: if (open && templates.length === 0 && !loading) {
    loadTemplates();
  }
</script>

<Dialog bind:open>
  <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Apply Industry Template</DialogTitle>
      <DialogDescription>
        Choose an industry template to quickly set up your cost centres with pre-configured locations and roles.
      </DialogDescription>
    </DialogHeader>

    <!-- Error Display -->
    {#if error}
      <div class="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
        <AlertTriangle class="h-4 w-4 text-destructive" />
        <span class="text-sm text-destructive">{error}</span>
      </div>
    {/if}

    <!-- Loading State -->
    {#if loading}
      <div class="flex items-center justify-center py-12">
        <div class="flex items-center gap-2">
          <Loader2 class="h-4 w-4 animate-spin" />
          <span class="text-sm text-muted-foreground">Loading templates...</span>
        </div>
      </div>
    {:else}
      <!-- Templates Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {#each templates as template}
          <Card class="cursor-pointer hover:shadow-md transition-shadow {selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''}" onclick={() => selectedTemplate = template}>
            <CardHeader>
              <div class="flex items-start justify-between">
                <div>
                  <CardTitle class="text-lg">{template.name}</CardTitle>
                  <CardDescription class="mt-1">{template.description}</CardDescription>
                </div>
                <Badge variant="outline">{template.industry}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <!-- Locations Preview -->
                <div>
                  <div class="flex items-center gap-2 mb-2">
                    <Building2 class="h-4 w-4 text-muted-foreground" />
                    <span class="text-sm font-medium">Locations ({template.locations.length})</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    {#each template.locations.slice(0, 4) as location}
                      <Badge variant="secondary" class="text-xs">
                        {location.code}
                      </Badge>
                    {/each}
                    {#if template.locations.length > 4}
                      <Badge variant="secondary" class="text-xs">
                        +{template.locations.length - 4} more
                      </Badge>
                    {/if}
                  </div>
                </div>

                <!-- Roles Preview -->
                <div>
                  <div class="flex items-center gap-2 mb-2">
                    <Users class="h-4 w-4 text-muted-foreground" />
                    <span class="text-sm font-medium">Roles ({template.roles.length})</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    {#each template.roles.slice(0, 4) as role}
                      <Badge variant="outline" class="text-xs">
                        {role.code}
                      </Badge>
                    {/each}
                    {#if template.roles.length > 4}
                      <Badge variant="outline" class="text-xs">
                        +{template.roles.length - 4} more
                      </Badge>
                    {/if}
                  </div>
                </div>

                <!-- Cost Centres Count -->
                <div class="pt-2 border-t">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-muted-foreground">Total Cost Centres:</span>
                    <span class="font-medium">{template.locations.length * template.roles.length}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        {/each}
      </div>

      <!-- Template Details -->
      {#if selectedTemplate}
        <div class="mt-6 p-4 bg-muted/50 rounded-lg">
          <h3 class="font-medium mb-3">Template Details: {selectedTemplate.name}</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Locations List -->
            <div>
              <h4 class="text-sm font-medium mb-2">Locations</h4>
              <div class="space-y-2">
                {#each selectedTemplate.locations as location}
                  <div class="flex items-center justify-between p-2 bg-background rounded border">
                    <div>
                      <div class="text-sm font-medium">{location.name}</div>
                      <div class="text-xs text-muted-foreground font-mono">{location.code}</div>
                    </div>
                    {#if location.description}
                      <div class="text-xs text-muted-foreground max-w-32 truncate">
                        {location.description}
                      </div>
                    {/if}
                  </div>
                {/each}
              </div>
            </div>

            <!-- Roles List -->
            <div>
              <h4 class="text-sm font-medium mb-2">Roles</h4>
              <div class="space-y-2">
                {#each selectedTemplate.roles as role}
                  <div class="flex items-center justify-between p-2 bg-background rounded border">
                    <div>
                      <div class="text-sm font-medium">{role.name}</div>
                      <div class="text-xs text-muted-foreground font-mono">{role.code}</div>
                    </div>
                    <div class="text-right">
                      {#if role.hourlyRate}
                        <div class="text-xs font-medium">
                          ${role.hourlyRate}/hr
                        </div>
                      {/if}
                      {#if role.description}
                        <div class="text-xs text-muted-foreground max-w-32 truncate">
                          {role.description}
                        </div>
                      {/if}
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          </div>
        </div>
      {/if}
    {/if}

    <DialogFooter>
      <Button variant="outline" onclick={handleClose} disabled={applying}>
        Cancel
      </Button>
      <Button 
        onclick={() => selectedTemplate && applyTemplate(selectedTemplate)}
        disabled={!selectedTemplate || applying}
      >
        {#if applying}
          <Loader2 class="h-4 w-4 mr-2 animate-spin" />
          Applying Template...
        {:else}
          <CheckCircle class="h-4 w-4 mr-2" />
          Apply Template
        {/if}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
