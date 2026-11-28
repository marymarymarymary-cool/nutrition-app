export type AttemptStatus = "failed" | "succeeded";
export type RetryState = "retry_scheduled" | "incident_created" | "recovered";

export interface RetryAttempt {
  number: number;
  status: AttemptStatus;
  occurredAt: string;
  error: string;
}

export interface RetryPlan {
  state: RetryState;
  attempts: RetryAttempt[];
  nextAttemptAt: string | null;
  incident: null | {
    severity: "critical";
    title: string;
    notifyRoles: string[];
    channels: string[];
  };
}

const RETRY_DELAYS_MINUTES = [0, 5, 15] as const;

export function createRetryPlan(
  failures: Array<{ occurredAt: Date; error: string }>,
  now = new Date()
): RetryPlan {
  const attempts: RetryAttempt[] = failures.slice(0, 3).map((failure, index) => ({
    number: index + 1,
    status: "failed",
    occurredAt: failure.occurredAt.toISOString(),
    error: failure.error
  }));

  if (attempts.length >= 3) {
    return {
      state: "incident_created",
      attempts,
      nextAttemptAt: null,
      incident: {
        severity: "critical",
        title: "Critical Security Incident: backup recovery failed after three attempts",
        notifyRoles: ["Owner"],
        channels: ["Email", "In-App", "Push"]
      }
    };
  }

  const delay = RETRY_DELAYS_MINUTES[attempts.length];
  const next = new Date(now.getTime() + delay * 60_000);

  return {
    state: "retry_scheduled",
    attempts,
    nextAttemptAt: next.toISOString(),
    incident: null
  };
}

export function markRecovered(plan: RetryPlan): RetryPlan {
  return { ...plan, state: "recovered", nextAttemptAt: null };
}

export const retryPolicy = {
  maxAttempts: 3,
  delaysMinutes: RETRY_DELAYS_MINUTES,
  preserveHealthyBackups: true,
  criticalAlertsMandatory: true
} as const;
