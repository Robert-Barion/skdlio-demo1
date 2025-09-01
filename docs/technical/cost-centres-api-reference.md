# Cost Centres API Reference

## Overview

This document provides a comprehensive reference for the Cost Centres API endpoints, including request/response formats, error codes, and usage examples.

## Base URL

All API endpoints are prefixed with `/api/cost-centres/[tenantId]` where `[tenantId]` is the unique identifier for your tenant.

## Authentication

All endpoints require authentication. Include the session token in the request headers:

```http
Authorization: Bearer <session_token>
```

## Common Response Formats

### Success Response
```json
{
  "data": {
    // Response data
  },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

### Error Response
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {
      // Additional error details
    }
  }
}
```

## Location Management

### List Locations

**GET** `/api/cost-centres/[tenantId]/locations`

Retrieve all locations for a tenant with optional filtering and pagination.

#### Query Parameters
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20, max: 100)
- `search` (string, optional): Search by name or code
- `active` (boolean, optional): Filter by active status

#### Response
```json
{
  "data": {
    "locations": [
      {
        "id": "uuid",
        "code": "KITCHEN",
        "name": "Main Kitchen",
        "description": "Primary food preparation area",
        "isActive": true,
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 25,
    "page": 1,
    "limit": 20
  }
}
```

#### Example Request
```bash
curl -X GET "https://api.example.com/api/cost-centres/tenant-123/locations?page=1&limit=10&search=kitchen" \
  -H "Authorization: Bearer <token>"
```

### Create Location

**POST** `/api/cost-centres/[tenantId]/locations`

Create a new location.

#### Request Body
```json
{
  "code": "KITCHEN",
  "name": "Main Kitchen",
  "description": "Primary food preparation area"
}
```

#### Validation Rules
- `code`: Required, 2-50 characters, uppercase letters and underscores only
- `name`: Required, 1-255 characters
- `description`: Optional, max 1000 characters

#### Response
```json
{
  "data": {
    "location": {
      "id": "uuid",
      "code": "KITCHEN",
      "name": "Main Kitchen",
      "description": "Primary food preparation area",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### Example Request
```bash
curl -X POST "https://api.example.com/api/cost-centres/tenant-123/locations" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "KITCHEN",
    "name": "Main Kitchen",
    "description": "Primary food preparation area"
  }'
