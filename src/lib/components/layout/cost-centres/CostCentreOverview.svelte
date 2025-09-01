<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Progress } from '$lib/components/ui/progress';
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
  import { Tabs, TabsContent, TabsList, TabsTrigger } from '$lib/components/ui/tabs';
  import { Building2, Users, DollarSign, TrendingUp, TrendingDown, AlertTriangle, Edit } from 'lucide-svelte';
  import type { Location, Role, CostCentre, CostCentreBudget, CostCentreStats } from '$lib/types/cost-centres.js';

  export let locations: Location[] = [];
  export let roles: Role[] = [];
  export let costCentres: CostCentre[] = [];
  export let budgets: CostCentreBudget[] = [];
  export let stats: CostCentreStats;

  const dispatch = createEventDispatcher();

  // Computed values
  $: activeLocations = locations.filter(l => l.isActive);
  $: activeRoles = roles.filter(r => r.isActive);
  $: totalBudgetAmount = budgets.reduce((sum, budget) => sum + budget.budgetAmount, 0);
  $: averageHourlyRate = activeRoles.length > 0 
    ? activeRoles.reduce((sum, role) => sum + (role.hourlyRate || 0), 0) / activeRoles.length 
    : 0;

  // Top cost centres by budget
  $: topCostCentresByBudget = budgets
    .sort((a, b) => b.budgetAmount - a.budgetAmount)
    .slice(0, 5);

  // Budget utilization (mock data for now)
  $: budgetUtilization = budgets.map(budget => ({
    ...budget,
    utilized: Math.random() * budget.budgetAmount, // Mock utilization
    utilizationPercentage: Math.random() * 100
  }));

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  }

  function formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  function getUtilizationColor(percentage: number): string {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  }

  function getUtilizationVariant(percentage: number): 'default' | 'secondary' | 'destructive' {
    if (percentage >= 90) return 'destructive';
    if (percentage >= 75) return 'secondary';
    return 'default';
  }
</script>

