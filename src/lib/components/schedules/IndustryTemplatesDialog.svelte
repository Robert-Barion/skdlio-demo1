<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { Button } from "$lib/components/ui/index";
  import { Input } from "$lib/components/ui/index";
  import { Label } from "$lib/components/ui/index";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { Badge } from "$lib/components/ui/index";
  import { ClockIcon, CalendarIcon, UsersIcon, BuildingIcon } from "lucide-svelte";
  import { getIndustryTemplates, createScheduleFromTemplate } from "$lib/api/schedules/schedules.js";
  import type { IndustryTemplate, CreateFromTemplateData } from "$lib/types/schedules.js";

  const { isOpen, onSuccess, onCancel } = $props<{
    isOpen: boolean;
    onSuccess: (scheduleId: string) => void;
    onCancel: () => void;
  }>();

  let isLoading = $state(false);
  let error = $state<string | null>(null);
  let templates = $state<IndustryTemplate[]>([]);
  let selectedTemplate = $state<IndustryTemplate | null>(null);
  let customName = $state("");
  let customDescription = $state("");

  const industryIcons = {
    retail: "🛍️",
    hospitality: "🏨",
    healthcare: "🏥",
    manufacturing: "🏭",
    office: "🏢"
  };

  onMount(() => {
    if (isOpen) {
      loadTemplates();
    }
  });

  async function loadTemplates() {
    try {
      isLoading = true;
      error = null;
      
      const response = await getIndustryTemplates();
      templates = response.templates;
    } catch (err) {
      console.error('Error loading templates:', err);
      error = 'Failed to load industry templates';
    } finally {
      isLoading = false;
    }
  }

  function selectTemplate(template: IndustryTemplate) {
    selectedTemplate = template;
    if (!customName) {
      customName = template.name;
    }
    if (!customDescription) {
      customDescription = template.description;
    }
  }

  async function handleCreate() {
    if (!selectedTemplate) {
      error = 'Please select a template';
      return;
    }

    try {
      isLoading = true;
      error = null;

      const data: CreateFromTemplateData = {
        templateId: selectedTemplate.id,
        customName: customName || selectedTemplate.name,
        customDescription: customDescription || selectedTemplate.description
      };

      const schedule = await createScheduleFromTemplate(data);
      onSuccess(schedule.id);
    } catch (err) {
      console.error('Error creating schedule from template:', err);
      error = err instanceof Error ? err.message : "Failed to create schedule from template";
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    selectedTemplate = null;
    customName = "";
    customDescription = "";
    error = null;
    onCancel();
  }

  function getTemplateIcon(templateId: string): string {
    return industryIcons[templateId as keyof typeof industryIcons] || "📋";
  }
</script>

{#if isOpen}
  <!-- Backdrop -->
  <div class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <Card class="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
      <CardHeader>
        <div class="flex items-center gap-3">
          <div class="p-2 bg-blue-100 rounded-full">
            <BuildingIcon class="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <CardTitle class="text-xl">Industry Templates</CardTitle>
            <CardDescription>Create schedules from pre-built industry templates</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent class="space-y-6">
        {#if error}
          <div class="p-4 bg-red-50 border border-red-200 rounded-md">
            <div class="text-red-800 font-medium">Error</div>
            <div class="text-red-600 text-sm">{error}</div>
          </div>
        {/if}

        {#if isLoading && templates.length === 0}
          <div class="flex items-center justify-center py-12">
            <div class="flex items-center gap-2">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
              <span>Loading templates...</span>
            </div>
          </div>
        {:else}
          <!-- Template Selection -->
          <div class="space-y-4">
            <h3 class="text-lg font-medium">Select a Template</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              {#each templates as template (template.id)}
                <Card 
                  class="cursor-pointer transition-all hover:shadow-md {selectedTemplate?.id === template.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''}"
                >
                  <div on:click={() => selectTemplate(template)}>
                  <CardContent class="pt-4">
                    <div class="flex items-start gap-3">
                      <div class="text-2xl">{getTemplateIcon(template.id)}</div>
                      <div class="flex-1">
                        <h4 class="font-medium">{template.name}</h4>
                        <p class="text-sm text-gray-600 mt-1">{template.description}</p>
                        <div class="flex gap-2 mt-3">
                          <Badge variant="outline" class="text-xs">
                            <CalendarIcon class="w-3 h-3 mr-1" />
                            {template.scheduleType}
                          </Badge>
                          <Badge variant="outline" class="text-xs">
                            <ClockIcon class="w-3 h-3 mr-1" />
                            {template.shiftCount} shifts
                          </Badge>
                          <Badge variant="outline" class="text-xs">
                            <UsersIcon class="w-3 h-3 mr-1" />
                            {template.workingDays} days
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  </div>
                </Card>
              {/each}
            </div>
          </div>

          <!-- Customization -->
          {#if selectedTemplate}
            <div class="space-y-4 border-t pt-6">
              <h3 class="text-lg font-medium">Customize Schedule</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="customName">Schedule Name</Label>
                  <Input 
                    id="customName"
                    type="text" 
                    placeholder="Enter custom name"
                    bind:value={customName}
                  />
                </div>
                <div class="space-y-2">
                  <Label for="customDescription">Description</Label>
                  <Input 
                    id="customDescription"
                    type="text" 
                    placeholder="Enter custom description"
                    bind:value={customDescription}
                  />
                </div>
              </div>

              <!-- Template Preview -->
              <div class="p-4 bg-gray-50 border border-gray-200 rounded-md">
                <h4 class="font-medium mb-2">Template Preview</h4>
                <div class="text-sm text-gray-600 space-y-1">
                  <p><strong>Name:</strong> {customName || selectedTemplate.name}</p>
                  <p><strong>Description:</strong> {customDescription || selectedTemplate.description}</p>
                  <p><strong>Type:</strong> {selectedTemplate.scheduleType}</p>
                  <p><strong>Shifts:</strong> {selectedTemplate.shiftCount} total shifts</p>
                  <p><strong>Working Days:</strong> {selectedTemplate.workingDays} days per week</p>
                </div>
              </div>
            </div>
          {/if}
        {/if}

        <!-- Action Buttons -->
        <div class="flex justify-end gap-4 pt-6 border-t">
          <Button variant="outline" disabled={isLoading} on:click={handleCancel}>
            Cancel
          </Button>
          <Button 
            disabled={isLoading || !selectedTemplate}
            on:click={handleCreate}
          >
            {#if isLoading}
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            {:else}
              <BuildingIcon class="w-4 h-4 mr-2" />
            {/if}
            Create Schedule
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
{/if}
