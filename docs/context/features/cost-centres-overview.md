# Cost Centres Feature Overview

## Introduction

The Cost Centres feature provides a flexible, hierarchical system for managing organizational cost allocation and workforce planning. It implements a simplified 2-level hierarchy approach that balances complexity with usability, focusing on Location (Level 1) and Role (Level 2) as the primary cost allocation units.

## Core Design Principles

### Simplified Hierarchy
- **Level 1: Location** - Primary cost centre (e.g., Kitchen, Bar, Reception)
- **Level 2: Role** - Secondary cost centre (e.g., Chef, Server, Manager)
- **Optional: Department** - Can be added by organizations if needed
- **Compliance: Skill Requirements** - Not cost centres, used for award interpretation

### User-Defined Flexibility
- **Short Codes**: User-defined, mandatory, uppercase letters and underscores only
- **Custom Names**: Descriptive names for easy identification
- **Active/Inactive Status**: Soft deletion for historical data preservation
- **Unlimited Assignments**: Employees can be assigned to multiple locations and roles

### Direct Cost Allocation
- **Shift-Based Allocation**: Costs allocated to specific Location+Role combination of each shift
- **Real-Time Tracking**: Budget vs actual cost monitoring
- **Period-Based Budgeting**: Weekly, monthly, quarterly, yearly budget cycles
- **Variance Reporting**: Budget performance analysis and forecasting

## Key Features

### 1. Location Management
- Create, edit, and deactivate locations
- Unique short codes for reporting and exports
- Description fields for detailed documentation
- Active status filtering for operational management

### 2. Role Management
- Define roles with hourly rates for cost calculations
- Award classification alignment
- Required qualifications tracking
- Replacement role logic for coverage planning

### 3. Employee Assignment
- Many-to-many relationships between employees and locations/roles
- No primary/secondary designation needed
- Flexible assignment without restrictions
- Bulk assignment operations for efficiency

### 4. Budget Management
- Per Location+Role combination budgeting
- Multiple budget periods (weekly, monthly, quarterly, yearly)
- Date range validation and overlap prevention
- Real-time budget utilization tracking

### 5. Industry Templates
- Pre-configured templates for common industries
- Hospitality, Healthcare, Retail, Manufacturing, Field Services, Security
- Quick setup with industry-standard locations and roles
- Customizable after template application

### 6. Reporting & Analytics
- Location-based cost analysis
- Role-based utilization reporting
- Combined cost centre performance metrics
- Budget variance and forecasting reports

## Technical Architecture

### Database Schema
```
locations (Level 1)
├── id (UUID)
├── code (VARCHAR(50), UNIQUE)
├── name (VARCHAR(255))
├── description (TEXT)
├── is_active (BOOLEAN)
└── timestamps

roles (Level 2)
├── id (UUID)
├── code (VARCHAR(50), UNIQUE)
├── name (VARCHAR(255))
├── description (TEXT)
├── hourly_rate (DECIMAL(10,2))
├── is_active (BOOLEAN)
└── timestamps

employee_locations (Assignments)
├── employee_id (UUID)
├── location_id (UUID)
└── timestamps

employee_roles (Assignments)
├── employee_id (UUID)
├── role_id (UUID)
└── timestamps

cost_centre_budgets (Budgeting)
├── location_id (UUID)
├── role_id (UUID)
├── budget_amount (DECIMAL(12,2))
├── budget_period (VARCHAR(20))
├── start_date (DATE)
├── end_date (DATE)
└── timestamps
```

### API Endpoints
- `GET/POST /api/cost-centres/[tenantId]/locations` - Location CRUD
- `GET/POST /api/cost-centres/[tenantId]/roles` - Role CRUD
- `POST /api/cost-centres/[tenantId]/assignments` - Employee assignments
- `GET/POST /api/cost-centres/[tenantId]/budgets` - Budget management
- `GET /api/cost-centres/templates` - Industry templates
- `POST /api/cost-centres/[tenantId]/apply-template` - Template application
- `GET /api/cost-centres/[tenantId]/stats` - Statistics and analytics

