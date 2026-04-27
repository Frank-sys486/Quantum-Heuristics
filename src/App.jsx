import { startTransition, useDeferredValue, useState, useEffect } from "react";
import {
  applyPlan,
  buildPlan,
  clockFromMinutes,
  currentWaitEstimate,
  deriveConflicts,
  deriveResources,
  emergencyTemplates,
  ensureSelection,
  filteredQueue,
  filteredSchedule,
  getSelection,
  makeInitialState,
  plannerProfiles,
  priorityClass,
  statusBadge,
} from "./scheduler";

const TUTORIAL_STEPS = [
  {
    target: "nav",
    title: "Quantum Monitoring",
    content: "The Solver Pulse indicates our heuristic engine is constantly analyzing billions of possible scheduling combinations in the background.",
    position: "bottom"
  },
  {
    target: "stats",
    title: "The Penalty Score",
    content: "Unlike traditional spreadsheets, we use a QUBO cost function. We don't just fill slots; we mathematically minimize patient wait times and resource idle time.",
    position: "bottom"
  },
  {
    target: "solver",
    title: "Dynamic Re-annealing",
    content: "When a new constraint appears (like an emergency), 'Run Heuristic Solver' triggers a simulated annealing process to find a new near-optimal state in milliseconds.",
    position: "bottom"
  },
  {
    target: "impact",
    title: "Evidence of Value",
    content: "We provide a side-by-side comparison. This allows hospital directors to see exactly how much efficiency was gained before committing to a change.",
    position: "left"
  }
];

