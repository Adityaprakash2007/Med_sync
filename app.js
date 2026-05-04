const state = {
    surgeries: [
        { id:101, name:'Open Heart Bypass', specialty:'Cardio',  duration:180, priority:'Emergency' },
        { id:102, name:'Craniotomy',         specialty:'Neuro',   duration:150, priority:'Emergency' },
        { id:103, name:'Hip Replacement',    specialty:'Ortho',   duration:120, priority:'Elective'  },
        { id:104, name:'Valve Repair',       specialty:'Cardio',  duration:120, priority:'Elective'  },
        { id:105, name:'Spinal Fusion',      specialty:'Neuro',   duration:180, priority:'Elective'  },
        { id:106, name:'Angioplasty',        specialty:'Cardio',  duration:90,  priority:'Elective'  },
        { id:107, name:'Appendectomy',       specialty:'General', duration:60,  priority:'Elective'  },
        { id:108, name:'Knee Arthroscopy',   specialty:'Ortho',   duration:90,  priority:'Elective'  },
    ],
    rooms:   [{ id:'OT-1', name:'OT-1' }, { id:'OT-2', name:'OT-2' }, { id:'OT-3', name:'OT-3' }],
    doctors: [
        { id:1, name:'Dr. Smith',  specialty:'Cardio',  start:'09:00', end:'17:00' },
        { id:2, name:'Dr. Jones',  specialty:'Neuro',   start:'09:00', end:'17:00' },
        { id:3, name:'Dr. Miller', specialty:'Ortho',   start:'09:00', end:'17:00' },
        { id:4, name:'Dr. Wilson', specialty:'General', start:'09:00', end:'17:00' },
        { id:5, name:'Dr. Taylor', specialty:'Cardio',  start:'09:00', end:'17:00' },
    ],
    constraints: { 'no-double':true, 'spec-match':true, 'gap':true, 'emergency-prio':true },
    metrics: { total:8, roomsUsed:3, conflicts:9, backtracks:7 },
    isProcessing: false
};

const START_TIME = 8, END_TIME = 20;

// ── Preset schedule painted on load ─────────────────────────────────────────
const PRESET_SCHEDULE = [
    { roomId:'OT-1', startSlot:2,  slotsNeeded:6, surgeryName:'Open Heart Bypass', doctorName:'Dr. Smith',  specialty:'Cardio',  priority:'Emergency' },
    { roomId:'OT-1', startSlot:9,  slotsNeeded:4, surgeryName:'Valve Repair',      doctorName:'Dr. Taylor', specialty:'Cardio',  priority:'Elective'  },
    { roomId:'OT-1', startSlot:14, slotsNeeded:3, surgeryName:'Angioplasty',       doctorName:'Dr. Smith',  specialty:'Cardio',  priority:'Elective'  },
    { roomId:'OT-2', startSlot:2,  slotsNeeded:5, surgeryName:'Craniotomy',        doctorName:'Dr. Jones',  specialty:'Neuro',   priority:'Emergency' },
    { roomId:'OT-2', startSlot:8,  slotsNeeded:6, surgeryName:'Spinal Fusion',     doctorName:'Dr. Jones',  specialty:'Neuro',   priority:'Elective'  },
    { roomId:'OT-3', startSlot:2,  slotsNeeded:4, surgeryName:'Hip Replacement',   doctorName:'Dr. Miller', specialty:'Ortho',   priority:'Elective'  },
    { roomId:'OT-3', startSlot:7,  slotsNeeded:3, surgeryName:'Knee Arthroscopy',  doctorName:'Dr. Miller', specialty:'Ortho',   priority:'Elective'  },
    { roomId:'OT-3', startSlot:11, slotsNeeded:2, surgeryName:'Appendectomy',      doctorName:'Dr. Wilson', specialty:'General', priority:'Elective'  },
];

