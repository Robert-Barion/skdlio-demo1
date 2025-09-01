# Monitoring & Alerting Setup - Feature Flags with RBAC

## Overview

This document outlines the monitoring and alerting configuration for the feature flag system with RBAC integration. Proper monitoring ensures system reliability, performance, and security.

## Monitoring Architecture

### 1. **Supabase Dashboard Monitoring**
- Edge Function performance metrics
- Database query performance
- Authentication and authorization logs
- Error rates and response times

### 2. **Application-Level Monitoring**
- Feature flag usage patterns
- RBAC permission checks
- User experience metrics
- Error tracking and alerting

### 3. **Infrastructure Monitoring**
- Server performance
- Network latency
- Resource utilization
- Security events

## Supabase Dashboard Configuration

### Edge Function Monitoring

#### **Performance Metrics**
```sql
-- Monitor Edge Function invocation rates
SELECT 
  function_name,
  COUNT(*) as invocations,
  AVG(duration_ms) as avg_duration,
  MAX(duration_ms) as max_duration,
  MIN(duration_ms) as min_duration
FROM supabase_functions_logs
WHERE function_name LIKE 'feature-flags%'
  AND created_at >= NOW() - INTERVAL '24 hours'
GROUP BY function_name
ORDER BY invocations DESC;
```

#### **Error Rate Monitoring**
```sql
-- Monitor Edge Function error rates
SELECT 
  function_name,
  COUNT(*) as total_invocations,
  COUNT(*) FILTER (WHERE status_code >= 400) as errors,
  ROUND(
    COUNT(*) FILTER (WHERE status_code >= 400) * 100.0 / COUNT(*), 
    2
  ) as error_rate_percent
FROM supabase_functions_logs
WHERE function_name LIKE 'feature-flags%'
  AND created_at >= NOW() - INTERVAL '24 hours'
GROUP BY function_name
ORDER BY error_rate_percent DESC;
```

### Database Performance Monitoring

#### **Feature Flag Query Performance**
```sql
-- Monitor feature flag query performance
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  rows
FROM pg_stat_statements
WHERE query LIKE '%tenant_feature_flags%'
  OR query LIKE '%feature_flag_audit_logs%'
ORDER BY total_time DESC
LIMIT 10;
```

#### **RBAC Permission Check Performance**
```sql
-- Monitor RBAC permission check performance
SELECT 
  query,
  calls,
  total_time,
  mean_time
FROM pg_stat_statements
WHERE query LIKE '%has_permission%'
  OR query LIKE '%get_user_permissions%'
ORDER BY total_time DESC
LIMIT 10;
```

## Application Monitoring Setup

### 1. **Error Tracking (Sentry)**

#### **Configuration**
```javascript
// sentry.config.js
import { defineConfig } from '@sentry/sveltekit';

export default defineConfig({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  
  // Feature flag specific configuration
  integrations: [
    // Track feature flag errors specifically
    {
      name: 'feature-flags',
      setup(client) {
        client.addIntegration({
          name: 'FeatureFlags',
          setupOnce(addGlobalEventProcessor) {
            addGlobalEventProcessor((event) => {
              // Tag feature flag related errors
              if (event.message?.includes('feature-flags')) {
                event.tags = {
                  ...event.tags,
                  component: 'feature-flags',
                  rbac: 'enabled'
                };
              }
              return event;
            });
          }
        });
      }
    }
  ],
  
  // Performance monitoring
  tracesSampleRate: 0.1,
  
  // Error sampling
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0
});
```

#### **Custom Error Tracking**
```typescript
// src/lib/monitoring/feature-flag-monitoring.ts
import * as Sentry from '@sentry/sveltekit';

export class FeatureFlagMonitoring {
  static trackFeatureFlagAccess(moduleName: string, isEnabled: boolean, userId: string) {
    Sentry.addBreadcrumb({
      category: 'feature-flags',
      message: `Feature flag accessed: ${moduleName}`,
      data: {
        moduleName,
        isEnabled,
        userId,
        timestamp: new Date().toISOString()
      },
      level: 'info'
    });
  }

  static trackRBACPermissionCheck(permission: string, granted: boolean, userId: string) {
    Sentry.addBreadcrumb({
      category: 'rbac',
      message: `RBAC permission checked: ${permission}`,
      data: {
        permission,
        granted,
        userId,
        timestamp: new Date().toISOString()
      },
      level: granted ? 'info' : 'warning'
    });
  }

  static trackFeatureFlagChange(action: string, moduleName: string, userId: string, metadata?: any) {
    Sentry.captureMessage(`Feature flag ${action}: ${moduleName}`, {
      level: 'info',
      tags: {
        component: 'feature-flags',
        action,
        moduleName
      },
      extra: {
        userId,
        metadata,
        timestamp: new Date().toISOString()
      }
    });
  }

  static trackError(error: Error, context: string, metadata?: any) {
    Sentry.captureException(error, {
      tags: {
        component: 'feature-flags',
        context
      },
      extra: {
        ...metadata,
        timestamp: new Date().toISOString()
      }
    });
  }
}
```