### Frontend Components
- `LocationManager.svelte` - Location CRUD operations
- `RoleManager.svelte` - Role CRUD operations
- `BudgetManager.svelte` - Budget management
- `CostCentreOverview.svelte` - Dashboard and analytics
- `IndustryTemplateModal.svelte` - Template selection and application

## Business Benefits

### For Roster Managers
- **Clear Cost Visibility**: See exactly where labor costs are allocated
- **Budget Control**: Set and monitor budgets per cost centre combination
- **Efficient Assignment**: Quickly assign employees to multiple locations/roles
- **Template Acceleration**: Fast setup using industry templates

### For Business Owners
- **Cost Predictability**: Better forecasting and budget management
- **Performance Insights**: Location and role-based performance analysis
- **Compliance Assurance**: Award-aligned role definitions
- **Scalability**: Easy expansion to new locations and roles

### For Payroll Managers
- **Accurate Cost Allocation**: Precise shift-based cost assignment
- **Budget Variance Tracking**: Real-time budget vs actual monitoring
- **Export Capabilities**: Clean data for external systems
- **Audit Trail**: Complete history of assignments and changes

### For Employees
- **Clear Role Definition**: Understanding of assigned locations and roles
- **Fair Assignment**: Transparent assignment logic
- **Career Development**: Clear progression paths within role hierarchy

## Integration Points

### Rostering System
- **Employee Matching**: Rostering service queries employee assignments
- **Shift Assignment**: Shifts assigned to specific Location+Role combinations
- **Cost Calculation**: Shift costs calculated based on role hourly rates
- **Coverage Planning**: Template-based minimum coverage requirements

### Reporting System
- **Cost Analysis**: Location and role-based cost breakdowns
- **Utilization Metrics**: Employee utilization across assignments
- **Budget Performance**: Variance analysis and forecasting
- **Export Capabilities**: CSV, PDF, Excel export formats

### Compliance System
- **Award Alignment**: Role definitions aligned with Modern Awards
- **Qualification Tracking**: Required qualifications per role
- **Penalty Rate Application**: Role-based penalty rate calculations
- **Break Requirements**: Role-specific break and rest requirements

## Future Enhancements

### Phase 2 Features
- **Advanced Hierarchy**: Support for 3-5 level hierarchies
- **Cost Centre Groups**: Logical grouping of related cost centres
- **Transfer Pricing**: Inter-department cost allocation
- **Activity-Based Costing**: Detailed activity cost tracking

### Integration Enhancements
- **Payroll System Integration**: Direct integration with Xero, MYOB
- **POS System Integration**: Sales data correlation with labor costs
- **ERP Integration**: Enterprise resource planning system connections
- **BI Tool Integration**: Business intelligence platform connections

### Advanced Analytics
- **Predictive Cost Modeling**: AI-powered cost forecasting
- **Scenario Planning**: What-if analysis for different staffing scenarios
- **Benchmarking**: Industry comparison and benchmarking
- **Real-Time Dashboards**: Live cost and performance monitoring

## Success Metrics

### Implementation Success
- **Setup Time**: < 30 minutes for basic cost centre configuration
- **User Adoption**: > 80% of roster managers using cost centre features
- **Data Accuracy**: < 2% error rate in cost allocation
- **Template Usage**: > 60% of new tenants using industry templates

### Business Impact
- **Cost Visibility**: 100% of labor costs allocated to specific cost centres
- **Budget Control**: < 5% variance between budgeted and actual costs
- **Efficiency Gains**: 50% reduction in time to create cost centre structure
- **Compliance**: 100% role definitions aligned with Modern Awards

## Conclusion

The Cost Centres feature provides a robust, flexible foundation for organizational cost management and workforce planning. By focusing on a simplified 2-level hierarchy while maintaining the flexibility for future expansion, it delivers immediate value while supporting long-term growth and complexity requirements.

The implementation balances technical sophistication with user experience, providing powerful functionality through an intuitive interface. Industry templates accelerate time-to-value, while the comprehensive API and reporting capabilities ensure the system can grow with the organization's needs.