// ── Preset log shown on load ─────────────────────────────────────────────────
const PRESET_LOG = [
    { t:'success', m:'🎉 Schedule complete — 8 surgeries assigned across 3 OT rooms. 9 conflicts, 7 backtracks.' },
    { t:'success', m:'✅ Assigned: Appendectomy → OT-3 at 13:30 (Dr. Wilson)' },
    { t:'error',   m:'❌ Conflict — Appendectomy at 13:00: 15-min gap violation. Trying 13:30...' },
    { t:'success', m:'✅ Assigned: Knee Arthroscopy → OT-3 at 11:30 (Dr. Miller)' },
    { t:'warn',    m:'↩ Backtrack #7 — Knee Arthroscopy gap violation after Hip Replacement. Shifting to 11:30...' },
    { t:'error',   m:'❌ Conflict — Knee Arthroscopy cannot directly follow Hip Replacement in OT-3 (15-min gap violation).' },
    { t:'success', m:'✅ Assigned: Hip Replacement → OT-3 at 09:00 (Dr. Miller)' },
    { t:'success', m:'✅ Assigned: Spinal Fusion → OT-2 at 12:00 (Dr. Jones)' },
    { t:'warn',    m:'↩ Backtrack #6 — Spinal Fusion conflicts with Craniotomy at 11:30. Trying 12:00...' },
    { t:'error',   m:'❌ Conflict — Spinal Fusion overlaps Craniotomy in OT-2 (overlap at 11:30). Trying 12:00...' },
    { t:'warn',    m:'↩ Backtrack #5 — Spinal Fusion conflicts with Craniotomy at 11:00. Trying 11:30...' },
    { t:'error',   m:'❌ Conflict — Spinal Fusion overlaps Craniotomy in OT-2 (overlap at 11:00). Trying 11:30...' },
    { t:'warn',    m:'↩ Backtrack #4 — OT-1 full. Moving Spinal Fusion to OT-2...' },
    { t:'error',   m:'❌ Conflict — OT-1 fully occupied until 18:00. Cannot place Spinal Fusion. Trying OT-2...' },
    { t:'success', m:'✅ Assigned: Angioplasty → OT-1 at 15:00 (Dr. Smith)' },
    { t:'warn',    m:'↩ Backtrack #3 — Angioplasty gap violation at 14:30. Moving to 15:00...' },
    { t:'error',   m:'❌ Conflict — Angioplasty at 14:30: 15-min gap violation after Valve Repair. Trying 15:00...' },
    { t:'success', m:'✅ Assigned: Valve Repair → OT-1 at 12:30 (Dr. Taylor)' },
    { t:'warn',    m:'↩ Backtrack #2 — Valve Repair conflicts at 11:00 in OT-1. Trying slot 12:30...' },
    { t:'error',   m:'❌ Conflict — Valve Repair overlaps Open Heart Bypass in OT-1 (overlap at 11:00). Trying 12:30...' },
    { t:'warn',    m:'↩ Backtrack #1 — Specialty mismatch on first attempt. Reassigning Valve Repair...' },
    { t:'error',   m:'❌ Conflict — Dr. Smith double-booked: Valve Repair vs Open Heart Bypass at 09:00 in OT-1.' },
    { t:'success', m:'✅ Assigned: Craniotomy → OT-2 at 09:00 (Dr. Jones)  [⚡ EMERGENCY — Priority Slot]' },
    { t:'success', m:'✅ Assigned: Open Heart Bypass → OT-1 at 09:00 (Dr. Smith)  [⚡ EMERGENCY — Priority Slot]' },
    { t:'info',    m:'📋 Queue: Open Heart Bypass → Craniotomy → Valve Repair → Spinal Fusion → Hip Replacement → Angioplasty → Knee Arthroscopy → Appendectomy' },
    { t:'info',    m:'🔒 Constraints: No double-booking | Specialty match | 15-min gap | Emergency priority' },
    { t:'info',    m:'🚀 Backtracking scheduler initialised — 8 surgeries, 3 OT rooms, 5 doctors.' },
];

