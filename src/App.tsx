import { useMemo, useState } from "react";
import { Activity, AlertTriangle, Bell, CheckCircle2, Clock3, Database, HardDrive, Play, ShieldCheck, XCircle } from "lucide-react";
import { createRetryPlan, markRecovered, type RetryPlan } from "./retryEngine";

const initialNow = new Date();
const demoFailures = [
  { occurredAt: new Date(initialNow.getTime() - 18 * 60_000), error: "Remote storage endpoint timed out" },
  { occurredAt: new Date(initialNow.getTime() - 13 * 60_000), error: "Retry failed: provider returned 503" },
  { occurredAt: new Date(initialNow.getTime() - 8 * 60_000), error: "Retry failed: checksum verification unavailable" }
];

function time(value: string | null) {
  return value ? new Date(value).toLocaleString() : "—";
}

export default function App() {
  const [plan, setPlan] = useState<RetryPlan>(() => createRetryPlan(demoFailures, initialNow));
  const [jobName, setJobName] = useState("Production Database — Daily Backup");
  const [events, setEvents] = useState<string[]>([
    "Backup job entered retry monitoring",
    "Three failed attempts detected",
    "Critical incident created and Owner notified"
  ]);

  const failed = plan.attempts.length;
  const status = plan.state === "incident_created" ? "Critical incident" : plan.state === "recovered" ? "Recovered" : "Retry scheduled";
  const statusClass = plan.state === "incident_created" ? "danger" : plan.state === "recovered" ? "good" : "warning";

  const metrics = useMemo(() => [
    { label: "Backup jobs monitored", value: "24", icon: HardDrive, note: "Across 6 environments" },
    { label: "Healthy recovery points", value: "142", icon: Database, note: "Protected · read-only" },
    { label: "Open critical incidents", value: plan.incident ? "1" : "0", icon: AlertTriangle, note: "Requires Owner attention" },
    { label: "Retry attempts", value: String(failed), icon: Activity, note: "Maximum 3 attempts" }
  ], [failed, plan.incident]);

  function simulateFailure() {
    const next = createRetryPlan(demoFailures, new Date());
    setPlan(next);
    setEvents(prev => ["Simulated failure scenario executed", ...prev].slice(0, 8));
  }

  function simulateRecovery() {
    setPlan(current => markRecovered(current));
    setEvents(prev => ["Recovery marked successful in simulation", ...prev].slice(0, 8));
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><ShieldCheck size={21}/></div><div><b>Sentinel</b><span>BACKUP RECOVERY</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        <a className="active"><Activity size={17}/> Overview</a>
        <a><HardDrive size={17}/> Backup jobs <span className="nav-count">24</span></a>
        <a><AlertTriangle size={17}/> Incidents {plan.incident && <i/>}</a>
        <a><Bell size={17}/> Notifications</a>
        <a><ShieldCheck size={17}/> Policies</a>
      </nav>
      <div className="sidebar-bottom"><div className="online-dot"/> All systems operational <small>Demo environment</small></div>
    </aside>

    <section className="main">
      <header className="topbar"><div><span className="crumb">Workspace /</span> Overview</div><div className="top-actions"><span className="env">SIMULATION MODE</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="avatar">OW</div><div className="user"><b>Workspace Owner</b><small>Owner</small></div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">RESILIENCE CONTROL PLANE</div><h1>Recovery overview</h1><p>Monitor backup health, automated retries, and recovery incidents.</p></div><button className="primary" onClick={simulateFailure}><Play size={16}/> Run failure simulation</button></div>

        <div className="notice"><ShieldCheck size={18}/><div><b>Protected simulation environment</b><span>No real backup data or infrastructure is accessed. Healthy recovery points are never modified by this demo.</span></div></div>

        <div className="metrics">{metrics.map(({label,value,icon:Icon,note}) => <article className="metric" key={label}><div className="metric-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{note}</small></article>)}</div>

        <div className="section-title"><div><h2>Retry & alerting workflow</h2><p>Automated failure handling policy</p></div><span className={`status-pill ${statusClass}`}>{plan.state === "incident_created" ? <AlertTriangle size={14}/> : plan.state === "recovered" ? <CheckCircle2 size={14}/> : <Clock3 size={14}/>} {status}</span></div>

        <article className="panel job-panel">
          <div className="job-header"><div className="job-icon"><Database size={20}/></div><div className="job-title"><b>{jobName}</b><small>JOB-BK-0248 · Production · Daily schedule</small></div><span className="status-pill danger"><XCircle size={14}/> Failed</span></div>
          <div className="job-stats"><div><small>Failed attempts</small><b>{failed} / 3</b></div><div><small>Next retry</small><b>{time(plan.nextAttemptAt)}</b></div><div><small>Last event</small><b>{plan.attempts.length ? time(plan.attempts[plan.attempts.length-1].occurredAt) : "No attempts yet"}</b></div></div>
          <div className="attempt-track">{[1,2,3].map(n => <div className={`attempt ${n <= failed ? "failed" : ""}`} key={n}><span>{n <= failed ? <XCircle size={15}/> : n}</span><div><b>Attempt {n}</b><small>{n === 1 ? "Immediate" : n === 2 ? "After 5 minutes" : "After 15 minutes"}</small></div></div>)}</div>
          {plan.incident && <div className="incident"><AlertTriangle size={18}/><div><b>Critical Security Incident created</b><span>Owner notification routed through Email, In-App, and Push. Critical alerts cannot be disabled.</span></div></div>}
          <div className="panel-actions"><button className="secondary" onClick={simulateFailure}>Simulate 3 failures</button><button className="primary" onClick={simulateRecovery}><CheckCircle2 size={16}/> Mark recovered (demo)</button></div>
        </article>

        <div className="lower-grid">
          <article className="panel"><div className="panel-heading"><div><h3>Attempt history</h3><p>Auditable event timeline</p></div><span className="tiny-tag">LIVE DEMO</span></div>{plan.attempts.length ? plan.attempts.map(a => <div className="history-row" key={a.number}><span className="history-icon"><XCircle size={16}/></span><div><b>Attempt {a.number} failed</b><small>{a.error}</small></div><time>{time(a.occurredAt)}</time></div>) : <div className="empty">No failed attempts recorded.</div>}</article>
          <article className="panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>System event stream</p></div></div>{events.map((event,i) => <div className="event-row" key={i}><span className="event-dot"/><span>{event}</span></div>)}</article>
        </div>
        <footer>Sentinel Backup Recovery <span>Prototype v0.1.0 · Simulation only</span></footer>
      </div>
    </section>
  </main>;
}
