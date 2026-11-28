# Backup Recovery

A first runnable prototype for an enterprise backup recovery control plane.

## Current scope

This repository starts the Backup Recovery application in **simulation mode**. It demonstrates failure retry scheduling, attempt history, incident escalation, and role-aware alert routing. It does not connect to backup providers or execute destructive recovery actions.

## Requirements

- Node.js 20+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Validate

```bash
npm test
npm run build
```

## Initial workflow

- Retry schedule: immediately, then after 5 minutes, then after 15 minutes.
- After three failed attempts, create a Critical Security Incident and notify the Owner.
- Preserve healthy backups; a failed job must not delete or overwrite known-good recovery points.
- Record every attempt, timestamps, result, error, and next scheduled attempt.
- Route critical alerts through Email, In-App, and Push channels according to role.
- Critical alerts cannot be disabled by ordinary user preferences.

## Safety boundary

All actions in this prototype are simulated in the browser. Production integrations require a separate threat model, provider-specific adapters, secure secret storage, authorization review, audit retention policy, and explicit approval before any write or recovery action.