### 2. **Performance Monitoring**

#### **Feature Flag Response Time Tracking**
```typescript
// src/lib/monitoring/performance-monitoring.ts
export class PerformanceMonitoring {
  static trackFeatureFlagResponseTime(moduleName: string, responseTime: number) {
    // Send to your preferred metrics service
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'feature_flag_response_time', {
        module_name: moduleName,
        response_time: responseTime,
        value: responseTime
      });
    }
  }

  static trackRBACPermissionResponseTime(permission: string, responseTime: number) {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'rbac_permission_response_time', {
        permission,
        response_time: responseTime,
        value: responseTime
      });
    }
  }

  static trackCacheHitRate(cacheHits: number, totalRequests: number) {
    const hitRate = (cacheHits / totalRequests) * 100;
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'feature_flag_cache_hit_rate', {
        cache_hits: cacheHits,
        total_requests: totalRequests,
        hit_rate: hitRate,
        value: hitRate
      });
    }
  }
}
```

## Alerting Configuration

### 1. **Critical Alerts**

#### **Edge Function Failures**
```yaml
# Alert: Edge Function Error Rate > 5%
alert: FeatureFlagEdgeFunctionHighErrorRate
expr: rate(supabase_functions_errors_total{function=~"feature-flags.*"}[5m]) > 0.05
for: 2m
labels:
  severity: critical
  component: feature-flags
annotations:
  summary: "Feature flag Edge Function error rate is high"
  description: "{{ $labels.function }} has error rate of {{ $value }}"
```

#### **RBAC Permission Failures**
```yaml
# Alert: RBAC Permission Check Failures
alert: RBACPermissionCheckFailures
expr: rate(rbac_permission_check_failures_total[5m]) > 0.1
for: 1m
labels:
  severity: warning
  component: rbac
annotations:
  summary: "High rate of RBAC permission check failures"
  description: "RBAC permission checks failing at rate {{ $value }}"
```

#### **Database Performance Issues**
```yaml
# Alert: Slow Feature Flag Queries
alert: SlowFeatureFlagQueries
expr: histogram_quantile(0.95, rate(feature_flag_query_duration_seconds_bucket[5m])) > 1
for: 2m
labels:
  severity: warning
  component: database
annotations:
  summary: "Feature flag queries are slow"
  description: "95th percentile query duration is {{ $value }}s"
```

### 2. **Warning Alerts**

#### **Cache Miss Rate**
```yaml
# Alert: High Cache Miss Rate
alert: FeatureFlagCacheMissRate
expr: rate(feature_flag_cache_misses_total[5m]) / rate(feature_flag_requests_total[5m]) > 0.2
for: 5m
labels:
  severity: warning
  component: caching
annotations:
  summary: "Feature flag cache miss rate is high"
  description: "Cache miss rate is {{ $value | humanizePercentage }}"
```

#### **Audit Log Failures**
```yaml
# Alert: Audit Logging Failures
alert: FeatureFlagAuditLogFailures
expr: rate(feature_flag_audit_log_failures_total[5m]) > 0
for: 1m
labels:
  severity: warning
  component: audit-logging
annotations:
  summary: "Feature flag audit logging is failing"
  description: "Audit log failures at rate {{ $value }}"
```

## Dashboard Configuration

### 1. **Feature Flag Overview Dashboard**

#### **Key Metrics**
- Total feature flag requests per minute
- Cache hit rate percentage
- Average response time
- Error rate percentage
- Most accessed feature flags
- RBAC permission check success rate

#### **Grafana Dashboard JSON**
```json
{
  "dashboard": {
    "title": "Feature Flags with RBAC - Overview",
    "panels": [
      {
        "title": "Feature Flag Requests",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(feature_flag_requests_total[5m])",
            "legendFormat": "{{module_name}}"
          }
        ]
      },
      {
        "title": "Cache Hit Rate",
        "type": "stat",
        "targets": [
          {
            "expr": "rate(feature_flag_cache_hits_total[5m]) / rate(feature_flag_requests_total[5m]) * 100"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "unit": "percent",
            "thresholds": {
              "steps": [
                {"color": "red", "value": null},
                {"color": "yellow", "value": 80},
                {"color": "green", "value": 95}
              ]
            }
          }
        }
      },
      {
        "title": "RBAC Permission Checks",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(rbac_permission_checks_total[5m])",
            "legendFormat": "{{permission}}"
          }
        ]
      }
    ]
  }
}
```

