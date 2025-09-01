# Feature Flag Edge Functions API Reference

## Overview

This document provides comprehensive API documentation for the feature flag Edge Functions with RBAC integration. These functions provide secure, scalable access to feature flag operations with proper authentication and authorization.

## Base URL

```
https://{PROJECT_REF}.supabase.co/functions/v1/
```

## Authentication

All Edge Functions require a valid JWT token in the Authorization header:

```
Authorization: Bearer {JWT_TOKEN}
```

## Common Response Format

All functions return responses in the following format:

```json
{
  "success": boolean,
  "data": any,
  "error": string | null,
  "timestamp": string
}
```

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid or missing JWT |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## 1. Get Feature Flag State

### Endpoint
```
GET /feature-flags-get-state
```

### Description
Retrieves the complete feature flag state for the authenticated user's tenant.

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body
None

### Response

#### Success (200)
```json
{
  "success": true,
  "data": [
    {
      "moduleName": "timesheets",
      "moduleDisplayName": "Timesheets",
      "moduleCategory": "time-tracking",
      "moduleColor": "#3B82F6",
      "isEnabled": true,
      "config": {
        "allowOvertime": true,
        "maxHoursPerDay": 12
      }
    },
    {
      "moduleName": "roster",
      "moduleDisplayName": "Roster Management",
      "moduleCategory": "scheduling",
      "moduleColor": "#10B981",
      "isEnabled": false,
      "config": {}
    }
  ],
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Error (403 - Insufficient Permissions)
```json
{
  "success": false,
  "data": null,
  "error": "Insufficient permissions. Required: feature_flags:read",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Required Permissions
- `feature_flags:read`

### Example Usage

```javascript
const response = await fetch('https://your-project.supabase.co/functions/v1/feature-flags-get-state', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  }
});

const result = await response.json();
if (result.success) {
  console.log('Feature flags:', result.data);
} else {
  console.error('Error:', result.error);
}
```

---

## 2. Check Module Status

### Endpoint
```
POST /feature-flags-check-module
```

### Description
Checks if a specific module is enabled for the authenticated user's tenant.

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body
```json
{
  "moduleName": "timesheets"
}
```

### Response

#### Success (200)
```json
{
  "success": true,
  "data": {
    "moduleName": "timesheets",
    "isEnabled": true,
    "config": {
      "allowOvertime": true,
      "maxHoursPerDay": 12
    }
  },
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Error (404 - Module Not Found)
```json
{
  "success": false,
  "data": null,
  "error": "Module 'invalid-module' not found",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Required Permissions
- `feature_flags:read`

### Example Usage

```javascript
const response = await fetch('https://your-project.supabase.co/functions/v1/feature-flags-check-module', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    moduleName: 'timesheets'
  })
});

const result = await response.json();
if (result.success) {
  console.log('Module enabled:', result.data.isEnabled);
} else {
  console.error('Error:', result.error);
}
```

---

## 3. Update Feature Flag

### Endpoint
```
POST /feature-flags-update
```

### Description
Enables or disables a feature flag for the authenticated user's tenant.

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body
```json
{
  "moduleName": "timesheets",
  "isEnabled": true,
  "config": {
    "allowOvertime": true,
    "maxHoursPerDay": 12
  }
}
```

### Response

#### Success (200)
```json
{
  "success": true,
  "data": {
    "moduleName": "timesheets",
    "isEnabled": true,
    "config": {
      "allowOvertime": true,
      "maxHoursPerDay": 12
    },
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Error (403 - Insufficient Permissions)
```json
{
  "success": false,
  "data": null,
  "error": "Insufficient permissions. Required: feature_flags:update",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Required Permissions
- `feature_flags:update`

### Example Usage

```javascript
const response = await fetch('https://your-project.supabase.co/functions/v1/feature-flags-update', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    moduleName: 'timesheets',
    isEnabled: true,
    config: {
      allowOvertime: true,
      maxHoursPerDay: 12
    }
  })
});

const result = await response.json();
if (result.success) {
  console.log('Feature flag updated:', result.data);
} else {
  console.error('Error:', result.error);
}
```

---

## 4. Get Audit Logs

### Endpoint
```
POST /feature-flags-audit-logs
```

### Description
Retrieves audit logs for feature flag changes with filtering and pagination.

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body
```json
{
  "limit": 50,
  "offset": 0,
  "moduleName": "timesheets",
  "action": "enable",
  "startDate": "2024-01-01T00:00:00Z",
  "endDate": "2024-01-15T23:59:59Z"
}
```

### Response

#### Success (200)
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "tenantId": "default-tenant",
      "userId": "user-uuid",
      "action": "enable",
      "moduleName": "timesheets",
      "oldValue": null,
      "newValue": {
        "allowOvertime": true,
        "maxHoursPerDay": 12
      },
      "metadata": {
        "ipAddress": "192.168.1.1",
        "userAgent": "Mozilla/5.0..."
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Required Permissions
- `feature_flags:read`

### Example Usage

```javascript
const response = await fetch('https://your-project.supabase.co/functions/v1/feature-flags-audit-logs', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    limit: 50,
    offset: 0,
    moduleName: 'timesheets',
    action: 'enable'
  })
});

const result = await response.json();
if (result.success) {
  console.log('Audit logs:', result.data);
} else {
  console.error('Error:', result.error);
}
```

---

## 5. Get Audit Summary

### Endpoint
```
POST /feature-flags-audit-summary
```

### Description
Retrieves summary statistics for feature flag audit logs.

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body
```json
{
  "days": 30
}
```

### Response

#### Success (200)
```json
{
  "success": true,
  "data": {
    "totalChanges": 150,
    "enableCount": 75,
    "disableCount": 25,
    "configUpdates": 50,
    "viewCount": 1000,
    "mostActiveUser": "user-uuid",
    "mostChangedModule": "timesheets",
    "lastChangeDate": "2024-01-15T10:30:00Z"
  },
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Required Permissions
- `feature_flags:read`

---

## Rate Limiting

All Edge Functions are subject to rate limiting:

- **Default Limit**: 100 requests per minute per user
- **Burst Limit**: 200 requests per minute per user
- **Response Headers**: Include rate limit information

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600
```

---

## Caching

### Client-Side Caching
The client-side service implements intelligent caching:

- **Cache Duration**: 5 minutes (300 seconds)
- **Cache Invalidation**: On feature flag changes
- **Cache Key**: `feature-flags:{tenantId}`

### Cache Headers
```http
Cache-Control: public, max-age=300
ETag: "abc123"
Last-Modified: Mon, 15 Jan 2024 10:30:00 GMT
```

---

## Error Handling

### Common Error Patterns

#### 1. Authentication Errors
```json
{
  "success": false,
  "error": "Invalid JWT token",
  "code": "AUTH_ERROR"
}
```

#### 2. Permission Errors
```json
{
  "success": false,
  "error": "Insufficient permissions. Required: feature_flags:update",
  "code": "PERMISSION_DENIED"
}
```

#### 3. Validation Errors
```json
{
  "success": false,
  "error": "Invalid module name: invalid-module",
  "code": "VALIDATION_ERROR"
}
```

#### 4. Database Errors
```json
{
  "success": false,
  "error": "Database connection failed",
  "code": "DATABASE_ERROR"
}
```

### Error Response Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `AUTH_ERROR` | Authentication failed | 401 |
| `PERMISSION_DENIED` | Insufficient permissions | 403 |
| `VALIDATION_ERROR` | Invalid request parameters | 400 |
| `NOT_FOUND` | Resource not found | 404 |
| `DATABASE_ERROR` | Database operation failed | 500 |
| `RATE_LIMIT_EXCEEDED` | Rate limit exceeded | 429 |

---

## Best Practices

### 1. **Error Handling**
```javascript
try {
  const response = await fetch('/feature-flags-get-state', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  
  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error);
  }
  
  return result.data;
} catch (error) {
  console.error('Feature flag error:', error);
  // Handle error appropriately
}
```

### 2. **Caching Strategy**
```javascript
// Use client-side caching for frequently accessed data
const cacheKey = `feature-flags:${tenantId}`;
const cached = localStorage.getItem(cacheKey);

if (cached) {
  const { data, timestamp } = JSON.parse(cached);
  if (Date.now() - timestamp < 300000) { // 5 minutes
    return data;
  }
}
```

### 3. **Permission Checking**
```javascript
// Always check permissions before making requests
const hasPermission = await checkPermission('feature_flags:update');
if (!hasPermission) {
  throw new Error('Insufficient permissions');
}
```

### 4. **Request Optimization**
```javascript
// Batch requests when possible
const modules = ['timesheets', 'roster', 'schedules'];
const results = await Promise.all(
  modules.map(module => 
    fetch('/feature-flags-check-module', {
      method: 'POST',
      body: JSON.stringify({ moduleName: module })
    })
  )
);
```

---

## Testing

### 1. **Unit Testing**
```javascript
// Test individual function responses
describe('Feature Flag Edge Functions', () => {
  test('should return feature flags for authenticated user', async () => {
    const response = await fetch('/feature-flags-get-state', {
      headers: { 'Authorization': `Bearer ${validToken}` }
    });
    
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.success).toBe(true);
    expect(Array.isArray(result.data)).toBe(true);
  });
});
```

### 2. **Integration Testing**
```javascript
// Test complete workflows
test('should enable feature flag and log audit entry', async () => {
  // Enable feature flag
  const updateResponse = await fetch('/feature-flags-update', {
    method: 'POST',
    body: JSON.stringify({
      moduleName: 'timesheets',
      isEnabled: true
    })
  });
  
  expect(updateResponse.status).toBe(200);
  
  // Verify audit log
  const auditResponse = await fetch('/feature-flags-audit-logs');
  const auditResult = await auditResponse.json();
  
  expect(auditResult.data[0].action).toBe('enable');
  expect(auditResult.data[0].moduleName).toBe('timesheets');
});
```

---

## Monitoring

### 1. **Performance Metrics**
- Response time percentiles (P50, P95, P99)
- Request rate per function
- Error rate per function
- Cache hit rate

### 2. **Business Metrics**
- Feature flag usage by module
- Most active users
- Permission check success rate
- Audit log volume

### 3. **Health Checks**
```bash
# Check function health
curl -X GET "https://your-project.supabase.co/functions/v1/feature-flags-get-state" \
  -H "Authorization: Bearer $JWT_TOKEN"
```

---

## Security Considerations

### 1. **Authentication**
- All requests require valid JWT tokens
- Tokens are validated on every request
- Expired tokens are rejected

### 2. **Authorization**
- RBAC permissions are checked on every request
- Permission checks are logged for audit
- Failed permission checks are tracked

### 3. **Data Protection**
- Sensitive data is not logged
- Audit logs are encrypted at rest
- Access to audit logs is restricted

### 4. **Rate Limiting**
- Prevents abuse and DoS attacks
- Limits are enforced per user
- Rate limit headers are included in responses

---

## Support

For issues with the Edge Functions API:

1. **Check the logs**: Review Supabase function logs
2. **Verify permissions**: Ensure user has required permissions
3. **Test authentication**: Verify JWT token is valid
4. **Check rate limits**: Ensure not exceeding rate limits
5. **Review documentation**: Check this API reference

### Contact
- **Technical Issues**: Development team
- **Permission Issues**: System administrator
- **General Support**: Support team
