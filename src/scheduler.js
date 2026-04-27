export const plannerProfiles = {
  quantum: {
    label: "Quantum Adaptive",
    note: "Best fit for dense room, staff, and equipment constraints.",
    summary:
      "Aggressive on conflict removal while keeping runtime low enough for live desk use.",
    runtime: 3.4,
    waitTargets: { steady: 22, roomLock: 24, incident: 24, combined: 26 },
    conflictTargets: {
      steady: "0 blockers",
      roomLock: "1 watch",
      incident: "0 blockers",
      combined: "1 watch",
    },
  },
  ilp: {
    label: "ILP Precision",
    note: "Highest plan exactness, but slower to recompute under rapid disruption.",
    summary:
      "Strong when the desk wants deterministic reroutes and can tolerate longer solve time.",
    runtime: 8.8,
    waitTargets: { steady: 22, roomLock: 25, incident: 25, combined: 27 },
    conflictTargets: {
      steady: "0 blockers",
      roomLock: "1 watch",
      incident: "0 blockers",
      combined: "1 watch",
    },
  },
  anneal: {
    label: "Annealing Hybrid",
    note: "Balanced runtime and schedule recovery with moderate residual churn.",
    summary:
      "Useful when the desk wants a middle ground between exactness and speed.",
    runtime: 5.6,
    waitTargets: { steady: 22, roomLock: 26, incident: 27, combined: 29 },
    conflictTargets: {
      steady: "0 blockers",
      roomLock: "1 watch",
      incident: "1 watch",
      combined: "2 watches",
    },
  },
  rapid: {
    label: "Rapid Fallback",
    note: "Fastest response, but leaves more residual delay and manual cleanup.",
    summary:
      "Use for immediate fallback when the desk wants a quick answer before a full solve.",
    runtime: 1.8,
    waitTargets: { steady: 23, roomLock: 28, incident: 30, combined: 32 },
    conflictTargets: {
      steady: "0 blockers",
      roomLock: "2 watches",
      incident: "1 blocker",
      combined: "2 blockers",
    },
  },
};

export const baseSchedule = [
  {
    id: "sch-1",
    time: "07:30",
    room: "OR-1",
    patient: "L. Mendoza",
    procedure: "Cataract block",
    lead: "Dr. Ramos",
    staff: "Team A / 4",
    equipment: "Microscope",
    priority: "low",
    status: "On time",
    detail: "Elective ophthalmic block.",
    tags: [],
  },
  {
    id: "sch-2",
    time: "08:00",
    room: "OR-2",
    patient: "J. Santos",
    procedure: "Appendectomy",
    lead: "Dr. Flores",
    staff: "Team B / 5",
    equipment: "Ventilator A",
    priority: "high",
    status: "In prep",
    detail: "ER referral with active anesthesia prep.",
    tags: ["staff", "equipment"],
  },
  {
    id: "sch-3",
    time: "09:20",
    room: "OR-3",
    patient: "R. Aquino",
    procedure: "Cesarean support",
    lead: "Dr. Velasco",
    staff: "OB Team / 6",
    equipment: "Anesthesia C",
    priority: "high",
    status: "On time",
    detail: "OB coordination window protected.",
    tags: ["staff"],
  },
  {
    id: "sch-4",
    time: "10:10",
    room: "OR-1",
    patient: "E. Cruz",
    procedure: "Orthopedic fixation",
    lead: "Dr. Cruz",
    staff: "Team C / 7",
    equipment: "C-arm",
    priority: "high",
    status: "On time",
    detail: "Trauma follow-up block.",
    tags: ["equipment"],
  },
  {
    id: "sch-5",
    time: "11:00",
    room: "OR-2",
    patient: "A. Villanueva",
    procedure: "ENT elective",
    lead: "Dr. Tan",
    staff: "Team B / 4",
    equipment: "Endoscope",
    priority: "low",
    status: "Queued room",
    detail: "Can move if urgent load arrives.",
    tags: [],
  },
  {
    id: "sch-6",
    time: "12:40",
    room: "OR-3",
    patient: "M. Dela Paz",
    procedure: "Dialysis access",
    lead: "Dr. Javier",
    staff: "Team D / 3",
    equipment: "Ultrasound",
    priority: "medium",
    status: "Awaiting clearance",
    detail: "Pending final anesthesia sign-off.",
    tags: ["staff"],
  },
  {
    id: "sch-7",
    time: "14:00",
    room: "OR-1",
    patient: "P. Reyes",
    procedure: "Post-partum surgery",
    lead: "Dr. Navarro",
    staff: "OB Team / 5",
    equipment: "Ventilator B",
    priority: "high",
    status: "On time",
    detail: "High-dependency recovery bed reserved.",
    tags: ["equipment"],
  },
  {
    id: "sch-8",
    time: "15:30",
    room: "OR-2",
    patient: "C. Lim",
    procedure: "Hernia repair",
    lead: "Dr. Soriano",
    staff: "Team E / 4",
    equipment: "Standard set",
    priority: "medium",
    status: "On time",
    detail: "Can slide if room lock persists.",
    tags: [],
  },
];

