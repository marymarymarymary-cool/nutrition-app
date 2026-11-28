# Initial Architecture Notes

## Prototype boundary

The first increment is a client-side simulation of Backup Failure Retry & Alerting. It is not connected to cloud storage, backup software, identity providers, email, push gateways, or production infrastructure.

## First increment

- React + TypeScript + Vite frontend.
- Pure retry-policy module in `src/retryEngine.ts`.
- Unit tests for immediate / 5-minute / 15-minute retry schedule and critical incident after three failures.
- Dashboard for attempt history, incident state, notification routing, and protected recovery points.

## Production architecture — proposed, not approved

A production implementation will likely require:
- API/backend service for durable job and incident state.
- Queue/scheduler for retry execution with idempotency and deduplication.
- Provider adapters for backup platforms.
- Relational database for jobs, attempts, policies, incidents, approvals, and audit events.
- Secret manager and short-lived credentials for provider access.
- Notification service adapters for email, in-app, and push.
- RBAC/ABAC authorization and immutable/tamper-evident audit evidence.
- Observability and alerting.

## Safety invariants

1. Never delete or overwrite a known-good recovery point as a side effect of a failed backup attempt.
2. Retry operations must be idempotent or guarded against duplicate execution.
3. Three failures create a critical incident and Owner notification.
4. Critical notifications cannot be disabled by normal user preferences.
5. Human approval is required before consequential recovery/failback actions.
6. Simulations must be clearly distinguished from real provider operations.