<div class="space-y-6">
  <!-- Overview Cards -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Active Cost Centres</CardTitle>
        <Building2 class="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{costCentres.length}</div>
        <p class="text-xs text-muted-foreground">
          {activeLocations.length} locations × {activeRoles.length} roles
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Total Budget</CardTitle>
        <DollarSign class="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{formatCurrency(totalBudgetAmount)}</div>
        <p class="text-xs text-muted-foreground">
          Across {budgets.length} budget allocations
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Average Hourly Rate</CardTitle>
        <Users class="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{formatCurrency(averageHourlyRate)}</div>
        <p class="text-xs text-muted-foreground">
          Across {activeRoles.length} active roles
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Budget Utilization</CardTitle>
        <TrendingUp class="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">
          {budgetUtilization.length > 0 
            ? formatPercentage(budgetUtilization.reduce((sum, b) => sum + b.utilizationPercentage, 0) / budgetUtilization.length)
            : '0%'
          }
        </div>
        <p class="text-xs text-muted-foreground">
          Average across all budgets
        </p>
      </CardContent>
    </Card>
  </div>

  <!-- Main Content Tabs -->
  <Tabs value="overview" class="space-y-4">
    <TabsList class="grid w-full grid-cols-3">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="budgets">Budget Analysis</TabsTrigger>
      <TabsTrigger value="cost-centres">Cost Centres</TabsTrigger>
    </TabsList>

    <!-- Overview Tab -->
    <TabsContent value="overview" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Recent Activity -->
        <Card>
          <CardHeader class="">
            <CardTitle class="">Recent Activity</CardTitle>
            <CardDescription class="">
              Latest changes to your cost centre setup
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              {#if locations.length > 0 || roles.length > 0}
                <div class="flex items-center gap-3">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div class="flex-1">
                    <p class="text-sm font-medium">Cost centres configured</p>
                    <p class="text-xs text-muted-foreground">
                      {locations.length} locations and {roles.length} roles set up
                    </p>
                  </div>
                </div>
              {/if}
              {#if budgets.length > 0}
                <div class="flex items-center gap-3">
                  <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div class="flex-1">
                    <p class="text-sm font-medium">Budgets allocated</p>
                    <p class="text-xs text-muted-foreground">
                      {budgets.length} budget allocations created
                    </p>
                  </div>
                </div>
              {/if}
              {#if locations.length === 0 && roles.length === 0}
                <div class="flex items-center gap-3">
                  <div class="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <div class="flex-1">
                    <p class="text-sm font-medium">Setup required</p>
                    <p class="text-xs text-muted-foreground">
                      Create your first locations and roles to get started
                    </p>
                  </div>
                </div>
              {/if}
            </div>
          </CardContent>
        </Card>

        <!-- Quick Actions -->
        <Card>
          <CardHeader class="">
            <CardTitle class="">Quick Actions</CardTitle>
            <CardDescription class="">
              Common tasks for managing cost centres
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <Button variant="outline" class="w-full justify-start">
                <Building2 class="h-4 w-4 mr-2" />
                Add New Location
              </Button>
              <Button variant="outline" class="w-full justify-start">
                <Users class="h-4 w-4 mr-2" />
                Add New Role
              </Button>
              <Button variant="outline" class="w-full justify-start">
                <DollarSign class="h-4 w-4 mr-2" />
                Create Budget
              </Button>
              <Button variant="outline" class="w-full justify-start">
                <TrendingUp class="h-4 w-4 mr-2" />
                View Reports
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </TabsContent>

    <!-- Budget Analysis Tab -->
    <TabsContent value="budgets" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Top Budgets -->
        <Card>
          <CardHeader class="">
            <CardTitle class="">Top Budgets</CardTitle>
            <CardDescription class="">
              Highest budget allocations by cost centre
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              {#each topCostCentresByBudget as budget}
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-sm font-medium">
                      {budget.location.name} - {budget.role.name}
                    </p>
                    <p class="text-xs text-muted-foreground font-mono">
                      {budget.location.code}_{budget.role.code}
                    </p>
                  </div>
                  <div class="text-right">
                    <p class="text-sm font-medium">{formatCurrency(budget.budgetAmount)}</p>
                    <Badge variant="outline" class="text-xs">
                      {budget.budgetPeriod}
                    </Badge>
                  </div>
                </div>
              {/each}
              {#if topCostCentresByBudget.length === 0}
                <p class="text-sm text-muted-foreground text-center py-4">
                  No budgets created yet
                </p>
              {/if}
            </div>
          </CardContent>
        </Card>

        <!-- Budget Utilization -->
        <Card>
          <CardHeader class="">
            <CardTitle class="">Budget Utilization</CardTitle>
            <CardDescription class="">
              Current budget usage across cost centres
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              {#each budgetUtilization as budget}
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-medium">
                      {budget.location.name} - {budget.role.name}
                    </span>
                    <span class="text-sm {getUtilizationColor(budget.utilizationPercentage)}">
                      {formatPercentage(budget.utilizationPercentage)}
                    </span>
                  </div>
                  <Progress value={budget.utilizationPercentage} class="h-2" />
                  <div class="flex justify-between text-xs text-muted-foreground">
                    <span>{formatCurrency(budget.utilized)} used</span>
                    <span>{formatCurrency(budget.budgetAmount)} total</span>
                  </div>
                </div>
              {/each}
              {#if budgetUtilization.length === 0}
                <p class="text-sm text-muted-foreground text-center py-4">
                  No budget data available
                </p>
              {/if}
            </div>
          </CardContent>
        </Card>
      </div>
    </TabsContent>

    <!-- Cost Centres Tab -->
    <TabsContent value="cost-centres" class="space-y-4">
      <Card>
        <CardHeader class="">
          <CardTitle class="">All Cost Centres</CardTitle>
          <CardDescription class="">
            Complete list of location and role combinations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cost Centre</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Hourly Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead class="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {#each costCentres as costCentre}
                <TableRow>
                  <TableCell class="font-medium">
                    {costCentre.name}
                  </TableCell>
                  <TableCell class="font-mono text-sm">
                    {costCentre.code}
                  </TableCell>
                  <TableCell>
                    <Badge variant={costCentre.type === 'location' ? 'default' : 'secondary'} class="text-xs">
                      {costCentre.type === 'location' ? 'Location' : 'Role'}
                    </Badge>
                  </TableCell>
                  <TableCell class="text-muted-foreground">
                    {costCentre.description || '-'}
                  </TableCell>
                  <TableCell class="font-mono">
                    {costCentre.type === 'role' && costCentre.hourlyRate ? formatCurrency(costCentre.hourlyRate) : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={costCentre.isActive ? 'default' : 'secondary'} class="text-xs">
                      {costCentre.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell class="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onclick={() => window.location.href = `/app/cost-centres/${costCentre.id}`}
                      aria-label="Edit cost centre {costCentre.name}"
                    >
                      <Edit class="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              {/each}
            </TableBody>
          </Table>

          {#if costCentres.length === 0}
            <div class="text-center py-8 text-muted-foreground">
              No cost centres available. Create locations and roles to generate cost centres.
            </div>
          {/if}
        </CardContent>
      </Card>
    </TabsContent>
  </Tabs>
</div>