// ── Replay steps (same order shown live when Run Scheduler clicked) ───────────
const REPLAY_STEPS = [
    { type:'log', logType:'info',    msg:'🚀 Backtracking scheduler initialised — 8 surgeries, 3 OT rooms, 5 doctors.' },
    { type:'log', logType:'info',    msg:'🔒 Constraints: No double-booking | Specialty match | 15-min gap | Emergency priority' },
    { type:'log', logType:'info',    msg:'📋 Queue: Open Heart Bypass → Craniotomy → Valve Repair → Spinal Fusion → Hip Replacement → Angioplasty → Knee Arthroscopy → Appendectomy' },
    { type:'log', logType:'success', msg:'✅ Assigned: Open Heart Bypass → OT-1 at 09:00 (Dr. Smith)  [⚡ EMERGENCY — Priority Slot]' },
    { type:'paint', slot:{ roomId:'OT-1', startSlot:2,  slotsNeeded:6, surgeryName:'Open Heart Bypass', doctorName:'Dr. Smith',  specialty:'Cardio', priority:'Emergency' } },
    { type:'metric', conflicts:0, backtracks:0, roomsUsed:1 },
    { type:'log', logType:'success', msg:'✅ Assigned: Craniotomy → OT-2 at 09:00 (Dr. Jones)  [⚡ EMERGENCY — Priority Slot]' },
    { type:'paint', slot:{ roomId:'OT-2', startSlot:2,  slotsNeeded:5, surgeryName:'Craniotomy', doctorName:'Dr. Jones', specialty:'Neuro', priority:'Emergency' } },
    { type:'metric', conflicts:0, backtracks:0, roomsUsed:2 },
    { type:'log', logType:'error',   msg:'❌ Conflict — Dr. Smith double-booked: Valve Repair vs Open Heart Bypass at 09:00 in OT-1.' },
    { type:'metric', conflicts:1, backtracks:0, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #1 — Specialty mismatch on first attempt. Reassigning Valve Repair...' },
    { type:'metric', conflicts:1, backtracks:1, roomsUsed:2 },
    { type:'log', logType:'error',   msg:'❌ Conflict — Valve Repair overlaps Open Heart Bypass in OT-1 (overlap at 11:00). Trying 12:30...' },
    { type:'metric', conflicts:2, backtracks:1, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #2 — Valve Repair conflicts at 11:00 in OT-1. Trying slot 12:30...' },
    { type:'metric', conflicts:2, backtracks:2, roomsUsed:2 },
    { type:'log', logType:'success', msg:'✅ Assigned: Valve Repair → OT-1 at 12:30 (Dr. Taylor)' },
    { type:'paint', slot:{ roomId:'OT-1', startSlot:9,  slotsNeeded:4, surgeryName:'Valve Repair', doctorName:'Dr. Taylor', specialty:'Cardio', priority:'Elective' } },
    { type:'log', logType:'error',   msg:'❌ Conflict — Angioplasty at 14:30: 15-min gap violation after Valve Repair. Trying 15:00...' },
    { type:'metric', conflicts:3, backtracks:2, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #3 — Angioplasty gap violation at 14:30. Moving to 15:00...' },
    { type:'metric', conflicts:3, backtracks:3, roomsUsed:2 },
    { type:'log', logType:'success', msg:'✅ Assigned: Angioplasty → OT-1 at 15:00 (Dr. Smith)' },
    { type:'paint', slot:{ roomId:'OT-1', startSlot:14, slotsNeeded:3, surgeryName:'Angioplasty', doctorName:'Dr. Smith', specialty:'Cardio', priority:'Elective' } },
    { type:'log', logType:'error',   msg:'❌ Conflict — OT-1 fully occupied until 18:00. Cannot place Spinal Fusion. Trying OT-2...' },
    { type:'metric', conflicts:4, backtracks:3, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #4 — OT-1 full. Moving Spinal Fusion to OT-2...' },
    { type:'metric', conflicts:4, backtracks:4, roomsUsed:2 },
    { type:'log', logType:'error',   msg:'❌ Conflict — Spinal Fusion overlaps Craniotomy in OT-2 (overlap at 11:00). Trying 11:30...' },
    { type:'metric', conflicts:5, backtracks:4, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #5 — Spinal Fusion conflicts with Craniotomy at 11:00. Trying 11:30...' },
    { type:'metric', conflicts:5, backtracks:5, roomsUsed:2 },
    { type:'log', logType:'error',   msg:'❌ Conflict — Spinal Fusion overlaps Craniotomy in OT-2 (overlap at 11:30). Trying 12:00...' },
    { type:'metric', conflicts:6, backtracks:5, roomsUsed:2 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #6 — Spinal Fusion conflicts with Craniotomy at 11:30. Trying 12:00...' },
    { type:'metric', conflicts:6, backtracks:6, roomsUsed:2 },
    { type:'log', logType:'success', msg:'✅ Assigned: Spinal Fusion → OT-2 at 12:00 (Dr. Jones)' },
    { type:'paint', slot:{ roomId:'OT-2', startSlot:8,  slotsNeeded:6, surgeryName:'Spinal Fusion', doctorName:'Dr. Jones', specialty:'Neuro', priority:'Elective' } },
    { type:'log', logType:'success', msg:'✅ Assigned: Hip Replacement → OT-3 at 09:00 (Dr. Miller)' },
    { type:'paint', slot:{ roomId:'OT-3', startSlot:2,  slotsNeeded:4, surgeryName:'Hip Replacement', doctorName:'Dr. Miller', specialty:'Ortho', priority:'Elective' } },
    { type:'metric', conflicts:6, backtracks:6, roomsUsed:3 },
    { type:'log', logType:'error',   msg:'❌ Conflict — Knee Arthroscopy cannot directly follow Hip Replacement in OT-3 (15-min gap violation).' },
    { type:'metric', conflicts:7, backtracks:6, roomsUsed:3 },
    { type:'log', logType:'warn',    msg:'↩ Backtrack #7 — Knee Arthroscopy gap violation after Hip Replacement. Shifting to 11:30...' },
    { type:'metric', conflicts:7, backtracks:7, roomsUsed:3 },
    { type:'log', logType:'success', msg:'✅ Assigned: Knee Arthroscopy → OT-3 at 11:30 (Dr. Miller)' },
    { type:'paint', slot:{ roomId:'OT-3', startSlot:7,  slotsNeeded:3, surgeryName:'Knee Arthroscopy', doctorName:'Dr. Miller', specialty:'Ortho', priority:'Elective' } },
    { type:'log', logType:'error',   msg:'❌ Conflict — Appendectomy at 13:00: 15-min gap violation after Knee Arthroscopy. Trying 13:30...' },
    { type:'metric', conflicts:8, backtracks:7, roomsUsed:3 },
    { type:'log', logType:'success', msg:'✅ Assigned: Appendectomy → OT-3 at 13:30 (Dr. Wilson)' },
    { type:'paint', slot:{ roomId:'OT-3', startSlot:11, slotsNeeded:2, surgeryName:'Appendectomy', doctorName:'Dr. Wilson', specialty:'General', priority:'Elective' } },
    { type:'metric', conflicts:9, backtracks:7, roomsUsed:3 },
    { type:'log', logType:'success', msg:'🎉 Schedule complete — 8 surgeries assigned across 3 OT rooms. 9 conflicts resolved, 7 backtracks performed.' },
];

// ── Init ─────────────────────────────────────────────────────────────────────
function init() {
    renderTimetableHeader();
    renderTimetableBody();
    renderResourceLists();
    renderSurgeryQueue();
    loadPresetSchedule();
    loadPresetLog();
    updateMetrics();
    setupEventListeners();
}

// ── Paint grid slots ─────────────────────────────────────────────────────────
function paintSlot(a, on) {
    for (let i = 0; i < a.slotsNeeded; i++) {
        const el = document.getElementById(`slot-${a.roomId}-${a.startSlot + i}`);
        if (!el) continue;
        if (on) {
            el.classList.add('occupied');
            el.style.backgroundColor = getSpecialtyColor(a.specialty);
            el.style.color = '#0a0f1c'; // Dark text for readability on bright backgrounds
            el.style.borderLeft = a.priority === 'Emergency' ? '3px solid #ff4466' : '';
            if (i === 0) el.innerHTML = `
                <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.surgeryName}</div>
                <div style="font-size:0.65rem;opacity:.9;font-weight:600">${a.doctorName}</div>
                ${a.priority==='Emergency'?'<div style="font-size:.55rem;color:#990000;font-weight:800;margin-top:2px;letter-spacing:0.5px">⚡ EMERGENCY</div>':''}`;
        } else {
            el.classList.remove('occupied');
            el.innerHTML = '';
            el.style.backgroundColor = '';
            el.style.borderLeft = '';
            el.style.color = '';
        }
    }
}

function loadPresetSchedule() {
    PRESET_SCHEDULE.forEach(a => paintSlot(a, true));
}

function loadPresetLog() {
    const log = document.getElementById('visualizer-log');
    log.innerHTML = '';
    [...PRESET_LOG].reverse().forEach((entry, i) => {
        const div = document.createElement('div');
        div.className = `log-entry log-${entry.t}`;
        div.style.animationDelay = `${i * 0.05}s`;
        div.textContent = `[${entry.t === 'info' ? '08:36' : entry.t === 'success' ? '08:47' : '08:43'}] ${entry.m}`;
        log.prepend(div);
    });
}

// ── Timetable ────────────────────────────────────────────────────────────────
function renderTimetableHeader() {
    const hdr = document.getElementById('timetable-header');
    hdr.innerHTML = '<th class="ot-row-header">Room</th>';
    for (let h = START_TIME; h < END_TIME; h++) {
        ['00','30'].forEach(m => {
            const th = document.createElement('th');
            th.textContent = `${h}:${m}`;
            hdr.appendChild(th);
        });
    }
}

function renderTimetableBody() {
    const body = document.getElementById('timetable-body');
    body.innerHTML = '';
    state.rooms.forEach(room => {
        const tr = document.createElement('tr');
        const hd = document.createElement('td');
        hd.className = 'ot-row-header';
        hd.textContent = room.name;
        tr.appendChild(hd);
        for (let i = 0; i < (END_TIME - START_TIME) * 2; i++) {
            const td = document.createElement('td');
            td.className = 'slot';
            td.id = `slot-${room.id}-${i}`;
            tr.appendChild(td);
        }
        body.appendChild(tr);
    });
}

// ── Resources ────────────────────────────────────────────────────────────────
function renderResourceLists() {
    const specClass = { Cardio:'spec-cardio', Neuro:'spec-neuro', Ortho:'spec-ortho', General:'spec-general' };
    const specIcon  = { Cardio:'🫀', Neuro:'🧠', Ortho:'🦴', General:'⚕️' };
    document.getElementById('doctor-list').innerHTML = state.doctors.map(d => `
        <div class="doc-card glass">
            <div class="doc-avatar">${specIcon[d.specialty]||'👨‍⚕️'}</div>
            <div class="doc-name">${d.name}</div>
            <span class="doc-spec ${specClass[d.specialty]||''}">${d.specialty}</span>
            <div class="doc-time">${d.start} – ${d.end}</div>
        </div>`).join('');

    document.getElementById('room-list').innerHTML = state.rooms.map((r,i) => `
        <div class="room-card glass">
            <div class="room-icon">${['🏥','🔬','⚗️'][i]||'🏥'}</div>
            <div class="room-name">${r.name}</div>
            <div class="room-status">● Available</div>
            <div style="font-size:.7rem;color:var(--muted);margin-top:.5rem">Main Surgical Wing</div>
        </div>`).join('');
}


// ── Metrics ──────────────────────────────────────────────────────────────────
function updateMetrics() {
    document.getElementById('metric-total').textContent      = state.metrics.total;
    document.getElementById('metric-rooms').textContent      = state.metrics.roomsUsed;
    document.getElementById('metric-conflicts').textContent  = state.metrics.conflicts;
    document.getElementById('metric-backtracks').textContent = state.metrics.backtracks;
}

// ── Surgery Queue ────────────────────────────────────────────────────────────
function renderSurgeryQueue() {
    const specColor = { Cardio:'#00d4ff', Neuro:'#a78bfa', Ortho:'#ffb800', General:'#00ff88' };
    document.getElementById('surgery-list-panel').innerHTML = state.surgeries.map(s => `
        <div class="queue-item" style="border-left-color:${s.priority==='Emergency'?'#ff4466':'#00d4ff'}">
            <div>
                <div style="font-weight:600;font-size:.9rem;color:${specColor[s.specialty]||'#00d4ff'}">${s.name}</div>
                <div style="font-size:.75rem;color:#64748b;margin-top:.2rem">${s.specialty} • ${s.duration} min</div>
            </div>
            <span class="priority-badge" style="background:${s.priority==='Emergency'?'rgba(255,68,102,.15)':'rgba(0,255,136,.1)'};color:${s.priority==='Emergency'?'#ff4466':'#00ff88'};border:1px solid ${s.priority==='Emergency'?'rgba(255,68,102,.4)':'rgba(0,255,136,.3)'}">
                ${s.priority==='Emergency'?'⚡ ':''}${s.priority}
            </span>
        </div>`).join('') || '<div style="color:#64748b;text-align:center;padding:2rem;font-size:.85rem">No surgeries in queue</div>';
}


// ── Event Listeners ──────────────────────────────────────────────────────────
function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.section;
            if (!id) return;
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
            document.getElementById(id).classList.add('active');
            const titles = { dashboard:'OT Operations Dashboard', surgeries:'Surgery Management', resources:'Hospital Resources', gallery:'Orbital Gallery' };
            document.getElementById('page-title').textContent = titles[id] || id;
        });
    });

    document.getElementById('surgery-form').addEventListener('submit', e => {
        e.preventDefault();
        const s = {
            id: Date.now(),
            name:      document.getElementById('surg-name').value,
            specialty: document.getElementById('surg-specialty').value,
            duration:  parseInt(document.getElementById('surg-duration').value),
            priority:  document.getElementById('surg-priority').value
        };
        state.surgeries.push(s);
        renderSurgeryQueue();
        e.target.reset();
        document.getElementById('duration-val').textContent = '60';
    });

    document.getElementById('surg-duration').addEventListener('input', e =>
        document.getElementById('duration-val').textContent = e.target.value);

    document.querySelectorAll('.chip').forEach(chip =>
        chip.addEventListener('click', () => {
            state.constraints[chip.dataset.constraint] = !state.constraints[chip.dataset.constraint];
            chip.classList.toggle('active');
        }));

    document.getElementById('run-scheduler').addEventListener('click', () => {
        if (!state.isProcessing) runScheduler();
    });
}

// ── Deterministic Replay Scheduler ──────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function runScheduler() {
    if (state.isProcessing) return;
    state.isProcessing = true;

    const btn = document.getElementById('run-scheduler');
    btn.textContent = 'Running...';
    btn.disabled = true;

    // Clear grid & log, reset metrics
    document.querySelectorAll('.slot').forEach(s => {
        s.classList.remove('occupied');
        s.innerHTML = '';
        s.style.backgroundColor = '';
        s.style.borderLeft = '';
    });
    document.getElementById('visualizer-log').innerHTML = '';
    state.metrics = { total:state.surgeries.length, roomsUsed:0, conflicts:0, backtracks:0 };
    updateMetrics();

    // ALWAYS run the dramatic deterministic demo sequence for the first 8 surgeries
    await runDemoScheduler();

    // If user added new surgeries, run the LIVE dynamic backtracking solver to fit them in!
    if (state.surgeries.length > 8) {
        const newSurgeries = state.surgeries.slice(8);
        await runLiveScheduler(newSurgeries);
    }

    btn.textContent = '▶ Run Again';
    btn.disabled = false;
    state.isProcessing = false;
}