### 2. **Security Dashboard**

#### **Key Metrics**
- Failed authentication attempts
- RBAC permission violations
- Unauthorized feature flag access attempts
- Audit log entries per hour
- Most active users
- Suspicious activity patterns

## Log Aggregation

### 1. **Structured Logging**
```typescript
// src/lib/logging/structured-logging.ts
export interface FeatureFlagLogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  component: 'feature-flags' | 'rbac' | 'audit';
  action: string;
  userId?: string;
  moduleName?: string;
  permission?: string;
  metadata?: Record<string, any>;
  error?: string;
}

export class StructuredLogger {
  static logFeatureFlagAccess(entry: Omit<FeatureFlagLogEntry, 'timestamp' | 'component'>) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      component: 'feature-flags',
      ...entry
    }));
  }

  static logRBACCheck(entry: Omit<FeatureFlagLogEntry, 'timestamp' | 'component'>) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      component: 'rbac',
      ...entry
    }));
  }

  static logAuditEvent(entry: Omit<FeatureFlagLogEntry, 'timestamp' | 'component'>) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      component: 'audit',
      ...entry
    }));
  }
}
```

### 2. **Log Shipping Configuration**
```yaml
# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  if [fields][component] == "feature-flags" {
    grok {
      match => { "message" => "%{TIMESTAMP_ISO8601:timestamp} %{LOGLEVEL:level} %{GREEDYDATA:message}" }
    }
    date {
      match => [ "timestamp", "ISO8601" ]
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "feature-flags-%{+YYYY.MM.dd}"
  }
}
```

## Health Checks

### 1. **Feature Flag Health Check Endpoint**
```typescript
// src/routes/api/health/feature-flags/+server.ts
import { json } from '@sveltejs/kit';
import { FeatureFlagService } from '$lib/api/feature-flags/FeatureFlagService.js';

export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: 'unknown',
      edgeFunctions: 'unknown',
      rbac: 'unknown'
    }
  };

  try {
    // Check database connectivity
    const featureFlagService = new FeatureFlagService(false);
    await featureFlagService.getTenantFeatureState('default-tenant');
    health.checks.database = 'healthy';
  } catch (error) {
    health.checks.database = 'unhealthy';
    health.status = 'degraded';
  }

  try {
    // Check Edge Function connectivity
    const response = await fetch('/api/feature-flags/default-tenant');
    if (response.ok) {
      health.checks.edgeFunctions = 'healthy';
    } else {
      health.checks.edgeFunctions = 'unhealthy';
      health.status = 'degraded';
    }
  } catch (error) {
    health.checks.edgeFunctions = 'unhealthy';
    health.status = 'degraded';
  }

  try {
    // Check RBAC functionality
    const rbacResponse = await fetch('/api/rbac/users/test/permissions');
    if (rbacResponse.status === 401 || rbacResponse.status === 403) {
      health.checks.rbac = 'healthy'; // Expected unauthorized response
    } else {
      health.checks.rbac = 'unhealthy';
      health.status = 'degraded';
    }
  } catch (error) {
    health.checks.rbac = 'unhealthy';
    health.status = 'degraded';
  }

  return json(health, {
    status: health.status === 'healthy' ? 200 : 503
  });
}
```

## Implementation Checklist

### ✅ **Monitoring Setup**
- [ ] Configure Supabase dashboard monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Configure performance monitoring
- [ ] Set up log aggregation
- [ ] Create monitoring dashboards

### ✅ **Alerting Setup**
- [ ] Configure critical alerts
- [ ] Set up warning alerts
- [ ] Test alert notifications
- [ ] Configure escalation procedures
- [ ] Document alert response procedures

### ✅ **Health Checks**
- [ ] Implement health check endpoints
- [ ] Set up automated health checks
- [ ] Configure health check alerts
- [ ] Test health check functionality

### ✅ **Documentation**
- [ ] Document monitoring procedures
- [ ] Create runbooks for common issues
- [ ] Train support team on monitoring
- [ ] Update incident response procedures

## Next Steps

1. **Implement Monitoring**: Set up all monitoring components
2. **Configure Alerts**: Deploy alerting rules
3. **Test Monitoring**: Verify all monitoring is working
4. **Train Team**: Educate team on monitoring tools
5. **Document Procedures**: Create runbooks and procedures