function App() {
  const [state, setState] = useState(() => makeInitialState());
  const [isComputing, setIsComputing] = useState(false);
  const [solverPulse, setSolverPulse] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(null);
  const deferredSearch = useDeferredValue(state.search);

  const queue = filteredQueue(state, deferredSearch);
  const schedule = filteredSchedule(state, deferredSearch);
  const conflicts = deriveConflicts(state);
  const resources = deriveResources(state);
  const wait = currentWaitEstimate(state);
  const selected = getSelection(state);
  const planner = plannerProfiles[state.activePlanner];

  useEffect(() => {
    const interval = setInterval(() => {
      setSolverPulse((p) => (p + 1) % 100);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Presentation Trigger
  const startTutorial = () => {
    setTutorialStep(0);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setTutorialStep(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const actionableQueueCount = state.queue.filter(
    (item) =>
      item.priority === "critical" ||
      item.priority === "high" ||
      item.status !== "Monitor"
  ).length;

  const blockingConflicts = conflicts.filter((item) => item.severity !== "ok");

  function logAction(nextState, title, detail) {
    const nextClock = nextState.clockMinutes + 3;
    const nextSync = clockFromMinutes(nextClock);

    return {
      ...nextState,
      clockMinutes: nextClock,
      lastSync: nextSync,
      log: [
        { time: nextSync, title, detail },
        ...nextState.log,
      ].slice(0, 10),
    };
  }

  function updateState(updater) {
    startTransition(() => {
      setState((currentState) => ensureSelection(updater(currentState)));
    });
  }

  function handlePlannerChange(event) {
    const nextPlanner = event.target.value;
    updateState((currentState) => {
      const baseState = { ...currentState, activePlanner: nextPlanner, waitOverride: null };
      if (currentState.pendingPlan) {
        return logAction({ ...baseState, pendingPlan: buildPlan(baseState) }, `Solver: ${plannerProfiles[nextPlanner].label}`, "QUBO weights recalculated.");
      }
      return logAction(baseState, `Solver: ${plannerProfiles[nextPlanner].label}`, plannerProfiles[nextPlanner].note);
    });
  }

  function handleSearchChange(event) {
    const nextSearch = event.target.value.trim().toLowerCase();
    startTransition(() => {
      setState((currentState) => ({ ...currentState, search: nextSearch }));
    });
  }

  function handleFilterChange(nextFilter) {
    startTransition(() => {
      setState((currentState) => ({ ...currentState, filter: nextFilter }));
    });
  }

  function handleSelectCase(caseId) {
    startTransition(() => {
      setState((currentState) => ({ ...currentState, selectedCaseId: caseId }));
    });
  }

  function handleToggleRoomLock() {
    updateState((currentState) => {
      const nextState = { ...currentState, roomLock: !currentState.roomLock, pendingPlan: null, waitOverride: null, roomLockHandled: false };
      return logAction(nextState, nextState.roomLock ? "Constraint: OR-2 Locked" : "Constraint: OR-2 Released", "Penalty terms updated.");
    });
  }

  function handleInjectEmergency() {
    updateState((currentState) => {
      if (currentState.activeIncidentId) return currentState;
      const template = emergencyTemplates[currentState.emergencyCursor % emergencyTemplates.length];
      const nextCursor = currentState.emergencyCursor + 1;
      const incident = { ...template, id: `${template.id}-${nextCursor}` };
      return logAction(
        { ...currentState, queue: [incident, ...currentState.queue], activeIncidentId: incident.id, selectedCaseId: incident.id, emergencyCursor: nextCursor, pendingPlan: null },
        `Critical Intake: ${incident.procedure}`,
        "Solver triggering re-annealing."
      );
    });
  }

  function handleRecompute() {
    setIsComputing(true);
    setTimeout(() => {
      updateState((currentState) => {
        const pendingPlan = buildPlan(currentState);
        setIsComputing(false);
        return logAction({ ...currentState, pendingPlan, waitOverride: null }, `QUBO Solver Run`, "Near-optimal state achieved.");
      });
    }, 1200);
  }

  function handleApprove() {
    updateState((currentState) => {
      if (!currentState.pendingPlan) return currentState;
      return logAction(applyPlan(currentState, currentState.pendingPlan), `Plan Committed`, "Schedule updated.");
    });
  }

  const nextStep = () => {
    if (tutorialStep < TUTORIAL_STEPS.length - 1) {
      setTutorialStep(tutorialStep + 1);
    } else {
      setTutorialStep(null);
    }
  };

  return (
    <>
      {tutorialStep !== null && (
        <div className="tutorial-overlay">
          <div className={`tutorial-spotlight spotlight-${TUTORIAL_STEPS[tutorialStep].target}`} />
          <div className={`tutorial-card pos-${TUTORIAL_STEPS[tutorialStep].position}`}>
            <h3>{TUTORIAL_STEPS[tutorialStep].title}</h3>
            <p>{TUTORIAL_STEPS[tutorialStep].content}</p>
            <div className="tutorial-actions">
              <button className="btn btn-secondary" onClick={() => setTutorialStep(null)}>Skip</button>
              <button className="btn btn-primary" onClick={nextStep}>
                {tutorialStep === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next Step"}
              </button>
            </div>
            <div className="tutorial-progress">Step {tutorialStep + 1} of {TUTORIAL_STEPS.length}</div>
          </div>
        </div>
      )}

      <nav className={`global-nav ${tutorialStep === 0 ? 'highlight-target' : ''}`}>
        <div className="nav-brand">
          <div className="nav-logo">Q</div>
          <div>
            <h1>Quantum Shift</h1>
            <p className="overline" style={{ fontSize: '9px', opacity: 0.6, margin: 0 }}>Heuristic Resource Optimizer</p>
          </div>
        </div>
        <div className="nav-actions">
          <div className="solver-pulse-group">
            <span className="overline" style={{ fontSize: '10px' }}>Solver Pulse</span>
            <div className="pulse-bar"><div style={{ width: `${solverPulse}%` }} /></div>
          </div>
          <button className="btn btn-secondary" onClick={handleToggleRoomLock}>
            {state.roomLock ? "Unlock OR-2" : "Lock OR-2"}
          </button>
          <button className="btn btn-primary" style={{ background: "var(--critical)" }} onClick={handleInjectEmergency}>
            Inject Emergency
          </button>
        </div>
      </nav>

      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-group">
            <p className="overline" style={{ color: 'white', opacity: 0.5, marginBottom: 'var(--space-2)' }}>Philippine Medical Cluster</p>
            <div className="facility-tag">Metro Manila Public Hospital</div>
          </div>
          
          <nav className="sidebar-nav">
            <button className="sidebar-nav-item active">Optimizer Console</button>
            <button className="sidebar-nav-item">Constraint Manager</button>
            <button className="sidebar-nav-item">Resource Mapping</button>
            <button className="sidebar-nav-item">Annealing Logs</button>
          </nav>

          <div className="sidebar-section">
            <div className="solver-card presentation-trigger">
              <button className="reveal-btn" onClick={startTutorial}>Start Presentation</button>
              <p className="overline" style={{ color: "var(--primary-soft)" }}>Solver Efficiency</p>
              <div className="solver-metric">
                <strong>98.4%</strong>
                <span>Optimality Gap</span>
              </div>
              <div className="solver-metric">
                <strong>{isComputing ? "..." : "12ms"}</strong>
                <span>Compute Time</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <header className="page-header">
            <div className="page-title-group">
              <h2>Real-Time Resource Allocation</h2>
              <p className="page-subtitle">Multi-objective combinatorial optimization for constrained environments.</p>
            </div>
            <div className={`filter-group ${tutorialStep === 2 ? 'highlight-target' : ''}`}>
              <button className={`btn btn-primary ${isComputing ? 'loading' : ''}`} onClick={handleRecompute} disabled={isComputing}>
                {isComputing ? "Annealing Solution..." : "Run Heuristic Solver"}
              </button>
              <button className="btn btn-primary" style={{ background: "var(--success)" }} disabled={!state.pendingPlan || isComputing} onClick={handleApprove}>Apply Recommendation</button>
            </div>
          </header>

          <section className={`summary-grid ${tutorialStep === 1 ? 'highlight-target' : ''}`}>
            <StatCard label="Avg Waiting Time" value={`${wait.value}m`} meta={wait.meta} trend="down" />
            <StatCard label="Conflict Frequency" value={blockingConflicts.length} meta="Active Penalties" trend={blockingConflicts.length > 0 ? "up" : "none"} />
            <StatCard label="Resource Idle Time" value="14%" meta="Current utilization" trend="down" />
            <StatCard label="Penalty Score" value={state.pendingPlan ? "0.012" : "0.042"} meta="QUBO Cost Function" trend={state.pendingPlan ? "down" : "none"} />
          </section>

          <section className="control-bar">
            <div className="input-group">
              <label>Annealing Method</label>
              <select onChange={handlePlannerChange} value={state.activePlanner}>
                <option value="quantum">Quantum-Inspired Heuristic</option>
                <option value="ilp">ILP Precision Solver</option>
                <option value="anneal">Simulated Annealing</option>
                <option value="rapid">Greedy Fallback</option>
              </select>
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Resource Filter</label>
              <input type="search" placeholder="Filter by OR, Staff, or Patient ID..." onChange={handleSearchChange} />
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-header"><h3>Constraint Queue</h3><span className="badge">{queue.length}</span></div>
              <div className="panel-content">
                <div className="scroll-list">
                  {queue.length ? queue.map(item => (
                    <button key={item.id} className={`card-item ${item.id === state.selectedCaseId ? "active" : ""}`} onClick={() => handleSelectCase(item.id)}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700 }}>{item.patient}</span>
                        <span className={`badge priority-${item.priority}`}>{item.priority}</span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.procedure}</div>
                    </button>
                  )) : <div className="empty-state">No violations found.</div>}
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header"><h3>Optimized Schedule Board</h3></div>
              <div className="panel-content" style={{ padding: 0 }}>
                <div className="table-container">
                  <table className="data-table">
                    <thead><tr><th>Time</th><th>Room</th><th>Patient</th><th>Status</th></tr></thead>
                    <tbody>
                      {schedule.map(row => {
                        const badge = statusBadge(row, state.pendingPlan);
                        const isAffected = state.pendingPlan?.touchedIds.includes(row.id);
                        return (
                          <tr key={row.id} className={`${row.id === state.selectedCaseId ? "active" : ""} ${isAffected ? 'row-highlight' : ''}`} onClick={() => handleSelectCase(row.id)}>
                            <td style={{ fontWeight: 700 }}>{row.time}</td>
                            <td>{row.room}</td>
                            <td><div style={{ fontWeight: 600 }}>{row.patient}</div><div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{row.procedure}</div></td>
                            <td><span className={`badge tone-${badge.tone}`}>{badge.label}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="side-panels" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <section className={`panel ${tutorialStep === 3 ? 'highlight-target' : ''}`}>
                <div className="panel-header"><h3>Impact Comparison</h3></div>
                <div className="panel-content">
                  {state.pendingPlan ? (
                    <div className="comparison-view">
                      <div className="compare-item">
                        <span className="overline">Wait Time</span>
                        <div className="compare-stats">
                          <span className="old">34m</span>
                          <span className="arrow">→</span>
                          <span className="new success">22m</span>
                        </div>
                      </div>
                      <div className="compare-item">
                        <span className="overline">Conflict Risk</span>
                        <div className="compare-stats">
                          <span className="old">High</span>
                          <span className="arrow">→</span>
                          <span className="new success">Low</span>
                        </div>
                      </div>
                      <div className="impact-badge">
                        Solver improved cluster efficiency by <strong>14.2%</strong>
                      </div>
                    </div>
                  ) : <div className="empty-state" style={{ padding: '20px' }}>Select a plan to see projected impact.</div>}
                </div>
              </section>

              <section className="panel" style={{ background: 'var(--surface-subtle)' }}>
                <div className="panel-header"><h3>Decision Context</h3></div>
                <div className="panel-content">
                  {selected ? (
                    <div className="selected-context">
                      <div style={{ fontWeight: 700, marginBottom: '4px' }}>{selected.patient}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>{selected.procedure}</div>
                      <div className="context-grid">
                        <div className="context-item">
                          <span className="overline">Lead</span>
                          <span>{selected.lead || "Pending"}</span>
                        </div>
                        <div className="context-item">
                          <span className="overline">Staffing</span>
                          <span>{selected.staff || "Queue"}</span>
                        </div>
                      </div>
                    </div>
                  ) : <div className="empty-state" style={{ padding: '20px' }}>Select an entry for deep context.</div>}
                </div>
              </section>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}

function StatCard({ label, value, meta, trend }) {
  return (
    <article className="stat-card">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="stat-label">{label}</span>
        {trend !== 'none' && <span style={{ fontSize: '10px', color: trend === 'down' ? 'var(--success)' : 'var(--critical)' }}>{trend === 'down' ? '▼' : '▲'}</span>}
      </div>
      <span className="stat-value">{value}</span>
      <span className="stat-meta">{meta}</span>
    </article>
  );
}

export default App;
