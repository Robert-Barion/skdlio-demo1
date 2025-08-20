// Basic type definitions for the application

export interface CostCentre {
  id: string;
  name: string;
  type: CostCentreType;
  code?: string;
  budget?: number;
  totalSpending?: number;
  userCount?: number;
  shiftCount?: number;
  parentId?: string;
  customTypeId?: string;
  children?: CostCentre[];
}

export type CostCentreType = 
  | 'location'
  | 'department'
  | 'project'
  | 'custom';

export interface CustomCostCentreType {
  id: string;
  name: string;
  icon?: string;
}

export interface CostCentreTypeConfig {
  label: string;
  icon: string;
  color?: string;
}
