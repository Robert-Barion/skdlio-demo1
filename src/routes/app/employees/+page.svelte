<script lang="ts" runes>
  import Header from "$lib/components/layout/Header.svelte";
  import { Input, Button } from "$lib/components/ui/index";
  import * as Select from "$lib/components/ui/select/index";
  import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
  } from "$lib/components/ui/table";
  import { Badge } from "$lib/components/ui/badge/index";
  import { SearchIcon, PlusIcon, EditIcon, TrashIcon } from "lucide-svelte";
  import type { PageData, Employee } from './$types';

  // Get data from server
  const { data } = $props<{ data: PageData }>();

  const status = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "on-leave", label: "On Leave" },
    { value: "terminated", label: "Terminated" },
  ];

  let selectedStatus = $state("");
  let searchQuery = $state("");

  const triggerContent = $derived(
    status.find((f) => f.value === selectedStatus)?.label ?? "All Status"
  );

  // Filter employees based on search and status
  const filteredEmployees = $derived.by(() => {
    let filtered = data.employees || [];
    
    if (searchQuery) {
      filtered = filtered.filter(employee => 
        employee.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (employee.department && employee.department.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (selectedStatus) {
      filtered = filtered.filter(employee => employee.status === selectedStatus);
    }
    
    return filtered;
  });

  function getStatusBadgeVariant(status: string) {
    switch (status) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'secondary';
      case 'on-leave':
        return 'outline';
      case 'terminated':
        return 'destructive';
      default:
        return 'secondary';
    }
  }

  function handleStatusChange(value: string) {
    selectedStatus = value;
  }
</script>

<svelte:head>
  <title>Employees | SKDLio</title>
</svelte:head>

<Header title="Employees" description="Manage your employees" textSize="h2" />

<div class="flex gap-4 mb-6 justify-between">
  <div class="flex gap-4">
    <Select.Root type="single" name="status" onValueChange={handleStatusChange}>
      <Select.Trigger class="w-[180px]">
        {triggerContent}
      </Select.Trigger>
      <Select.Content>
        <Select.Group>
          <Select.Label>Status</Select.Label>
          <Select.Item value="" label="All Status">
            All Status
          </Select.Item>
          {#each status as statusOption (statusOption.value)}
            <Select.Item
              value={statusOption.value}
              label={statusOption.label}
            >
              {statusOption.label}
            </Select.Item>
          {/each}
        </Select.Group>
      </Select.Content>
    </Select.Root>
    <Input 
      type="text" 
      class="max-w-xs" 
      placeholder="Search employees..." 
      bind:value={searchQuery}
    />
  </div>
  <Button>
    <PlusIcon class="w-4 h-4 mr-2" />
    Add Employee
  </Button>
</div>

{#if data.error}
  <div class="p-4 bg-red-50 border border-red-200 rounded-md">
    <div class="text-red-800 font-medium">Error loading employees</div>
    <div class="text-red-600 text-sm mt-1">{data.error}</div>
  </div>
{:else}
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Email</TableHead>
        <TableHead>Department</TableHead>
        <TableHead>Status</TableHead>
        <TableHead class="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {#if filteredEmployees.length === 0}
        <TableRow>
          <TableCell colspan={5} class="text-center py-8 text-gray-500">
            {searchQuery || selectedStatus ? 'No employees found matching your criteria' : 'No employees found'}
          </TableCell>
        </TableRow>
      {:else}
        {#each filteredEmployees as employee (employee.id)}
          <TableRow>
            <TableCell class="font-medium">
              {employee.first_name} {employee.last_name}
            </TableCell>
            <TableCell>{employee.email}</TableCell>
            <TableCell>
              {employee.department || 'Not assigned'}
            </TableCell>
            <TableCell>
              <Badge variant={getStatusBadgeVariant(employee.status)}>
                {employee.status}
              </Badge>
            </TableCell>
            <TableCell class="text-right">
              <div class="flex justify-end gap-2">
                <Button variant="outline" size="sm">
                  <EditIcon class="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <TrashIcon class="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        {/each}
      {/if}
    </TableBody>
  </Table>
{/if}
