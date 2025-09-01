# Cost Centres User Guide

## Introduction

Welcome to the Cost Centres feature! This guide will help you set up and manage your organization's cost allocation structure. Cost Centres help you track labor costs by location and role, making it easier to manage budgets and analyze performance.

## Getting Started

### What are Cost Centres?

Cost Centres are organizational units that help you track and allocate costs. In our system, we use a simple 2-level structure:

- **Locations** (Level 1): Physical or logical areas where work happens (e.g., Kitchen, Bar, Reception)
- **Roles** (Level 2): Job positions or responsibilities (e.g., Chef, Server, Manager)

### Quick Setup Options

#### Option 1: Use Industry Templates (Recommended)
1. Navigate to **Cost Centres** in the main menu
2. Click **"Apply Industry Template"** button
3. Choose your industry (Hospitality, Healthcare, Retail, etc.)
4. Review the pre-configured locations and roles
5. Click **"Apply Template"** to set up your cost centres

#### Option 2: Manual Setup
1. Navigate to **Cost Centres** in the main menu
2. Start by creating your first location
3. Add roles for that location
4. Repeat for additional locations

## Managing Locations

### Creating a Location

1. Go to the **Locations** tab in Cost Centres
2. Click **"Add Location"** button
3. Fill in the required information:
   - **Code**: A unique identifier (uppercase letters and underscores only, e.g., `KITCHEN`, `MAIN_BAR`)
   - **Name**: Display name (e.g., "Main Kitchen", "Bar Area")
   - **Description**: Optional details about the location
4. Click **"Create Location"**

**Tips for Location Codes:**
- Use descriptive codes like `KITCHEN`, `BAR`, `RECEPTION`
- Keep codes short but meaningful
- Use underscores for multi-word codes: `MAIN_KITCHEN`, `OUTDOOR_DINING`

### Editing a Location

1. Find the location in the list
2. Click the **Edit** button (pencil icon)
3. Update the name, description, or active status
4. Click **"Update Location"**

### Deactivating a Location

1. Find the location in the list
2. Click the **Edit** button
3. Uncheck **"Active"** status
4. Click **"Update Location"**

**Note:** Deactivated locations won't appear in new assignments but remain for historical data.

## Managing Roles

### Creating a Role

1. Go to the **Roles** tab in Cost Centres
2. Click **"Add Role"** button
3. Fill in the required information:
   - **Code**: Unique identifier (e.g., `CHEF`, `SERVER`, `MANAGER`)
   - **Name**: Display name (e.g., "Head Chef", "Server", "Restaurant Manager")
   - **Description**: Optional role details
   - **Hourly Rate**: Base hourly rate for cost calculations
4. Click **"Create Role"**

**Tips for Role Codes:**
- Use standard job titles: `CHEF`, `SERVER`, `MANAGER`
- Be specific: `HEAD_CHEF`, `SOUS_CHEF`, `LINE_COOK`
- Include seniority: `SENIOR_SERVER`, `JUNIOR_SERVER`

### Setting Hourly Rates

Hourly rates are used for:
- **Cost calculations** when employees work shifts
- **Budget planning** and forecasting
- **Performance analysis** and reporting

**Best Practices:**
- Set rates based on your actual pay structure
- Update rates when pay scales change
- Use rates that align with Modern Award classifications

### Editing and Deactivating Roles

Follow the same process as locations:
1. Find the role in the list
2. Click **Edit** to modify details or deactivate
3. Update hourly rates as needed
4. Save changes

## Employee Assignments

### Assigning Employees to Cost Centres

1. Go to the **Employees** section
2. Find the employee you want to assign
3. Click **"Edit Assignments"**
4. Select the locations and roles this employee can work in
5. Click **"Save Assignments"**

**Key Points:**
- Employees can be assigned to **multiple locations and roles**
- There's no limit on the number of assignments
- Assignments determine which shifts an employee can be scheduled for
- Changes take effect immediately

### Bulk Assignment Updates

For efficiency, you can update multiple employees at once:

1. Go to **Employees** section
2. Select multiple employees using checkboxes
3. Click **"Bulk Assign"**
4. Choose locations and roles for all selected employees
5. Click **"Apply to All"**

## Budget Management

### Creating Budgets

1. Go to the **Budgets** tab in Cost Centres
2. Click **"Add Budget"** button
3. Select a **Location** and **Role** combination
4. Set the **Budget Amount** (in AUD)
5. Choose the **Budget Period**:
   - **Weekly**: Recurring weekly budget
   - **Monthly**: Recurring monthly budget
   - **Quarterly**: Recurring quarterly budget
   - **Yearly**: Annual budget
6. Set **Start Date** and **End Date**
7. Click **"Create Budget"**

### Budget Periods Explained

- **Weekly**: Budget resets every week (e.g., $1,000 per week)
- **Monthly**: Budget resets every month (e.g., $4,000 per month)
- **Quarterly**: Budget resets every 3 months (e.g., $12,000 per quarter)
- **Yearly**: Annual budget (e.g., $48,000 per year)

### Monitoring Budget Performance

The system automatically tracks:
- **Actual costs** based on scheduled shifts
- **Budget utilization** percentage
- **Variance** between budgeted and actual costs
- **Forecasting** based on current trends

