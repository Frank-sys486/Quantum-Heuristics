import { startTransition, useDeferredValue, useState } from "react";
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

function App() {
  const [state, setState] = useState(() => makeInitialState());
  const deferredSearch = useDeferredValue(state.search);

  const queue = filteredQueue(state, deferredSearch);
  const schedule = filteredSchedule(state, deferredSearch);
  const conflicts = deriveConflicts(state);
  const resources = deriveResources(state);
  const wait = currentWaitEstimate(state);
  const selected = getSelection(state);
  const planner = plannerProfiles[state.activePlanner];

  const actionableQueueCount = state.queue.filter(
    (item) =>
      item.priority === "critical" ||
      item.priority === "high" ||
      item.status !== "Monitor"
  ).length;

  const blockingConflicts = conflicts.filter((item) => item.severity !== "ok");
  const topBlocking = conflicts.find(
    (item) => item.severity === "critical" || item.severity === "high"
  );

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
      const baseState = {
        ...currentState,
        activePlanner: nextPlanner,
        waitOverride: null,
      };

      if (currentState.pendingPlan) {
        const refreshedState = {
          ...baseState,
          pendingPlan: buildPlan(baseState),
        };

        return logAction(
          refreshedState,
          `Planner switched to ${plannerProfiles[nextPlanner].label}`,
          "Pending recommendation was regenerated with the new planner profile."
        );
      }

      return logAction(
        baseState,
        `Planner switched to ${plannerProfiles[nextPlanner].label}`,
        plannerProfiles[nextPlanner].note
      );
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
      const nextState = {
        ...currentState,
        roomLock: !currentState.roomLock,
        pendingPlan: null,
        waitOverride: null,
        roomLockHandled: false,
      };

      return logAction(
        nextState,
        nextState.roomLock ? "OR-2 manually locked" : "OR-2 unlocked",
        nextState.roomLock
          ? "Future OR-2 cases now require reroute before the next block."
          : "OR-2 is available for future scheduling again."
      );
    });
  }

  function handleInjectEmergency() {
    updateState((currentState) => {
      if (currentState.activeIncidentId) {
        return logAction(
          currentState,
          "Emergency intake deferred",
          "Resolve or approve the current emergency recommendation before adding another critical case."
        );
      }

      const template =
        emergencyTemplates[currentState.emergencyCursor % emergencyTemplates.length];
      const nextCursor = currentState.emergencyCursor + 1;
      const incident = { ...template, id: `${template.id}-${nextCursor}` };

      return logAction(
        {
          ...currentState,
          queue: [incident, ...currentState.queue],
          activeIncidentId: incident.id,
          selectedCaseId: incident.id,
          emergencyCursor: nextCursor,
          pendingPlan: null,
          waitOverride: null,
          roomLockHandled: false,
        },
        `Emergency intake: ${incident.procedure}`,
        `${incident.patient} entered the live queue from ${incident.owner} and requires immediate placement.`
      );
    });
  }

  function handleRecompute() {
    updateState((currentState) => {
      const pendingPlan = buildPlan(currentState);

      return logAction(
        {
          ...currentState,
          pendingPlan,
          waitOverride: null,
        },
        `Recompute run with ${plannerProfiles[currentState.activePlanner].label}`,
        pendingPlan.logDetail
      );
    });
  }

  function handleApprove() {
    updateState((currentState) => {
      if (!currentState.pendingPlan) {
        return logAction(
          currentState,
          "No plan approved",
          "There is no pending recommendation to sign off."
        );
      }

      if (!currentState.pendingPlan.operations.length) {
        return logAction(
          {
            ...currentState,
            pendingPlan: null,
            waitOverride: currentState.pendingPlan.waitOverride,
          },
          "No changes approved",
          "Planner confirmed that the current schedule can stay as-is."
        );
      }

      return logAction(
        applyPlan(currentState, currentState.pendingPlan),
        `Plan approved with ${plannerProfiles[currentState.activePlanner].label}`,
        currentState.pendingPlan.logDetail
      );
    });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">Q</div>
          <div>
            <p className="overline">Operations</p>
            <h1>Q-Shift Ops</h1>
          </div>
        </div>

        <div className="facility-card">
          <p className="overline">Facility</p>
          <strong>Metro Manila Surgical Cluster</strong>
          <span>Public Hospital Command Desk</span>
          <span>Shift A · 07:00 to 19:00</span>
        </div>

        <nav className="nav-list">
          <button className="nav-item active" type="button">
            Operations Control
          </button>
          <button className="nav-item" type="button">
            Case Intake
          </button>
          <button className="nav-item" type="button">
            Resources
          </button>
          <button className="nav-item" type="button">
            Incidents
          </button>
          <button className="nav-item" type="button">
            Audit Trail
          </button>
        </nav>

        <div className="sidebar-status">
          <p className="overline">Planner</p>
          <strong>{planner.label}</strong>
          <span>{planner.note}</span>
        </div>

        <div className="sidebar-status secondary">
          <p className="overline">Desk Status</p>
          <strong>
            {topBlocking
              ? "Action required"
              : state.pendingPlan
                ? "Awaiting approval"
                : "No blocking incident"}
          </strong>
          <span>
            {topBlocking
              ? topBlocking.title
              : state.pendingPlan
                ? "Recommendation is ready for operator sign-off."
                : "The shift is inside normal staffing and equipment thresholds."}
          </span>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div>
            <p className="overline">Live Scheduling Control</p>
            <h2>Operating Rooms and Critical Resource Allocation</h2>
            <p className="topbar-copy">
              Review queued cases, recompute room assignments, approve solver
              recommendations, and keep an audit trail of operational changes.
            </p>
          </div>

          <div className="topbar-actions">
            <span className="status-chip live">Live Shift</span>
            <span className="status-chip">Scheduler Console</span>
            <span className="status-chip">Last sync {state.lastSync}</span>
            <button className="button ghost" onClick={handleToggleRoomLock} type="button">
              {state.roomLock ? "Unlock OR-2" : "Lock OR-2"}
            </button>
            <button className="button warning" onClick={handleInjectEmergency} type="button">
              Inject Emergency
            </button>
            <button className="button primary" onClick={handleRecompute} type="button">
              Recompute Plan
            </button>
            <button
              className="button success"
              disabled={!state.pendingPlan}
              onClick={handleApprove}
              type="button"
            >
              Approve Plan
            </button>
          </div>
        </header>

        <section className="summary-row">
          <SummaryCard
            label="Queued Cases"
            meta={
              actionableQueueCount > 0
                ? `${actionableQueueCount} need intervention`
                : "No queue blockers"
            }
            value={String(state.queue.length)}
          />
          <SummaryCard
            label="Active Conflicts"
            meta={blockingConflicts.length ? conflicts[0].title : "No blockers"}
            value={String(blockingConflicts.length)}
          />
          <SummaryCard
            label="Rooms Available"
            meta={
              state.roomLock
                ? state.roomLockHandled
                  ? "OR-2 locked, cases rerouted"
                  : "OR-2 unavailable pending reroute"
                : "All rooms schedulable"
            }
            value={state.roomLock ? "2 / 3" : "3 / 3"}
          />
          <SummaryCard
            label="Projected Wait"
            meta={wait.meta}
            value={`${wait.value} min`}
          />
        </section>

        <section className="panel control-panel">
          <div className="panel-header tight">
            <div>
              <p className="overline">Control Layer</p>
              <h3>Planner Profile and Filters</h3>
            </div>
          </div>

          <div className="control-grid">
            <label className="field">
              <span>Planner profile</span>
              <select onChange={handlePlannerChange} value={state.activePlanner}>
                <option value="quantum">Quantum Adaptive</option>
                <option value="ilp">ILP Precision</option>
                <option value="anneal">Annealing Hybrid</option>
                <option value="rapid">Rapid Fallback</option>
              </select>
            </label>

            <label className="field search-field">
              <span>Search case, room, or lead</span>
              <input
                autoComplete="off"
                onChange={handleSearchChange}
                placeholder="Search active schedule"
                type="search"
              />
            </label>

            <div className="filter-cluster">
              <span className="field-label">View filter</span>
              <div className="filter-chips">
                {[
                  ["all", "All"],
                  ["high", "High Urgency"],
                  ["staff", "Staffing Risk"],
                  ["equipment", "Equipment Risk"],
                ].map(([value, label]) => (
                  <button
                    className={`filter-chip ${state.filter === value ? "active" : ""}`}
                    key={value}
                    onClick={() => handleFilterChange(value)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="workspace-grid">
          <section className="panel queue-panel">
            <div className="panel-header">
              <div>
                <p className="overline">Case Queue</p>
                <h3>Pending Intake and Holds</h3>
              </div>
              <span className="panel-count">{queue.length} visible</span>
            </div>

            <div className="queue-list">
              {queue.length ? (
                queue.map((item) => (
                  <button
                    className={`queue-item ${item.id === state.selectedCaseId ? "active" : ""}`}
                    key={item.id}
                    onClick={() => handleSelectCase(item.id)}
                    type="button"
                  >
                    <div className="queue-top">
                      <div className="queue-title">
                        <strong>{item.patient}</strong>
                        <span>{item.procedure}</span>
                      </div>
                      <span className={`priority-chip ${priorityClass(item.priority)}`}>
                        {item.priority}
                      </span>
                    </div>
                    <p>{item.detail}</p>
                    <div className="queue-meta">
                      <span>Needed by {item.neededBy}</span>
                      <span>{item.owner}</span>
                      <span>{item.status}</span>
                    </div>
                    <div className="tag-row">
                      <span className="tag-chip">{item.equipment}</span>
                      {item.tags.map((tag) => (
                        <span className="tag-chip" key={`${item.id}-${tag}`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))
              ) : (
                <div className="empty-state">
                  No queued items match the current filter.
                </div>
              )}
            </div>
          </section>

          <section className="panel schedule-panel">
            <div className="panel-header">
              <div>
                <p className="overline">Live Schedule Board</p>
                <h3>Today's Theater and Procedure Timeline</h3>
              </div>
              <span className="panel-count">
                {schedule.length} visible / {state.schedule.length} scheduled
              </span>
            </div>

            <div className="schedule-wrapper">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Room</th>
                    <th>Case</th>
                    <th>Lead</th>
                    <th>Staff</th>
                    <th>Equipment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.length ? (
                    schedule.map((row) => {
                      const badge = statusBadge(row, state.pendingPlan);
                      const affected =
                        state.pendingPlan &&
                        state.pendingPlan.touchedIds.includes(row.id);

                      return (
                        <tr
                          className={`${row.id === state.selectedCaseId ? "active" : ""} ${affected ? "affected" : ""}`}
                          key={row.id}
                          onClick={() => handleSelectCase(row.id)}
                        >
                          <td className="time-cell">{row.time}</td>
                          <td>{row.room}</td>
                          <td>
                            <div className="schedule-case">
                              <strong>{row.patient}</strong>
                              <span>{row.procedure}</span>
                            </div>
                          </td>
                          <td>
                            <div className="schedule-case">
                              <strong>{row.lead}</strong>
                              <span className="subtle-cell">{row.priority} priority</span>
                            </div>
                          </td>
                          <td className="subtle-cell">{row.staff}</td>
                          <td className="subtle-cell">{row.equipment}</td>
                          <td>
                            <span className={`row-badge ${badge.tone}`}>{badge.label}</span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7">
                        <div className="empty-state">
                          No scheduled rows match the current filter.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="side-stack">
            <section className="panel resource-panel">
              <div className="panel-header">
                <div>
                  <p className="overline">Resource Status</p>
                  <h3>Room, Staff, and Equipment Availability</h3>
                </div>
              </div>

              <div className="resource-list">
                {resources.map((resource) => (
                  <article className={`resource-card ${resource.tone}`} key={resource.name}>
                    <div className="resource-top">
                      <div className="resource-title">
                        <strong>{resource.name}</strong>
                        <span>{resource.status}</span>
                      </div>
                      <span className={`row-badge ${resource.tone}`}>{resource.load}%</span>
                    </div>
                    <div className="resource-bar">
                      <div style={{ width: `${resource.load}%` }} />
                    </div>
                    <div className="resource-foot">{resource.detail}</div>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel conflict-panel">
              <div className="panel-header">
                <div>
                  <p className="overline">Conflict Watch</p>
                  <h3>Issues Requiring Review</h3>
                </div>
                <span className="panel-count">
                  {blockingConflicts.length ? `${blockingConflicts.length} items` : "0 blockers"}
                </span>
              </div>

              <div className="conflict-list">
                {conflicts.map((conflict) => (
                  <article className={`conflict-item severity-${conflict.severity}`} key={conflict.title}>
                    <div className="conflict-top">
                      <div className="conflict-title">
                        <strong>{conflict.title}</strong>
                        <span>{conflict.owner}</span>
                      </div>
                      <span className={`severity-chip severity-${conflict.severity}`}>
                        {conflict.severity}
                      </span>
                    </div>
                    <p>{conflict.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel decision-panel">
              <div className="panel-header">
                <div>
                  <p className="overline">Decision Panel</p>
                  <h3>Selected Case and Recommendation</h3>
                </div>
              </div>

              <div className="case-detail">
                {selected ? (
                  <>
                    <h4>{selected.patient}</h4>
                    <p>{selected.procedure}</p>
                    <div className="detail-grid">
                      <DetailTile label="Priority" value={selected.priority} />
                      <DetailTile label="Status" value={selected.status} />
                      <DetailTile
                        label={selected.neededBy ? "Needed by" : "Scheduled time"}
                        value={selected.neededBy ?? selected.time}
                      />
                      <DetailTile
                        label={selected.neededBy ? "Owner" : "Room"}
                        value={selected.neededBy ? selected.owner : selected.room}
                      />
                      <DetailTile label="Equipment" value={selected.equipment} />
                      <DetailTile
                        label={selected.neededBy ? "Queue type" : "Lead"}
                        value={selected.neededBy ? "Pending intake" : selected.lead}
                      />
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    Select a queued or scheduled case to inspect its operational context.
                  </div>
                )}
              </div>

              <div className="recommendation-box">
                {state.pendingPlan ? (
                  <>
                    <h4>{state.pendingPlan.headline}</h4>
                    <p>{state.pendingPlan.summary}</p>
                    <div className="recommendation-metrics">
                      {state.pendingPlan.metrics.map((metric) => (
                        <MetricTile key={metric.label} label={metric.label} value={metric.value} />
                      ))}
                    </div>
                    {state.pendingPlan.moves.length ? (
                      <div className="move-list">
                        {state.pendingPlan.moves.map((move) => (
                          <div className="move-item" key={move.title}>
                            <strong>{move.title}</strong>
                            <span>{move.detail}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        No changes are required for the current operating context.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-state">
                    {state.activeIncidentId
                      ? "Emergency intake is active. Run Recompute Plan to generate a reroute recommendation."
                      : "No recommendation pending. Select a case, inject an incident, or lock a room to generate planner output."}
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>

        <section className="panel log-panel">
          <div className="panel-header">
            <div>
              <p className="overline">Audit Trail</p>
              <h3>Recent Operational Actions</h3>
            </div>
          </div>

          <div className="log-list">
            {state.log.map((entry) => (
              <article className="log-item" key={`${entry.time}-${entry.title}`}>
                <div className="log-top">
                  <strong>{entry.title}</strong>
                  <time>{entry.time}</time>
                </div>
                <p>{entry.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, meta }) {
  return (
    <article className="summary-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{meta}</small>
    </article>
  );
}

function DetailTile({ label, value }) {
  return (
    <div className="detail-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MetricTile({ label, value }) {
  return (
    <div className="metric-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
