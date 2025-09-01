<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Switch } from '$lib/components/ui/switch';
  import { Badge } from '$lib/components/ui/badge';
  import { Loader2, AlertCircle, CheckCircle, ArrowLeft, Building2, Users, DollarSign } from 'lucide-svelte';
  import type { Location, Role, CostCentre, CreateLocationData, UpdateLocationData, CreateRoleData, UpdateRoleData } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';
  import Header from '$lib/components/layout/Header.svelte';
  import { goto } from '$app/navigation';
  import { ArrowLeftIcon } from 'lucide-svelte';
  import { getActiveStatusBadgeColor, getCostCentreTypeBadgeColor } from '$lib/types/badge-colors.js';
  import { toast } from 'svelte-sonner';
  // Get cost centre ID from page params
  $: costCentreId = $page.params.id;
  $: tenantId = $page.params.tenantId || 'default';

  // Initialize service
  const costCentreService = new CostCentreService(tenantId);

  // State
  let loading = true;
  let error: string | null = null;
  let costCentre: CostCentre | null = null;

  // Form data
  let costCentreForm = {
    code: '',
    name: '',
    description: '',
    hourlyRate: undefined as number | undefined,
    isActive: true
  };

  let formLoading = false;

  function handleBack() {
    goto("/app/cost-centres");
  }
  // Load data
  async function loadData() {
    try {
      loading = true;
      error = null;

      // Get all cost centres and find the specific one
      const costCentres = await costCentreService.getCostCentres();
      costCentre = costCentres.find(cc => cc.id === costCentreId) || null;

      if (!costCentre) {
        error = 'Cost centre not found';
        return;
      }

      // Initialize form with current data
      costCentreForm = {
        code: costCentre.code,
        name: costCentre.name,
        description: costCentre.description || '',
        hourlyRate: costCentre.hourlyRate,
        isActive: costCentre.isActive
      };

    } catch (err) {
      console.error('Error loading cost centre data:', err);
      error = err instanceof Error ? err.message : 'Failed to load data';
    } finally {
      loading = false;
    }
  }

  async function handleCostCentreUpdate() {
    if (!costCentre) return;

    try {
      formLoading = true;
      error = null;

      if (costCentre.type === 'location') {
        await costCentreService.updateLocation(costCentre.id, costCentreForm);
      } else {
        await costCentreService.updateRole(costCentre.id, costCentreForm);
      }
      
      await loadData();
      showSuccessMessage(`${costCentre.type === 'location' ? 'Location' : 'Role'} updated successfully`);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to update cost centre';
    } finally {
      formLoading = false;
    }
  }

  // Utility functions
  function showSuccessMessage(message: string) {
    toast.success(message);
  }

  function validateCode(code: string): boolean {
    return /^[A-Z_]+$/.test(code);
  }

  function formatCurrency(amount: number | undefined): string {
    if (amount === undefined || amount === null) return '-';
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  }

  function goBack() {
    window.history.back();
  }

  onMount(() => {
    loadData();
  });
</script>

<svelte:head>
  <title>Edit Cost Centre | SKDL.io</title>
  <meta name="description" content="Edit cost centre details" />
</svelte:head>

<div class="container mx-auto space-y-6">
  <!-- Header -->
  {#if costCentre}
    <div class="flex items-start justify-between">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold">{costCentre.name}</h1>
          {#if costCentre}
            {@const typeBadge = getCostCentreTypeBadgeColor(costCentre.type)}
            <Badge variant={typeBadge.variant} class={typeBadge.class}>
              {costCentre.type === 'location' ? 'Location' : 'Role'}
            </Badge>
          {/if}
        </div>
        <div class="flex items-center gap-0"> 
          <Button variant="link" size="sm" onclick={handleBack}>
            <ArrowLeftIcon class="w-4 h-4" />
            Back
          </Button>
          <p class="text-gray-600">
            {costCentre.description || "No description"}
          </p>
        </div>
      </div>
      <Button onclick={handleCostCentreUpdate} disabled={formLoading || !validateCode(costCentreForm.code)} class="">
        {#if formLoading}
          <Loader2 class="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
          Updating...
        {:else}
          Update {costCentre.type === 'location' ? 'Location' : 'Role'}
        {/if}
      </Button>
    </div>
  {:else}
    <div>
      <h1 class="text-2xl font-bold">Cost Centre</h1>
      <div class="flex items-center gap-0"> 
        <Button variant="link" size="sm" onclick={handleBack}>
          <ArrowLeftIcon class="w-4 h-4" />
          Back
        </Button>
        <p class="text-gray-600">
          Loading cost centre details...
        </p>
      </div>
    </div>
  {/if}

  <!-- Error Display -->
  {#if error}
    <div class="bg-red-50 border border-red-200 rounded-md p-4" role="alert" aria-live="assertive">
      <div class="flex items-start gap-2">
        <AlertCircle class="h-5 w-5 text-red-600 mt-0.5" aria-hidden="true" />
        <div class="flex-1">
          <p class="text-sm font-medium text-red-800">Error</p>
          <p class="text-sm text-red-700 mt-1">{error}</p>
        </div>
        <Button variant="outline" size="sm" onclick={loadData} class="ml-2">
          Retry
        </Button>
      </div>
    </div>
  {/if}

  <!-- Loading State -->
  {#if loading}
    <Card>
      <CardContent class="pt-6">
        <div class="flex items-center justify-center py-8" role="status" aria-live="polite">
          <Loader2 class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-hidden="true" />
          <span class="ml-2 text-sm text-muted-foreground">Loading cost centre...</span>
        </div>
      </CardContent>
    </Card>
  {:else if costCentre}
   
        <form class="space-y-4">
          <div class="flex w-full justify-between gap-2">
          <div class="space-y-2 w-full">
            <Label for="cost-centre-name">Name</Label>
            <Input
              id="cost-centre-name"
              bind:value={costCentreForm.name}
              required
            />
          </div>
          <div class="space-y-2 w-full">
            <Label for="cost-centre-code">Code</Label>
            <Input
              id="cost-centre-code"
              bind:value={costCentreForm.code}
              required
              aria-describedby="cost-centre-code-help"
            />
            <p id="cost-centre-code-help" class="text-xs text-muted-foreground">
              Use uppercase letters and underscores only
            </p>
          </div>
        </div>
          <div class="space-y-2">
            <Label for="cost-centre-description">Description</Label>
            <Textarea
              id="cost-centre-description"
              bind:value={costCentreForm.description}
              rows={3}
            />
          </div>
          {#if costCentre.type === 'role'}
            <div class="space-y-2">
              <Label for="cost-centre-rate">Hourly Rate (AUD)</Label>
              <div class="relative">
                <DollarSign class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="cost-centre-rate"
                  type="number"
                  step="0.01"
                  min="0"
                  bind:value={costCentreForm.hourlyRate}
                  placeholder="0.00"
                  class="pl-10"
                />
              </div>
            </div>
          {/if}
          <div class="flex items-center space-x-2">
            <Switch
              id="cost-centre-active"
              bind:checked={costCentreForm.isActive}
            />
            <Label for="cost-centre-active">Active</Label>
          </div>
          
        </form>
    
  {/if}
</div>