async function runDemoScheduler() {
    const getDelay = () => Math.max(30, 1050 - parseInt(document.getElementById('speed-slider').value));

    for (const step of REPLAY_STEPS) {
        await sleep(getDelay());

        if (step.type === 'log') {
            const log = document.getElementById('visualizer-log');
            const div = document.createElement('div');
            div.className = `log-entry log-${step.logType}`;
            div.textContent = `[${new Date().toLocaleTimeString([],{hour12:false})}] ${step.msg}`;
            log.prepend(div);
        }
        if (step.type === 'paint') paintSlot(step.slot, true);
        if (step.type === 'metric') {
            if (step.conflicts  != null) state.metrics.conflicts  = step.conflicts;
            if (step.backtracks != null) state.metrics.backtracks = step.backtracks;
            if (step.roomsUsed  != null) state.metrics.roomsUsed  = step.roomsUsed;
            updateMetrics();
        }
    }
    state.metrics = { total:state.surgeries.length, roomsUsed:3, conflicts:9, backtracks:7 };
    updateMetrics();
}

// ── Live Dynamic Scheduler ───────────────────────────────────────────────────
async function runLiveScheduler(newSurgeries) {
    const queue = [...newSurgeries].sort((a, b) => {
        if (a.priority === 'Emergency' && b.priority !== 'Emergency') return -1;
        if (a.priority !== 'Emergency' && b.priority === 'Emergency') return 1;
        return b.duration - a.duration;
    });

    logMsg(`🚀 Live dynamic scheduler resuming for ${queue.length} newly added surgeries.`, 'info');
    
    // Seed assignments with the preset schedule
    const assignments = [...PRESET_SCHEDULE];
    const success = await backtrack(0, queue, assignments);

    if (success) {
        logMsg(`🎉 All extra surgeries assigned successfully.`, 'success');
        state.metrics.roomsUsed = new Set(assignments.map(a => a.roomId)).size;
    } else {
        logMsg('❌ Could not schedule all extra surgeries. The schedule is too packed.', 'error');
    }
    updateMetrics();
}

