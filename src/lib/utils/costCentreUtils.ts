import type { CostCentre, CustomCostCentreType, CostCentreTypeConfig } from '$lib/types';
import { getCostCentreTypeConfig } from '$lib/constants/costCentreTypes';

export interface CostCentreRow {
  costCentre: CostCentre;
  level: number;
  hasChildren: boolean;
  isExpanded: boolean;
  budgetStatus: string;
  budgetStatusColor: string;
  typeConfig: any;
  rollup: any;
  budgetUtilization: number;
}

// Budget status colors
export const getBudgetStatus = (costCentre: CostCentre) => {
  if (!costCentre.budget) return 'text-gray-500';
  const spending = costCentre.totalSpending || 0;
  const percentage = (spending / costCentre.budget) * 100;
  
  if (percentage >= 90) return 'text-red-500';
  if (percentage >= 75) return 'text-yellow-500';
  return 'text-green-500';
};

export const getBudgetStatusColor = (costCentre: CostCentre) => {
  if (!costCentre.budget) return 'bg-gray-100 text-gray-600';
  const spending = costCentre.totalSpending || 0;
  const percentage = (spending / costCentre.budget) * 100;
  
  if (percentage >= 90) return 'bg-red-100 text-red-700';
  if (percentage >= 75) return 'bg-yellow-100 text-yellow-700';
  return 'bg-green-100 text-green-700';
};

export const buildHierarchy = (items: CostCentre[]): CostCentre[] => {
  if (!items || items.length === 0) return [];
  
  const map = new Map<string, CostCentre>();
  const roots: CostCentre[] = [];

  items.forEach(item => {
    if (item && item.id) {
      map.set(item.id, { ...item, children: [] });
    }
  });

  items.forEach(item => {
    if (!item || !item.id) return;
    
    const node = map.get(item.id);
    if (!node) return;
    
    if (item.parentId) {
      const parent = map.get(item.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  return roots;
};

export const filterCostCentres = (
  costCentres: CostCentre[],
  searchTerm: string,
  typeFilter: string,
  budgetFilter: string
): CostCentre[] => {
  if (!costCentres || costCentres.length === 0) return [];
  
  let filtered = costCentres;
  
  if (searchTerm) {
    filtered = filtered.filter(cc => 
      cc && cc.name && cc.code &&
      (cc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       cc.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }
  
  if (typeFilter) {
    filtered = filtered.filter(cc => cc && (cc.customTypeId === typeFilter || cc.type === typeFilter));
  }
  
  if (budgetFilter) {
    filtered = filtered.filter(cc => {
      if (!cc) return false;
      if (!cc.budget) return budgetFilter === 'no-budget';
      const spending = cc.totalSpending || 0;
      const percentage = (spending / cc.budget) * 100;
      
      switch (budgetFilter) {
        case 'healthy': return percentage < 75;
        case 'warning': return percentage >= 75 && percentage < 90;
        case 'critical': return percentage >= 90;
        default: return true;
      }
    });
  }
  
  return filtered;
};

// Helper to recursively sum values for a cost centre and its children
export const rollupValues = (costCentre: CostCentre): { 
  budget: number; 
  totalSpending: number; 
  userCount: number; 
  shiftCount: number 
} => {
  if (!costCentre.children || costCentre.children.length === 0) {
    return {
      budget: costCentre.budget || 0,
      totalSpending: costCentre.totalSpending || 0,
      userCount: costCentre.userCount || 0,
      shiftCount: costCentre.shiftCount || 0,
    };
  }
  return costCentre.children.reduce((acc: { budget: number; totalSpending: number; userCount: number; shiftCount: number }, child: CostCentre) => {
    const childRollup = rollupValues(child);
    return {
      budget: acc.budget + childRollup.budget,
      totalSpending: acc.totalSpending + childRollup.totalSpending,
      userCount: acc.userCount + childRollup.userCount,
      shiftCount: acc.shiftCount + childRollup.shiftCount,
    };
  }, {
    budget: costCentre.budget || 0,
    totalSpending: costCentre.totalSpending || 0,
    userCount: costCentre.userCount || 0,
    shiftCount: costCentre.shiftCount || 0,
  });
};

export const renderCostCentreRows = (
  costCentres: CostCentre[], 
  expandedNodes: Set<string>,
  customTypeMap: Record<string, CustomCostCentreType>,
  level = 0
): CostCentreRow[] => {
  if (!costCentres || costCentres.length === 0) return [];
  
  return costCentres.map(costCentre => {
    if (!costCentre) return [];
    
    const hasChildren = Boolean(costCentre.children && costCentre.children.length > 0);
    const isExpanded = expandedNodes.has(costCentre.id);
    const typeConfig = getTypeConfig(costCentre, customTypeMap);
    const rollup = rollupValues(costCentre);
    // Calculate budget utilization for rollup
    const budgetUtilization = rollup.budget > 0 ? Math.round((rollup.totalSpending / rollup.budget) * 100) : 0;
    const budgetStatus = rollup.budget > 0 ? getBudgetStatus({ ...costCentre, budget: rollup.budget, totalSpending: rollup.totalSpending }) : 'text-gray-500';
    const budgetStatusColor = rollup.budget > 0 ? getBudgetStatusColor({ ...costCentre, budget: rollup.budget, totalSpending: rollup.totalSpending }) : 'bg-gray-100 text-gray-600';

    return [
      {
        costCentre,
        level,
        hasChildren,
        isExpanded,
        budgetStatus,
        budgetStatusColor,
        typeConfig,
        rollup,
        budgetUtilization
      },
      ...(hasChildren && isExpanded ? renderCostCentreRows(costCentre.children || [], expandedNodes, customTypeMap, level + 1) : [])
    ];
  }).flat();
};

export const getTypeConfig = (costCentre: CostCentre, customTypeMap: Record<string, CustomCostCentreType>): CostCentreTypeConfig | CustomCostCentreType => {
  if (costCentre.customTypeId && customTypeMap[costCentre.customTypeId]) {
    return customTypeMap[costCentre.customTypeId];
  }
  return getCostCentreTypeConfig(costCentre.type);
}; 