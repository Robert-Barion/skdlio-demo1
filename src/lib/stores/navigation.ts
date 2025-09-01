import { writable } from "svelte/store";
import {
  HouseIcon,
  Calendar,
  Users,
  Settings,
  FileText,
  BarChart3,
  HelpCircle,
  UserPlus,
  Clock,
  Building2,
  FileCheck,
  Shield,
  FileText as Template,
  PieChart,
  TrendingUp,
  DollarSign,
  CreditCard,
  Flag,
  Bell,
  CalendarDays,
  Bot,
  Award,
  Link,
  List,
  Check
} from "lucide-svelte";

export interface NavigationSubItem {
  name: string;
  href: string;
  icon: typeof import('lucide-svelte').Home;
  description?: string;
}

export interface NavigationItem {
  name: string;
  href?: string;
  icon: typeof import('lucide-svelte').Home;
  description?: string;
  subItems?: NavigationSubItem[];
  badgeCount?: number; // Added badgeCount property
}

// Sidebar-specific navigation items that match the current sidebar structure
export const sidebarNavigationItems: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/app",
    icon: BarChart3,
    description: "Overview and quick actions",
  },
  {
    name: "Scheduling",
    icon: CalendarDays,
    description: "Schedule templates and roster management",
    subItems: [
      {
        name: "Schedules",
        href: "/app/schedules",
        icon: List,
        description: "Manage schedules",
      },
      {
        name: "Rosters",
        href: "/app/roster",
        icon: CalendarDays,
        description: "Manage rosters",
      },
    ],
  },
  {
    name: "People",
    icon: Users,
    description: "Manage your team",
    subItems: [
      {
        name: "Employees",
        href: "/app/employees",
        icon: UserPlus,
        description: "Manage employee profiles",
      },
    ],
  },
  {
    name: "Timesheets",
    icon: Clock,
    description: "Manage timesheets",
    subItems: [
      {
        name: "My Timesheets",
        href: "/app/timesheets/my-timesheets",
        icon: Clock,
        description: "View and manage your timesheets",
      },
      {
        name: "Approvals",
        href: "/app/timesheets/approvals",
        icon: Check,
        description: "View and manage timesheet approvals",
      },
    ],
  },
  {
    name: "Compliance",
    icon: FileText,
    description: "Compliance and scheduling rules",
    subItems: [
      {
        name: "Qualifications",
        href: "/compliance/qualifications",
        icon: Award,
        description: "Manage employee qualifications and certifications",
      },
      {
        name: "Rules",
        href: "/compliance/rules",
        icon: Shield,
        description: "Configure compliance rules and requirements",
      },
    ],
  },
  {
    name: "Notifications",
    href: "/notifications",
    icon: Bell,
    description: "View notifications",
    badgeCount: 3 // Dummy badge count
  },
  {
    name: "Reports",
    href: "/app/reports",
    icon: FileText,
    description: "Analytics and insights",
  },
  {
    name: "Settings",
    href: "/app/settings",
    icon: Settings,
    description: "System configuration",
    subItems: [
      {
        name: "Cost Centres",
        href: "/app/cost-centres",
        icon: Building2,
        description: "Manage cost centres, locations, roles, and budgets",
      },
      {
        name: "Business Settings",
        href: "/app/settings/business",
        icon: Settings,
        description: "Manage business info, branding, and hours",
      },
      {
        name: "Billing",
        href: "/app/settings/billing",
        icon: CreditCard,
        description: "Subscription and billing management",
      },
      {
        name: "System Settings",
        href: "/app/settings/",
        icon: Settings,
        description: "System configuration",
      }
    ],
  },
];

// Store for tracking current active route
export const currentRoute = writable<string>('');

// Store for tracking expanded menu items
export const expandedMenus = writable<Set<string>>(new Set());

// Helper function to check if a route is active
export const isRouteActive = (href: string, currentPath: string): boolean => {
  if (!href) return false;
  
  // Exact match for dashboard
  if (href === '/app' && currentPath === '/app') {
    return true;
  }
  
  // For other routes, check if current path starts with the href
  if (href !== '/app' && currentPath.startsWith(href)) {
    return true;
  }
  
  return false;
};

// Helper function to check if any sub-item is active
export const hasActiveSubItem = (subItems: NavigationSubItem[] | undefined, currentPath: string): boolean => {
  if (!subItems) return false;
  return subItems.some(subItem => isRouteActive(subItem.href, currentPath));
};

// Function to toggle expanded menu
export const toggleExpandedMenu = (menuName: string) => {
  expandedMenus.update(expanded => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(menuName)) {
      newExpanded.delete(menuName);
    } else {
      newExpanded.add(menuName);
    }
    return newExpanded;
  });
};

// Function to update current route and auto-expand menus with active sub-items
export const updateCurrentRoute = (path: string) => {
  currentRoute.set(path);
  
  // Auto-expand menus that have active sub-items
  expandedMenus.update(expanded => {
    const newExpanded = new Set(expanded);
    
    sidebarNavigationItems.forEach(item => {
      if (item.subItems && hasActiveSubItem(item.subItems, path)) {
        newExpanded.add(item.name);
      }
    });
    
    return newExpanded;
  });
};