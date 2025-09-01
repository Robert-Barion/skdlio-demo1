// Employee types
export interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    gender?: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
    dateOfBirth?: string;
    role: "ADMIN" | "MANAGER" | "USER";
    status?: "ACTIVE" | "TERMINATED";
    createdAt: string;
    updatedAt: string;
    // Additional fields that will be added to the User model
    phone?: string;
    address?: string;
    startDate?: string;
    hourlyRate?: number;
    emergencyContact?: {
      name: string;
      phone: string;
      relationship: string;
    };
    costCentre?: {
      id: string;
      name: string;
      code: string;
    };
  }
  
  export interface CreateEmployeeData {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    gender?: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
    dateOfBirth?: string;
    role?: "ADMIN" | "MANAGER" | "USER";
    costCentreId?: string;
    startDate?: string;
    hourlyRate?: number;
    phone?: string;
    address?: string;
    emergencyContact?: {
      name: string;
      phone: string;
      relationship: string;
    };
  }
  
  export interface UpdateEmployeeData {
    firstName?: string;
    lastName?: string;
    email?: string;
    gender?: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
    dateOfBirth?: string;
    role?: "ADMIN" | "MANAGER" | "USER";
    costCentreId?: string;
    startDate?: string;
    hourlyRate?: number;
    phone?: string;
    address?: string;
    emergencyContact?: {
      name: string;
      phone: string;
      relationship: string;
    };
  }
  
  export interface EmployeeListResponse {
    employees: Employee[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }
  