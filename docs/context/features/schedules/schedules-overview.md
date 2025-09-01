# Schedules Feature Overview

## Introduction

The Schedules feature provides a comprehensive work schedule management system that enables organizations to create, manage, and assign standardized work patterns to employees. It serves as the foundation for roster creation by providing reusable schedule templates that define working hours, break times, and shift patterns for different roles and locations.

## Core Design Principles

### Template-Based Approach
- **Reusable Templates**: Create once, use many times across employees and rosters
- **Flexible Patterns**: Support weekly, bi-weekly, monthly, and custom schedule cycles
- **Role-Specific Schedules**: Different schedules for different job roles and locations
- **Compliance Integration**: Built-in support for award compliance and break requirements

### Multi-Level Schedule Management
- **Schedule Templates**: Master schedules that define working patterns
- **Shift Definitions**: Individual shifts within each schedule template
- **Employee Assignments**: Link employees to specific schedules with effective dates
- **Roster Integration**: Apply schedules to roster creation and management

### Operational Flexibility
- **Active/Inactive Status**: Soft deletion for historical data preservation
- **Default Schedules**: Mark commonly used schedules as defaults for quick assignment
- **Effective Date Management**: Schedule changes with proper date tracking
- **Bulk Operations**: Efficient management of multiple employee assignments

## Key Features

### 1. Schedule Template Management
- Create, edit, and deactivate schedule templates
- Define schedule types (weekly, bi-weekly, monthly, custom)
- Set default schedules for quick employee assignment
- Template versioning and change tracking

### 2. Shift Pattern Definition
- Define shifts for each day of the week
- Set start times, end times, and break durations
- Mark non-working days (weekends, holidays)
- Support for split shifts and overnight shifts

### 3. Employee Schedule Assignment
- Assign schedules to individual employees
- Effective date management for schedule changes
- Bulk assignment operations for efficiency
- Schedule conflict detection and resolution

### 4. Industry Templates
- Pre-configured schedule templates for common industries
- Hospitality, Healthcare, Retail, Manufacturing, Field Services, Security
- Quick setup with industry-standard working patterns
- Customizable after template application

### 5. Compliance Integration
- Break time requirements per award
- Maximum working hours validation
- Rest period compliance checking
- Award-specific schedule rules

### 6. Roster Integration
- Apply schedules to roster creation
- Automatic shift generation based on schedule templates
- Cost centre filtering for schedule assignment
- Schedule-based conflict detection

## Technical Architecture

### Database Schema
```
schedules (Templates)
├── id (UUID)
├── name (VARCHAR(255))
├── description (TEXT)
├── schedule_type (VARCHAR(50))
├── is_active (BOOLEAN)
├── is_default (BOOLEAN)
├── created_by (UUID)
└── timestamps

schedule_shifts (Shift Definitions)
├── id (UUID)
├── schedule_id (UUID)
├── day_of_week (INTEGER)
├── start_time (TIME)
├── end_time (TIME)
├── break_duration (INTEGER)
├── is_working_day (BOOLEAN)
└── timestamps

employee_schedules (Assignments)
├── id (UUID)
├── employee_id (UUID)
├── schedule_id (UUID)
├── effective_date (DATE)
├── end_date (DATE)
├── created_by (UUID)
└── timestamps
```

### API Endpoints
- `GET/POST /api/schedules` - Schedule template CRUD
- `GET/PUT/DELETE /api/schedules/[id]` - Individual schedule operations
- `GET/POST /api/schedules/[id]/shifts` - Shift pattern management
- `GET/POST /api/employee-schedules` - Employee schedule assignments
- `GET /api/schedules/templates` - Industry template access

### Edge Functions
- `schedules-get-all` - List schedules with filtering and pagination
- `schedules-create` - Create new schedule with shifts
- `schedules-update` - Update schedule and shift patterns
- `schedules-delete` - Delete schedule with cascade to assignments
- `employee-schedules-assign` - Bulk employee schedule assignment

## Business Value

### Operational Efficiency
- **Reduced Setup Time**: Reusable templates eliminate repetitive schedule creation
- **Consistency**: Standardized working patterns across the organization
- **Compliance**: Built-in award compliance reduces manual checking
- **Scalability**: Templates scale with business growth

### Cost Management
- **Predictable Labor Costs**: Standardized schedules enable better cost forecasting
- **Budget Alignment**: Schedule-based rostering aligns with cost centre budgets
- **Overtime Prevention**: Schedule compliance reduces unexpected overtime costs
- **Resource Optimization**: Efficient schedule assignment maximizes productivity

### Employee Experience
- **Predictable Work Patterns**: Employees know their regular working hours
- **Fair Distribution**: Consistent schedules across similar roles
- **Compliance Protection**: Proper break times and rest periods
- **Transparency**: Clear schedule visibility and change notifications

## Integration Points

### Core System Integration
- **Rostering Module**: Schedule templates drive roster creation
- **Cost Centres**: Schedule assignment filtered by location and role
- **Employee Management**: Direct integration with employee records
- **Compliance Engine**: Award interpretation and rule validation

### External Systems
- **Payroll Integration**: Schedule data feeds into payroll calculations
- **Time & Attendance**: Schedule templates guide time capture rules
- **Reporting**: Schedule analytics and utilization reporting
- **Mobile Apps**: Schedule visibility for employee self-service

## Success Metrics

### Adoption Metrics
- **Template Usage**: Number of schedule templates created and used
- **Assignment Coverage**: Percentage of employees with assigned schedules
- **Default Schedule Usage**: Utilization of default schedule assignments
- **Industry Template Adoption**: Usage of pre-built industry templates

### Efficiency Metrics
- **Setup Time Reduction**: Time saved in roster creation using templates
- **Compliance Rate**: Percentage of rosters meeting schedule compliance
- **Conflict Resolution**: Reduction in schedule-related conflicts
- **Employee Satisfaction**: Feedback on schedule predictability and fairness

### Business Impact
- **Labor Cost Reduction**: Decreased overtime and compliance violations
- **Productivity Improvement**: Better resource utilization through standardization
- **Compliance Risk Reduction**: Fewer award violations and penalties
- **Operational Scalability**: Ability to handle growth without proportional overhead