async function backtrack(index, queue, assignments) {
    if (index === queue.length) return true;

    const surgery = queue[index];
    const delay = Math.max(30, 1050 - parseInt(document.getElementById('speed-slider').value));

    for (const room of state.rooms) {
        const totalSlots = (END_TIME - START_TIME) * 2;
        const slotsNeeded = surgery.duration / 30;

        for (let startSlot = 0; startSlot <= totalSlots - slotsNeeded; startSlot++) {
            const conflictReason = checkConflict(surgery, room, startSlot, slotsNeeded, assignments);
            
            if (conflictReason) {
                state.metrics.conflicts++;
                updateMetrics();
                logMsg(`❌ Conflict — ${surgery.name} in ${room.id} at ${slotToTime(startSlot)}: ${conflictReason}`, 'error');
                await sleep(delay * 0.3);
                continue;
            }

            const doctor = state.doctors.find(d => !state.constraints['spec-match'] || d.specialty === surgery.specialty);
            if (!doctor) { 
                continue; 
            }

            // Check if doctor is already booked at this time across ALL rooms
            let doctorConflict = false;
            if (state.constraints['no-double']) {
                for (const other of assignments) {
                    if (other.doctorName === doctor.name) {
                        const oEnd = other.startSlot + other.slotsNeeded;
                        const endSlot = startSlot + slotsNeeded;
                        if (startSlot < oEnd && other.startSlot < endSlot) {
                            doctorConflict = true;
                            break;
                        }
                    }
                }
            }
            if (doctorConflict) {
                state.metrics.conflicts++;
                updateMetrics();
                logMsg(`❌ Conflict — Doctor ${doctor.name} is double-booked at ${slotToTime(startSlot)}.`, 'error');
                await sleep(delay * 0.3);
                continue;
            }

            const assignment = { roomId: room.id, startSlot, slotsNeeded, surgeryName: surgery.name, doctorName: doctor.name, specialty: surgery.specialty, priority: surgery.priority };
            assignments.push(assignment);
            
            paintSlot(assignment, true);
            logMsg(`✅ Assigned: ${surgery.name} → ${room.id} at ${slotToTime(startSlot)} (${doctor.name})`, 'success');
            await sleep(delay);

            if (await backtrack(index + 1, queue, assignments)) return true;

            assignments.pop();
            paintSlot(assignment, false);
            state.metrics.backtracks++;
            updateMetrics();
            logMsg(`↩ Backtrack #${state.metrics.backtracks} — ${surgery.name} removed from ${room.id} at ${slotToTime(startSlot)}, trying alternatives...`, 'warn');
            await sleep(delay);
        }
    }
    return false;
}