export const baseQueue = [
  {
    id: "q-1",
    patient: "S. Navarro",
    procedure: "Dialysis access follow-up",
    priority: "medium",
    neededBy: "13:00",
    owner: "Ward 4",
    equipment: "Ultrasound",
    status: "Awaiting slot",
    detail: "Waiting for anesthesia clearance before room assignment.",
    tags: ["staff"],
  },
  {
    id: "q-2",
    patient: "T. Garcia",
    procedure: "ENT elective add-on",
    priority: "low",
    neededBy: "15:30",
    owner: "OPD",
    equipment: "Endoscope",
    status: "Awaiting room",
    detail: "Hold for late cancellation or optimized slot.",
    tags: [],
  },
  {
    id: "q-3",
    patient: "B. Enriquez",
    procedure: "Portable CT follow-up",
    priority: "medium",
    neededBy: "11:45",
    owner: "ER",
    equipment: "CT lane",
    status: "Monitor",
    detail: "Imaging queue blocked by surgery reserve window.",
    tags: ["equipment"],
  },
];

export const emergencyTemplates = [
  {
    id: "em-1",
    patient: "K. Bautista",
    procedure: "Ruptured appendix",
    priority: "critical",
    neededBy: "Immediate",
    owner: "ER",
    equipment: "Ventilator A",
    status: "Needs placement",
    detail: "Acute abdominal emergency from triage. Requires immediate theater access.",
    tags: ["staff", "equipment"],
  },
  {
    id: "em-2",
    patient: "H. Dizon",
    procedure: "Polytrauma stabilization",
    priority: "critical",
    neededBy: "Immediate",
    owner: "Trauma Bay",
    equipment: "C-arm + Ventilator",
    status: "Needs placement",
    detail: "Multiple trauma arrival with active bleeding risk.",
    tags: ["staff", "equipment"],
  },
  {
    id: "em-3",
    patient: "N. Mercado",
    procedure: "Airway control escalation",
    priority: "critical",
    neededBy: "Immediate",
    owner: "ICU",
    equipment: "Ventilator B",
    status: "Needs placement",
    detail: "ICU airway failure requiring emergency transfer.",
    tags: ["staff", "equipment"],
  },
];

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function minutesFromClock(clock) {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

export function clockFromMinutes(totalMinutes) {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours = String(Math.floor(normalized / 60)).padStart(2, "0");
  const minutes = String(normalized % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function priorityClass(priority) {
  return `priority-${priority}`;
}

export function toneForStatus(status) {
  if (status === "On time" || status === "Scheduled") {
    return "tone-ok";
  }
  if (status === "Moved" || status === "Awaiting clearance" || status === "Queued room") {
    return "tone-warning";
  }
  if (status === "In prep") {
    return "tone-pending";
  }
  return "tone-pending";
}

export function statusBadge(row, pendingPlan) {
  if (pendingPlan && pendingPlan.touchedIds.includes(row.id)) {
    return { label: "Pending change", tone: "tone-pending" };
  }
  return { label: row.status, tone: toneForStatus(row.status) };
}

export function environmentMode(state) {
  if (state.activeIncidentId && state.roomLock) {
    return "combined";
  }
  if (state.activeIncidentId) {
    return "incident";
  }
  if (state.roomLock) {
    return "roomLock";
  }
  return "steady";
}

export function getSelection(state) {
  return (
    state.queue.find((item) => item.id === state.selectedCaseId) ||
    state.schedule.find((item) => item.id === state.selectedCaseId) ||
    null
  );
}

export function getActiveIncident(state) {
  return state.queue.find((item) => item.id === state.activeIncidentId) || null;
}

export function ensureSelection(state) {
  const hasSelection = getSelection(state);
  if (hasSelection) {
    return state;
  }

  return {
    ...state,
    selectedCaseId:
      state.activeIncidentId || state.queue[0]?.id || state.schedule[0]?.id || null,
  };
}

export function currentWaitEstimate(state) {
  if (state.pendingPlan) {
    return {
      value: state.pendingPlan.projectedWait,
      meta: "If approved",
    };
  }

  if (state.waitOverride !== null) {
    return {
      value: state.waitOverride,
      meta: "Current after approved reroute",
    };
  }

  let value = 22;
  if (state.activeIncidentId) {
    value += 14;
  }
  if (state.roomLock) {
    value += 8;
  }

  return {
    value,
    meta: value === 22 ? "Current shift estimate" : "Manual action required",
  };
}

export function filteredQueue(state, deferredSearch) {
  return state.queue.filter((item) => matchesSearch(item, deferredSearch) && matchesFilter(item, state.filter));
}

export function filteredSchedule(state, deferredSearch) {
  return state.schedule.filter((item) => matchesSearch(item, deferredSearch) && matchesFilter(item, state.filter));
}

function matchesSearch(item, search) {
  if (!search) {
    return true;
  }

  const haystack = [
    item.patient,
    item.procedure,
    item.room,
    item.lead,
    item.owner,
    item.equipment,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(search);
}

function matchesFilter(item, filter) {
  if (filter === "all") {
    return true;
  }
  if (filter === "high") {
    return item.priority === "critical" || item.priority === "high";
  }
  if (filter === "staff") {
    return item.tags.includes("staff");
  }
  if (filter === "equipment") {
    return item.tags.includes("equipment");
  }
  return true;
}

export function deriveResources(state) {
  const mode = environmentMode(state);
  const planReady = Boolean(state.pendingPlan);
  const lockTone = state.roomLock
    ? state.roomLockHandled
      ? "tone-warning"
      : "tone-critical"
    : "tone-ok";

  const or1Load = mode === "combined" ? 90 : mode === "incident" ? 84 : 78;
  const or2Load = state.roomLock ? 100 : mode === "incident" ? 88 : 74;
  const or3Load = mode === "combined" ? 86 : mode === "roomLock" ? 80 : 68;
  const floatPoolLoad = mode === "steady" ? 42 : planReady || state.roomLockHandled ? 68 : 88;
  const ventLoad = mode === "steady" ? 54 : planReady ? 74 : 92;

  return [
    {
      name: "OR-1",
      status: mode === "combined" ? "Emergency candidate" : "Running",
      load: or1Load,
      tone: or1Load >= 86 ? "tone-warning" : "tone-ok",
      detail: "Current booked load and turnover pressure.",
    },
    {
      name: "OR-2",
      status: state.roomLock ? "Locked after turnover" : "Running",
      load: or2Load,
      tone: lockTone,
      detail: state.roomLock
        ? state.roomLockHandled
          ? "Future cases already rerouted."
          : "Future cases must move before next block."
        : "Primary ventilator lane remains active.",
    },
    {
      name: "OR-3",
      status: mode === "combined" ? "Backfill target" : "Running",
      load: or3Load,
      tone: or3Load >= 84 ? "tone-warning" : "tone-ok",
      detail: "Used for reroute and overflow when constraints rise.",
    },
    {
      name: "Float nurses",
      status: planReady || state.roomLockHandled ? "1 available" : mode === "steady" ? "2 available" : "At threshold",
      load: floatPoolLoad,
      tone: floatPoolLoad >= 80 ? "tone-critical" : floatPoolLoad >= 65 ? "tone-warning" : "tone-ok",
      detail: "Cross-coverage pool for turnover and emergency support.",
    },
    {
      name: "Ventilator reserve",
      status: planReady ? "1 spare after plan" : mode === "steady" ? "2 spare" : "0 spare",
      load: ventLoad,
      tone: ventLoad >= 86 ? "tone-critical" : ventLoad >= 70 ? "tone-warning" : "tone-ok",
      detail: "Reserve capacity across theater and recovery.",
    },
  ];
}

export function deriveConflicts(state) {
  const conflicts = [];
  const incident = getActiveIncident(state);

  if (state.roomLock) {
    conflicts.push({
      severity: state.roomLockHandled ? "watch" : "high",
      title: state.roomLockHandled ? "OR-2 locked but rerouted" : "OR-2 locked after turnover",
      detail: state.roomLockHandled
        ? "Future OR-2 cases have already been moved into alternate rooms."
        : "Future OR-2 cases require reroute before the 11:00 block starts.",
      owner: "Charge Nurse",
    });
  }

  if (incident) {
    conflicts.push({
      severity: "critical",
      title: `${incident.procedure} waiting for placement`,
      detail: `${incident.patient} is unscheduled and requires immediate room, staffing, and equipment allocation.`,
      owner: incident.owner,
    });
    conflicts.push({
      severity: "high",
      title: "Ventilator reserve below target",
      detail: "Emergency intake consumes the last flexible respiratory support lane until a plan is approved.",
      owner: "Anesthesia Desk",
    });
  }

  if (state.pendingPlan) {
    conflicts.push({
      severity: "watch",
      title: "Recommendation awaiting sign-off",
      detail: `${state.pendingPlan.moves.length} schedule changes are pending operator approval.`,
      owner: "Scheduler",
    });
  }

  if (!conflicts.length) {
    conflicts.push({
      severity: "ok",
      title: "No blocking conflicts",
      detail: "Current shift is inside staffing and equipment thresholds.",
      owner: "System",
    });
  }

  return conflicts;
}

export function buildPlan(state) {
  const planner = plannerProfiles[state.activePlanner];
  const mode = environmentMode(state);
  const incident = getActiveIncident(state);

  if (mode === "steady") {
    return {
      headline: "No schedule recompute required",
      summary:
        "The active room roster and case queue are within safe staffing and equipment thresholds.",
      projectedWait: planner.waitTargets.steady,
      metrics: [
        { label: "Projected wait", value: `${planner.waitTargets.steady} min` },
        { label: "Runtime", value: `${planner.runtime.toFixed(1)} s` },
        { label: "Conflicts after plan", value: planner.conflictTargets.steady },
        { label: "Rooms touched", value: "0" },
      ],
      moves: [],
      operations: [],
      touchedIds: [],
      waitOverride: planner.waitTargets.steady,
      roomLockHandled: false,
      logDetail: "No structural changes are required for the current shift.",
    };
  }

  if (mode === "roomLock") {
    return {
      headline: `${planner.label} reroute for OR-2 lock`,
      summary: `${planner.summary} Move the late ENT and hernia blocks out of OR-2 and keep high-acuity work in place.`,
      projectedWait: planner.waitTargets.roomLock,
      metrics: [
        { label: "Projected wait", value: `${planner.waitTargets.roomLock} min` },
        { label: "Runtime", value: `${planner.runtime.toFixed(1)} s` },
        { label: "Conflicts after plan", value: planner.conflictTargets.roomLock },
        { label: "Rooms touched", value: "2" },
      ],
      moves: [
        {
          title: "Move ENT elective to OR-3 at 13:30",
          detail: "Keeps OR-2 offline after turnover without canceling the case.",
        },
        {
          title: "Move hernia repair to OR-1 at 16:10",
          detail: "Preserves the case by using the late OR-1 block.",
        },
      ],
      operations: [
        {
          type: "updateSchedule",
          id: "sch-5",
          changes: {
            time: "13:30",
            room: "OR-3",
            status: "Moved",
            detail: "Moved off locked OR-2 after recompute.",
          },
        },
        {
          type: "updateSchedule",
          id: "sch-8",
          changes: {
            time: "16:10",
            room: "OR-1",
            status: "Moved",
            detail: "Late OR-1 block used after OR-2 lock.",
          },
        },
      ],
      touchedIds: ["sch-5", "sch-8"],
      waitOverride: planner.waitTargets.roomLock,
      roomLockHandled: true,
      logDetail: "Future OR-2 work was rerouted into OR-1 and OR-3.",
    };
  }

  if (mode === "incident") {
    return {
      headline: `${planner.label} emergency placement for ${incident.patient}`,
      summary: `${planner.summary} Insert the emergency case into OR-2 after the current appendectomy, then move lower-acuity work to preserve the rest of the list.`,
      projectedWait: planner.waitTargets.incident,
      metrics: [
        { label: "Projected wait", value: `${planner.waitTargets.incident} min` },
        { label: "Runtime", value: `${planner.runtime.toFixed(1)} s` },
        { label: "Conflicts after plan", value: planner.conflictTargets.incident },
        { label: "Rooms touched", value: "3" },
      ],
      moves: [
        {
          title: `Place ${incident.procedure} in OR-2 at 11:10`,
          detail: `Use Team B and ${incident.equipment} after the current OR-2 case clears.`,
        },
        {
          title: "Move ENT elective to OR-3 at 15:50",
          detail: "Protects the emergency window without canceling the case.",
        },
        {
          title: "Move hernia repair to OR-1 at 16:20",
          detail: "Keeps late throughput inside staffing limits.",
        },
      ],
      operations: [
        {
          type: "addSchedule",
          item: {
            id: incident.id,
            time: "11:10",
            room: "OR-2",
            patient: incident.patient,
            procedure: incident.procedure,
            lead: "Dr. Response",
            staff: "Team B + Float",
            equipment: incident.equipment,
            priority: incident.priority,
            status: "Scheduled",
            detail: "Inserted from emergency intake after recompute.",
            tags: incident.tags,
          },
        },
        {
          type: "updateSchedule",
          id: "sch-5",
          changes: {
            time: "15:50",
            room: "OR-3",
            status: "Moved",
            detail: "Moved to protect the emergency OR-2 window.",
          },
        },
        {
          type: "updateSchedule",
          id: "sch-8",
          changes: {
            time: "16:20",
            room: "OR-1",
            status: "Moved",
            detail: "Shifted after emergency insertion and turnover recheck.",
          },
        },
        { type: "removeQueue", id: incident.id },
      ],
      touchedIds: ["sch-5", "sch-8"],
      waitOverride: planner.waitTargets.incident,
      roomLockHandled: false,
      logDetail: `${incident.procedure} was assigned to OR-2 and lower-acuity cases were pushed later.`,
    };
  }

  return {
    headline: `${planner.label} combined recovery plan`,
    summary: `${planner.summary} Keep OR-2 offline, place the critical case into OR-3, and move remaining elective work into late alternate blocks.`,
    projectedWait: planner.waitTargets.combined,
    metrics: [
      { label: "Projected wait", value: `${planner.waitTargets.combined} min` },
      { label: "Runtime", value: `${planner.runtime.toFixed(1)} s` },
      { label: "Conflicts after plan", value: planner.conflictTargets.combined },
      { label: "Rooms touched", value: "3" },
    ],
    moves: [
      {
        title: `Place ${incident.procedure} in OR-3 at 10:50`,
        detail: "Avoids the locked OR-2 lane and keeps a ventilator path open.",
      },
      {
        title: "Move dialysis access to OR-1 at 14:10",
        detail: "Frees OR-3 for emergency work while preserving the case.",
      },
      {
        title: "Move ENT elective to OR-3 at 15:50",
        detail: "Backfills the late OR-3 block after emergency recovery.",
      },
      {
        title: "Move hernia repair to OR-1 at 16:40",
        detail: "Keeps OR-2 offline and avoids a cancellation.",
      },
    ],
    operations: [
      {
        type: "addSchedule",
        item: {
          id: incident.id,
          time: "10:50",
          room: "OR-3",
          patient: incident.patient,
          procedure: incident.procedure,
          lead: "Dr. Response",
          staff: "Team C + Float",
          equipment: incident.equipment,
          priority: incident.priority,
          status: "Scheduled",
          detail: "Inserted into OR-3 because OR-2 is locked.",
          tags: incident.tags,
        },
      },
      {
        type: "updateSchedule",
        id: "sch-6",
        changes: {
          time: "14:10",
          room: "OR-1",
          status: "Moved",
          detail: "Moved after OR-3 was assigned to emergency coverage.",
        },
      },
      {
        type: "updateSchedule",
        id: "sch-5",
        changes: {
          time: "15:50",
          room: "OR-3",
          status: "Moved",
          detail: "Moved away from locked OR-2.",
        },
      },
      {
        type: "updateSchedule",
        id: "sch-8",
        changes: {
          time: "16:40",
          room: "OR-1",
          status: "Moved",
          detail: "Late OR-1 block used while OR-2 remains offline.",
        },
      },
      { type: "removeQueue", id: incident.id },
    ],
    touchedIds: ["sch-5", "sch-6", "sch-8"],
    waitOverride: planner.waitTargets.combined,
    roomLockHandled: true,
    logDetail: `${incident.procedure} was placed without reopening OR-2, and future cases were rerouted.`,
  };
}

export function applyPlan(state, plan) {
  const nextSchedule = clone(state.schedule);
  let nextQueue = clone(state.queue);
  let nextIncidentId = state.activeIncidentId;

  for (const operation of plan.operations) {
    if (operation.type === "updateSchedule") {
      const row = nextSchedule.find((item) => item.id === operation.id);
      if (row) {
        Object.assign(row, operation.changes);
      }
    }

    if (operation.type === "addSchedule") {
      if (!nextSchedule.some((item) => item.id === operation.item.id)) {
        nextSchedule.push(operation.item);
      }
    }

    if (operation.type === "removeQueue") {
      nextQueue = nextQueue.filter((item) => item.id !== operation.id);
      if (nextIncidentId === operation.id) {
        nextIncidentId = null;
      }
    }
  }

  nextSchedule.sort((a, b) => minutesFromClock(a.time) - minutesFromClock(b.time));

  return ensureSelection({
    ...state,
    schedule: nextSchedule,
    queue: nextQueue,
    activeIncidentId: nextIncidentId,
    pendingPlan: null,
    waitOverride: plan.waitOverride,
    roomLockHandled: plan.roomLockHandled,
  });
}

export function makeInitialState() {
  return {
    schedule: clone(baseSchedule),
    queue: clone(baseQueue),
    activePlanner: "quantum",
    selectedCaseId: "q-1",
    filter: "all",
    search: "",
    emergencyCursor: 0,
    activeIncidentId: null,
    roomLock: false,
    roomLockHandled: false,
    pendingPlan: null,
    waitOverride: null,
    clockMinutes: 9 * 60 + 18,
    lastSync: "09:18",
    log: [
      {
        time: "09:06",
        title: "Shift opened",
        detail: "Schedule imported from morning bed board and room roster.",
      },
      {
        time: "09:12",
        title: "Planner set to Quantum Adaptive",
        detail: "Default profile selected for dense multi-constraint scheduling.",
      },
      {
        time: "09:18",
        title: "Console ready",
        detail: "No blocking incident. Queue and room schedule are live.",
      },
    ],
  };
}
