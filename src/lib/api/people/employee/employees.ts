import type {
  Employee,
  CreateEmployeeData,
  UpdateEmployeeData,
} from "$lib/types";

import { API_BASE_URL } from '$lib/api/config';
const API_BASE = API_BASE_URL;

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Network error" }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// Get all employees with pagination and filtering
export async function getEmployees(
  params: {
    search?: string;
    status?: string;
    costCentreId?: string;
    page?: number;
    limit?: number;
  } = {},
): Promise<{
  employees: Employee[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}> {
  const searchParams = new URLSearchParams();

  if (params.search) searchParams.append("search", params.search);
  if (params.status) searchParams.append("status", params.status);
  if (params.costCentreId)
    searchParams.append("costCentreId", params.costCentreId);
  if (params.page) searchParams.append("page", params.page.toString());
  if (params.limit) searchParams.append("limit", params.limit.toString());

  const response = await fetch(`${API_BASE}/users?${searchParams}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  });

  return handleResponse(response);
}

// Get a single employee by ID
export async function getEmployee(id: string): Promise<Employee> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  });

  return handleResponse(response);
}

// Create a new employee
export async function createEmployee(
  data: CreateEmployeeData,
): Promise<Employee> {
  const response = await fetch(`${API_BASE}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

// Update an employee
export async function updateEmployee(
  id: string,
  data: UpdateEmployeeData,
): Promise<Employee> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

// Delete an employee
export async function deleteEmployee(id: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  });

  return handleResponse(response);
}

// Download Excel import template
export async function downloadImportTemplate(): Promise<Blob> {
  const response = await fetch(`${API_BASE}/users/import/template`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  });
  if (!response.ok) throw new Error("Failed to download template");
  return response.blob();
}

// Validate uploaded Excel file (returns { validRows, invalidRows })
export async function validateImportFile(file: File): Promise<any> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/users/import/validate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
    body: formData,
  });
  return handleResponse(response);
}

// Process import (rows, sendWelcomeEmail, defaultCostCentreId)
export async function processImport({ rows, sendWelcomeEmail, defaultCostCentreId }: {
  rows: any[];
  sendWelcomeEmail: boolean;
  defaultCostCentreId?: string;
}): Promise<any> {
  const response = await fetch(`${API_BASE}/users/import/process`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify({ rows, sendWelcomeEmail, defaultCostCentreId }),
  });
  return handleResponse(response);
}