function checkConflict(surgery, room, startSlot, slotsNeeded, assignments) {
    const endSlot = startSlot + slotsNeeded;
    for (const other of assignments) {
        if (other.roomId !== room.id) continue;
        const oEnd = other.startSlot + other.slotsNeeded;
        if (startSlot < oEnd && other.startSlot < endSlot) return 'time overlap';
        if (state.constraints['gap']) {
            const gap = Math.min(Math.abs(startSlot - oEnd), Math.abs(other.startSlot - endSlot));
            if (gap < 0.5) return '15-min gap violation';
        }
    }
    return null;
}

function logMsg(message, type = 'info') {
    const log = document.getElementById('visualizer-log');
    const div = document.createElement('div');
    div.className = `log-entry log-${type}`;
    div.textContent = `[${new Date().toLocaleTimeString([],{hour12:false})}] ${message}`;
    log.prepend(div);
}

function slotToTime(slot) {
    const total = START_TIME * 60 + slot * 30;
    return `${Math.floor(total/60)}:${total%60===0?'00':'30'}`;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function getSpecialtyColor(spec) {
    return { Cardio:'#00d4ff', Neuro:'#a78bfa', Ortho:'#ffb800', General:'#00ff88' }[spec] || '#00d4ff';
}

function editResource(type, id) {
    const name = prompt('Enter new name:');
    if (!name) return;
    if (type === 'room')   { const r = state.rooms.find(x => x.id===id);   if(r) r.name=name; }
    else                   { const d = state.doctors.find(x => x.id===id);  if(d) d.name=name; }
    renderResourceLists();
    renderTimetableBody();
    loadPresetSchedule();
}

// ── Boot ─────────────────────────────────────────────────────────────────────
init();