### Budget Alerts

You can set up alerts for:
- **Over-budget** situations
- **Approaching budget limits** (e.g., 80% of budget used)
- **Unusual spending patterns**

## Industry Templates

### Available Templates

We provide pre-configured templates for common industries:

#### Hospitality & Food Service
- **Locations**: Kitchen, Bar, Dining Room, Reception, Outdoor Dining
- **Roles**: Chef, Server, Bartender, Manager, Kitchen Hand
- **Features**: Award-aligned rates, penalty rate configurations

#### Healthcare
- **Locations**: General Ward, ICU, Emergency, Operating Theatre, Outpatients
- **Roles**: Registered Nurse, Doctor, Care Assistant, Specialist
- **Features**: Patient ratio requirements, clinical certifications

#### Retail
- **Locations**: Sales Floor, Customer Service, Stockroom, Checkout
- **Roles**: Sales Assistant, Manager, Cashier, Stock Associate
- **Features**: Customer-facing roles, POS integration

#### Manufacturing
- **Locations**: Production Floor, Assembly Line, Quality Control, Warehouse
- **Roles**: Machine Operator, Supervisor, Quality Inspector, Maintenance
- **Features**: Shift patterns, safety requirements

### Applying Templates

1. Click **"Apply Industry Template"** in Cost Centres
2. Browse available templates
3. Preview the locations and roles included
4. Choose whether to **overwrite existing** cost centres
5. Click **"Apply Template"**

**After applying a template:**
- Review and customize the locations and roles
- Adjust hourly rates to match your pay structure
- Add any additional cost centres specific to your business
- Set up budgets for the new cost centres

## Reporting and Analytics

### Cost Centre Reports

Access reports from the **Reports** section:

#### Location Performance Report
- Cost breakdown by location
- Employee utilization by location
- Budget vs actual costs by location
- Trend analysis over time

#### Role Performance Report
- Cost analysis by role
- Employee productivity by role
- Hourly rate effectiveness
- Role utilization patterns

#### Combined Cost Centre Report
- Location + Role combination analysis
- Most/least expensive cost centres
- Budget variance by cost centre
- Forecasting and recommendations

### Export Options

All reports can be exported as:
- **CSV**: For spreadsheet analysis
- **PDF**: For presentations and documentation
- **Excel**: With formatting and charts

### Dashboard Overview

The Cost Centres dashboard shows:
- **Total active locations and roles**
- **Budget utilization summary**
- **Recent cost centre activity**
- **Quick access to common actions**

## Best Practices

### Code Naming Conventions

**Locations:**
- Use clear, descriptive names
- Be consistent with naming patterns
- Consider future expansion

**Examples:**
```
KITCHEN → "Main Kitchen"
BAR → "Bar Area"
RECEPTION → "Front Reception"
OUTDOOR_DINING → "Outdoor Dining Area"
```

**Roles:**
- Align with job titles
- Include seniority levels
- Match Modern Award classifications

**Examples:**
```
HEAD_CHEF → "Head Chef"
SOUS_CHEF → "Sous Chef"
SENIOR_SERVER → "Senior Server"
JUNIOR_SERVER → "Junior Server"
```

### Budget Planning

1. **Start with historical data** if available
2. **Set realistic budgets** based on actual costs
3. **Review and adjust** budgets regularly
4. **Use different periods** for different cost centres
5. **Plan for seasonal variations**

### Employee Assignment Strategy

1. **Assign based on actual capabilities** not just job titles
2. **Consider cross-training** opportunities
3. **Review assignments regularly** as roles evolve
4. **Document assignment reasons** for future reference

## Troubleshooting

### Common Issues

#### "Code already exists" Error
- **Solution**: Choose a different code or check for existing cost centres
- **Prevention**: Use unique, descriptive codes

#### "Invalid date range" Error
- **Solution**: Ensure end date is after start date
- **Prevention**: Use the date picker to avoid manual entry errors

#### "Budget overlap" Error
- **Solution**: Adjust date ranges to avoid overlapping periods
- **Prevention**: Plan budget periods carefully

#### Employee not appearing in roster
- **Solution**: Check employee cost centre assignments
- **Prevention**: Assign employees to appropriate locations and roles

### Getting Help

If you need assistance:

1. **Check this guide** for common solutions
2. **Review the FAQ** section
3. **Contact support** with specific error messages
4. **Provide screenshots** of any issues

## Advanced Features

### Cost Centre Groups (Future)
- Group related cost centres for reporting
- Set group-level budgets
- Analyze performance by groups

### Transfer Pricing (Future)
- Allocate costs between departments
- Track inter-department services
- Calculate transfer rates

### Activity-Based Costing (Future)
- Track costs by specific activities
- Analyze cost drivers
- Optimize resource allocation

## Conclusion

The Cost Centres feature provides powerful tools for managing your organization's cost structure. By following this guide and implementing best practices, you'll be able to:

- **Track costs accurately** by location and role
- **Manage budgets effectively** with real-time monitoring
- **Analyze performance** with comprehensive reporting
- **Scale your operations** with flexible cost centre management

Remember to review and update your cost centre structure regularly as your business evolves. The system is designed to grow with you!