```

### Get Location

**GET** `/api/cost-centres/[tenantId]/locations/[id]`

Retrieve a specific location by ID.

#### Response
```json
{
  "data": {
    "location": {
      "id": "uuid",
      "code": "KITCHEN",
      "name": "Main Kitchen",
      "description": "Primary food preparation area",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Update Location

**PUT** `/api/cost-centres/[tenantId]/locations/[id]`

Update an existing location.

#### Request Body
```json
{
  "name": "Updated Kitchen Name",
  "description": "Updated description",
  "isActive": false
}
```

#### Validation Rules
- All fields are optional
- `name`: 1-255 characters if provided
- `description`: max 1000 characters if provided

#### Response
```json
{
  "data": {
    "location": {
      "id": "uuid",
      "code": "KITCHEN",
      "name": "Updated Kitchen Name",
      "description": "Updated description",
      "isActive": false,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T11:45:00Z"
    }
  }
}
```

### Delete Location

**DELETE** `/api/cost-centres/[tenantId]/locations/[id]`

Delete a location (soft delete - sets isActive to false).

#### Response
```json
{
  "data": {
    "message": "Location deleted successfully"
  }
}
```

## Role Management

### List Roles

**GET** `/api/cost-centres/[tenantId]/roles`

Retrieve all roles for a tenant.

#### Query Parameters
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20, max: 100)
- `search` (string, optional): Search by name or code
- `active` (boolean, optional): Filter by active status

#### Response
```json
{
  "data": {
    "roles": [
      {
        "id": "uuid",
        "code": "CHEF",
        "name": "Head Chef",
        "description": "Kitchen leadership role",
        "hourlyRate": 28.50,
        "isActive": true,
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 15,
    "page": 1,
    "limit": 20
  }
}
```

### Create Role

**POST** `/api/cost-centres/[tenantId]/roles`

Create a new role.

#### Request Body
```json
{
  "code": "CHEF",
  "name": "Head Chef",
  "description": "Kitchen leadership role",
  "hourlyRate": 28.50
}
```

#### Validation Rules
- `code`: Required, 2-50 characters, uppercase letters and underscores only
- `name`: Required, 1-255 characters
- `description`: Optional, max 1000 characters
- `hourlyRate`: Optional, positive decimal number

#### Response
```json
{
  "data": {
    "role": {
      "id": "uuid",
      "code": "CHEF",
      "name": "Head Chef",
      "description": "Kitchen leadership role",
      "hourlyRate": 28.50,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Get Role

**GET** `/api/cost-centres/[tenantId]/roles/[id]`

Retrieve a specific role by ID.

### Update Role

**PUT** `/api/cost-centres/[tenantId]/roles/[id]`

Update an existing role.

#### Request Body
```json
{
  "name": "Senior Chef",
  "hourlyRate": 30.00,
  "isActive": true
}
```

### Delete Role

**DELETE** `/api/cost-centres/[tenantId]/roles/[id]`

Delete a role (soft delete).

## Employee Assignments

### Get Employee Assignments

**GET** `/api/cost-centres/[tenantId]/assignments/[employeeId]`

Retrieve all locations and roles assigned to a specific employee.

#### Response
```json
{
  "data": {
    "employee": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "locations": [
      {
        "id": "uuid",
        "code": "KITCHEN",
        "name": "Main Kitchen"
      }
    ],
    "roles": [
      {
        "id": "uuid",
        "code": "CHEF",
        "name": "Head Chef"
      }
    ]
  }
}
```

### Update Employee Assignments

**POST** `/api/cost-centres/[tenantId]/assignments`

Update employee assignments (bulk operation).

#### Request Body
```json
{
  "employeeId": "uuid",
  "locationIds": ["uuid1", "uuid2"],
  "roleIds": ["uuid3", "uuid4"]
}
```

#### Validation Rules
- `employeeId`: Required, valid employee UUID
- `locationIds`: Array of valid location UUIDs
- `roleIds`: Array of valid role UUIDs

#### Response
```json
{
  "data": {
    "message": "Employee assignments updated successfully",
    "assignments": {
      "locations": 2,
      "roles": 2
    }
  }
}
```

## Budget Management

### List Budgets

**GET** `/api/cost-centres/[tenantId]/budgets`

Retrieve all budgets with location and role details.

#### Query Parameters
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20, max: 100)
- `locationId` (string, optional): Filter by location
- `roleId` (string, optional): Filter by role
- `period` (string, optional): Filter by budget period

#### Response
```json
{
  "data": {
    "budgets": [
      {
        "id": "uuid",
        "location": {
          "id": "uuid",
          "code": "KITCHEN",
          "name": "Main Kitchen"
        },
        "role": {
          "id": "uuid",
          "code": "CHEF",
          "name": "Head Chef"
        },
        "budgetAmount": 5000.00,
        "budgetPeriod": "monthly",
        "startDate": "2024-01-01",
        "endDate": "2024-01-31",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

### Create Budget

**POST** `/api/cost-centres/[tenantId]/budgets`

Create a new budget for a location-role combination.

#### Request Body
```json
{
  "locationId": "uuid",
  "roleId": "uuid",
  "budgetAmount": 5000.00,
  "budgetPeriod": "monthly",
  "startDate": "2024-01-01",
  "endDate": "2024-01-31"
}
```

#### Validation Rules
- `locationId`: Required, valid location UUID
- `roleId`: Required, valid role UUID
- `budgetAmount`: Required, positive decimal number
- `budgetPeriod`: Required, one of: weekly, monthly, quarterly, yearly
- `startDate`: Required, valid date
- `endDate`: Required, valid date after startDate

#### Response
```json
{
  "data": {
    "budget": {
      "id": "uuid",
      "location": {
        "id": "uuid",
        "code": "KITCHEN",
        "name": "Main Kitchen"
      },
      "role": {
        "id": "uuid",
        "code": "CHEF",
        "name": "Head Chef"
      },
      "budgetAmount": 5000.00,
      "budgetPeriod": "monthly",
      "startDate": "2024-01-01",
      "endDate": "2024-01-31",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Get Budget

**GET** `/api/cost-centres/[tenantId]/budgets/[id]`

Retrieve a specific budget by ID.

### Update Budget

**PUT** `/api/cost-centres/[tenantId]/budgets/[id]`

Update an existing budget.

#### Request Body
```json
{
  "budgetAmount": 6000.00,
  "budgetPeriod": "monthly",
  "startDate": "2024-02-01",
  "endDate": "2024-02-29"
}
```

### Delete Budget

**DELETE** `/api/cost-centres/[tenantId]/budgets/[id]`

Delete a budget.

## Industry Templates

### List Templates

**GET** `/api/cost-centres/templates`

Retrieve all available industry templates.

#### Response
```json
{
  "data": {
    "templates": [
      {
        "id": "hospitality",
        "name": "Hospitality & Food Service",
        "description": "Restaurants, cafes, bars, hotels, and catering operations",
        "industry": "HOSPITALITY",
        "locations": [
          {
            "code": "KITCHEN",
            "name": "Kitchen",
            "description": "Food preparation area"
          }
        ],
        "roles": [
          {
            "code": "CHEF",
            "name": "Chef",
            "description": "Kitchen leadership role",
            "hourlyRate": 28.50
          }
        ]
      }
    ]
  }
}
```

### Apply Template

**POST** `/api/cost-centres/[tenantId]/apply-template`

Apply an industry template to create locations and roles.

#### Request Body
```json
{
  "templateId": "hospitality",
  "overwriteExisting": false
}
```

#### Validation Rules
- `templateId`: Required, valid template ID
- `overwriteExisting`: Optional boolean, default false

#### Response
```json
{
  "data": {
    "message": "Template applied successfully",
    "created": {
      "locations": 5,
      "roles": 8
    }
  }
}
```

## Statistics and Analytics

### Get Cost Centre Statistics

**GET** `/api/cost-centres/[tenantId]/stats`

Retrieve statistics about cost centres.

#### Response
```json
{
  "data": {
    "statistics": {
      "totalLocations": 10,
      "activeLocations": 8,
      "totalRoles": 15,
      "activeRoles": 12,
      "totalBudgets": 25,
      "totalAssignments": 150,
      "budgetUtilization": {
        "totalBudgeted": 50000.00,
        "totalActual": 45000.00,
        "utilizationPercentage": 90.0
      }
    }
  }
}
```

## Error Codes

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `DUPLICATE_CODE` | 409 | Cost centre code already exists |
| `INVALID_DATE_RANGE` | 400 | Budget date range is invalid |
| `BUDGET_OVERLAP` | 409 | Budget periods overlap |
| `ASSIGNMENT_CONFLICT` | 409 | Employee assignment conflicts |
| `NOT_FOUND` | 404 | Resource not found |
| `UNAUTHORIZED` | 401 | Insufficient permissions |
| `FORBIDDEN` | 403 | Access denied |
| `INTERNAL_ERROR` | 500 | Server error |

### Validation Error Details

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "code": ["Code must be 2-50 characters long"],
      "hourlyRate": ["Hourly rate must be a positive number"]
    }
  }
}
```

## Rate Limiting

API requests are rate limited to:
- **100 requests per minute** per tenant
- **1000 requests per hour** per tenant

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600
```

## Pagination

List endpoints support pagination with the following parameters:
- `page`: Page number (1-based)
- `limit`: Items per page (1-100)

Pagination metadata is included in responses:
```json
{
  "meta": {
    "total": 150,
    "page": 2,
    "limit": 20,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": true
  }
}
```

## Filtering and Search

### Search Parameters

Most list endpoints support search by name or code:
```
GET /api/cost-centres/tenant-123/locations?search=kitchen
```

### Active Status Filtering

Filter by active status:
```
GET /api/cost-centres/tenant-123/locations?active=true
```

### Date Range Filtering

For budget endpoints, filter by date ranges:
```
GET /api/cost-centres/tenant-123/budgets?startDate=2024-01-01&endDate=2024-01-31
```

## Webhooks (Future)

### Webhook Events

The following events will trigger webhooks:
- `location.created`
- `location.updated`
- `location.deleted`
- `role.created`
- `role.updated`
- `role.deleted`
- `budget.created`
- `budget.updated`
- `budget.deleted`
- `assignment.updated`

### Webhook Payload

```json
{
  "event": "location.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "tenant-123",
  "data": {
    "location": {
      "id": "uuid",
      "code": "KITCHEN",
      "name": "Main Kitchen"
    }
  }
}
```

## SDK Examples

### JavaScript/TypeScript

```typescript
import { CostCentreAPI } from '@skdlio/cost-centres';

const api = new CostCentreAPI('tenant-123', 'your-token');

// Create a location
const location = await api.locations.create({
  code: 'KITCHEN',
  name: 'Main Kitchen',
  description: 'Primary food preparation area'
});

// List roles
const roles = await api.roles.list({
  page: 1,
  limit: 20,
  search: 'chef'
});

// Create a budget
const budget = await api.budgets.create({
  locationId: location.id,
  roleId: role.id,
  budgetAmount: 5000.00,
  budgetPeriod: 'monthly',
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});
```

### Python

```python
from skdlio_cost_centres import CostCentreAPI

api = CostCentreAPI('tenant-123', 'your-token')

# Create a location
location = api.locations.create({
    'code': 'KITCHEN',
    'name': 'Main Kitchen',
    'description': 'Primary food preparation area'
})

# List roles
roles = api.roles.list(page=1, limit=20, search='chef')

# Create a budget
budget = api.budgets.create({
    'locationId': location['id'],
    'roleId': role['id'],
    'budgetAmount': 5000.00,
    'budgetPeriod': 'monthly',
    'startDate': '2024-01-01',
    'endDate': '2024-01-31'
})
```

## Best Practices

### Error Handling

Always handle potential errors in your API calls:

```typescript
try {
  const location = await api.locations.create(data);
} catch (error) {
  if (error.code === 'DUPLICATE_CODE') {
    // Handle duplicate code error
  } else if (error.code === 'VALIDATION_ERROR') {
    // Handle validation errors
  } else {
    // Handle other errors
  }
}
```

### Rate Limiting

Implement exponential backoff for rate limit errors:

```typescript
async function apiCallWithRetry(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (error.code === 'RATE_LIMIT_EXCEEDED' && i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        continue;
      }
      throw error;
    }
  }
}
```

### Caching

Cache frequently accessed data:

```typescript
class CostCentreCache {
  private cache = new Map();
  private ttl = 5 * 60 * 1000; // 5 minutes

  async getLocations(tenantId: string) {
    const key = `locations:${tenantId}`;
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.ttl) {
      return cached.data;
    }

    const data = await api.locations.list({ tenantId });
    this.cache.set(key, { data, timestamp: Date.now() });
    return data;
  }
}
```

## Conclusion

This API reference provides comprehensive documentation for the Cost Centres feature. The API is designed to be RESTful, consistent, and easy to integrate with your applications.

For additional support or questions about specific endpoints, please refer to the main documentation or contact our support team.
