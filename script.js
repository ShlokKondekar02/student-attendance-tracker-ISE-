// ─── Student Data ────────────────────────────────────────────────────────────
let students = [
  { id: 1, name: "Aarav Sharma",  records: [1, 1, 1, 0, 1] },
  { id: 2, name: "Priya Patel",   records: [1, 1, 0, 1, 1] },
  { id: 3, name: "Rohan Mehta",   records: [0, 1, 1, 1, 0] },
  { id: 4, name: "Sneha Joshi",   records: [1, 0, 1, 1, 1] },
  { id: 5, name: "Vikram Iyer",   records: [1, 1, 1, 1, 1] },
  { id: 6, name: "Anjali Desai",  records: [0, 0, 1, 0, 1] },
  { id: 7, name: "Karan Gupta",   records: [1, 1, 0, 0, 1] },
  { id: 8, name: "Meera Nair",    records: [1, 1, 1, 1, 0] },
];

let nextId   = 9;
let todayMark = {}; // { studentId: 'present' | 'absent' }

// ─── Set Today's Date ────────────────────────────────────────────────────────
document.getElementById('date-label').textContent =
  new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });

// ─── Helper: Calculate Attendance % ─────────────────────────────────────────
// Combines past records with today's mark (if any) and returns a rounded %
function calcPct(records, todayStatus) {
  const all = [...records];
  if (todayStatus === 'present') all.push(1);
  else if (todayStatus === 'absent') all.push(0);
  if (all.length === 0) return null;
  return Math.round((all.filter(r => r === 1).length / all.length) * 100);
}

// ─── Helper: Progress Bar Color ──────────────────────────────────────────────
function barColor(p) {
  if (p === null) return '#d1d5db';
  if (p >= 75)    return '#16a34a';
  if (p >= 50)    return '#d97706';
  return '#dc2626';
}

// ─── Helper: Percentage Text Color ───────────────────────────────────────────
function textColor(p) {
  if (p === null) return '#9ca3af';
  if (p >= 75)    return '#15803d';
  if (p >= 50)    return '#b45309';
  return '#b91c1c';
}

// ─── Render Table ────────────────────────────────────────────────────────────
function render() {
  const tbody = document.getElementById('student-tbody');

  if (students.length === 0) {
    tbody.innerHTML =
      '<tr class="empty-row"><td colspan="6">No students yet. Add one above!</td></tr>';
    updateStats();
    return;
  }

  tbody.innerHTML = students.map((s, i) => {
    const status = todayMark[s.id];
    const p      = calcPct(s.records, status);
    const pStr   = p !== null ? p + '%' : '—';
    const bc     = barColor(p);
    const tc     = textColor(p);

    const statusBadge =
      status === 'present'
        ? '<span class="badge badge-present">Present</span>'
        : status === 'absent'
        ? '<span class="badge badge-absent">Absent</span>'
        : '<span class="badge badge-unmarked">Not marked</span>';

    const btnP = `act-btn p ${status === 'present' ? 'active-p' : ''}`;
    const btnA = `act-btn a ${status === 'absent'  ? 'active-a' : ''}`;

    return `
      <tr>
        <td style="color:#9ca3af;font-size:13px;">${i + 1}</td>
        <td style="font-weight:600;">${s.name}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="bar-wrap">
            <div class="bar-track">
              <div class="bar-fill" style="width:${p ?? 0}%; background:${bc};"></div>
            </div>
            <span class="bar-text" style="color:${tc};">${pStr}</span>
          </div>
        </td>
        <td>
          <div class="actions">
            <button class="${btnP}" onclick="mark(${s.id}, 'present')">Present</button>
            <button class="${btnA}" onclick="mark(${s.id}, 'absent')">Absent</button>
          </div>
        </td>
        <td>
          <button class="remove-btn" onclick="removeStudent(${s.id})" title="Remove">&times;</button>
        </td>
      </tr>`;
  }).join('');

  updateStats();
}

// ─── Update Summary Stats ─────────────────────────────────────────────────────
function updateStats() {
  const total   = students.length;
  const present = Object.values(todayMark).filter(v => v === 'present').length;
  const absent  = Object.values(todayMark).filter(v => v === 'absent').length;
  const marked  = present + absent;
  const overallPct = marked > 0
    ? Math.round((present / marked) * 100) + '%'
    : '—';

  document.getElementById('stat-total').textContent   = total;
  document.getElementById('stat-present').textContent = present;
  document.getElementById('stat-absent').textContent  = absent;
  document.getElementById('stat-pct').textContent     = overallPct;
}

// ─── Mark a Student ───────────────────────────────────────────────────────────
// Clicking the same button again un-marks the student
function mark(id, status) {
  if (todayMark[id] === status) delete todayMark[id];
  else todayMark[id] = status;
  render();
}

// ─── Mark All Students ────────────────────────────────────────────────────────
function markAll(status) {
  students.forEach(s => { todayMark[s.id] = status; });
  render();
}

// ─── Add a New Student ────────────────────────────────────────────────────────
function addStudent() {
  const input = document.getElementById('name-input');
  const name  = input.value.trim();
  if (!name) { input.focus(); return; }
  students.push({ id: nextId++, name, records: [] });
  input.value = '';
  input.focus();
  render();
}

// ─── Remove a Student ─────────────────────────────────────────────────────────
function removeStudent(id) {
  students = students.filter(s => s.id !== id);
  delete todayMark[id];
  render();
}

// ─── Enter Key to Add Student ─────────────────────────────────────────────────
document.getElementById('name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addStudent();
});

// ─── Initial Render ───────────────────────────────────────────────────────────
render();
