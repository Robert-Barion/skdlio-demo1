import type {
  Location,
  Role,
  CostCentre,
  CostCentreBudget,
  EmployeeLocationAssignment,
  EmployeeRoleAssignment,
  CreateLocationData,
  UpdateLocationData,
  CreateRoleData,
  UpdateRoleData,
  CreateBudgetData,
  UpdateBudgetData,
  CostCentreAssignmentData,
  IndustryTemplate,
  CostCentreStats
} from '$lib/types/cost-centres.js';

export class CostCentreService {
  private baseUrl: string;

  constructor(tenantId: string) {
    this.baseUrl = `/api/cost-centres/${tenantId}`;
  }

  // Location CRUD operations
  async getLocations(): Promise<Location[]> {
    const response = await fetch(`${this.baseUrl}/locations`);
    if (!response.ok) {
      throw new Error(`Failed to fetch locations: ${response.statusText}`);
    }
    return response.json();
  }

  async getLocation(id: string): Promise<Location> {
    const response = await fetch(`${this.baseUrl}/locations/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch location: ${response.statusText}`);
    }
    return response.json();
  }

  async createLocation(data: CreateLocationData): Promise<Location> {
    const response = await fetch(`${this.baseUrl}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to create location: ${response.statusText}`);
    }
    return response.json();
  }

  async updateLocation(id: string, data: UpdateLocationData): Promise<Location> {
    const response = await fetch(`${this.baseUrl}/locations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to update location: ${response.statusText}`);
    }
    return response.json();
  }

  async deleteLocation(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/locations/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Failed to delete location: ${response.statusText}`);
    }
  }

  // Role CRUD operations
  async getRoles(): Promise<Role[]> {
    const response = await fetch(`${this.baseUrl}/roles`);
    if (!response.ok) {
      throw new Error(`Failed to fetch roles: ${response.statusText}`);
    }
    return response.json();
  }

  async getRole(id: string): Promise<Role> {
    const response = await fetch(`${this.baseUrl}/roles/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch role: ${response.statusText}`);
    }
    return response.json();
  }

  async createRole(data: CreateRoleData): Promise<Role> {
    const response = await fetch(`${this.baseUrl}/roles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to create role: ${response.statusText}`);
    }
    return response.json();
  }

  async updateRole(id: string, data: UpdateRoleData): Promise<Role> {
    const response = await fetch(`${this.baseUrl}/roles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to update role: ${response.statusText}`);
    }
    return response.json();
  }

  async deleteRole(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/roles/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Failed to delete role: ${response.statusText}`);
    }
  }

  // Cost Centre operations
  async getCostCentres(): Promise<CostCentre[]> {
    const response = await fetch(`${this.baseUrl}/cost-centres`);
    if (!response.ok) {
      throw new Error(`Failed to fetch cost centres: ${response.statusText}`);
    }
    return response.json();
  }

  // Budget CRUD operations
  async getBudgets(): Promise<CostCentreBudget[]> {
    const response = await fetch(`${this.baseUrl}/budgets`);
    if (!response.ok) {
      throw new Error(`Failed to fetch budgets: ${response.statusText}`);
    }
    return response.json();
  }

  async getBudget(id: string): Promise<CostCentreBudget> {
    const response = await fetch(`${this.baseUrl}/budgets/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch budget: ${response.statusText}`);
    }
    return response.json();
  }

  async createBudget(data: CreateBudgetData): Promise<CostCentreBudget> {
    const response = await fetch(`${this.baseUrl}/budgets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to create budget: ${response.statusText}`);
    }
    return response.json();
  }

  async updateBudget(id: string, data: UpdateBudgetData): Promise<CostCentreBudget> {
    const response = await fetch(`${this.baseUrl}/budgets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to update budget: ${response.statusText}`);
    }
    return response.json();
  }

  async deleteBudget(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/budgets/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Failed to delete budget: ${response.statusText}`);
    }
  }

  // Employee Assignment operations
  async getEmployeeAssignments(employeeId: string): Promise<{
    locations: EmployeeLocationAssignment[];
    roles: EmployeeRoleAssignment[];
  }> {
    const response = await fetch(`${this.baseUrl}/assignments/${employeeId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch employee assignments: ${response.statusText}`);
    }
    return response.json();
  }

  async updateEmployeeAssignments(employeeId: string, data: CostCentreAssignmentData): Promise<void> {
    const response = await fetch(`${this.baseUrl}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, employeeId })
    });
    if (!response.ok) {
      throw new Error(`Failed to update employee assignments: ${response.statusText}`);
    }
  }

  // Industry Template operations
  async getIndustryTemplates(): Promise<IndustryTemplate[]> {
    const response = await fetch('/api/cost-centres/templates');
    if (!response.ok) {
      throw new Error(`Failed to fetch industry templates: ${response.statusText}`);
    }
    return response.json();
  }

  async applyIndustryTemplate(templateId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/apply-template`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId })
    });
    if (!response.ok) {
      throw new Error(`Failed to apply industry template: ${response.statusText}`);
    }
  }

  // Statistics
  async getStats(): Promise<CostCentreStats> {
    const response = await fetch(`${this.baseUrl}/stats`);
    if (!response.ok) {
      throw new Error(`Failed to fetch cost centre stats: ${response.statusText}`);
    }
    return response.json();
  }
}
