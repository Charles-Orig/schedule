const TIME_ZONE = "Asia/Manila";

const schedule = {
  Monday: [
    { subject: "Data Structures and Algorithms", start: 480, end: 600, time: "8:00 AM – 10:00 AM", room: "B3106", classNo: "23146 / BSIT301A", instructor: "Martinez, Timothy A." },
    { subject: "Human-Computer Interaction", start: 600, end: 720, time: "10:00 AM – 12:00 PM", room: "B3106", classNo: "23172 / BSIT301A", instructor: "Reuta, Meljoi" }
  ],
  Tuesday: [
    { subject: "Data Structures and Algorithms", start: 660, end: 840, time: "11:00 AM – 2:00 PM", room: "COMPL2", classNo: "23146 / BSIT301A", instructor: "Martinez, Timothy A." },
    { subject: "Readings in Philippine History", start: 900, end: 1080, time: "3:00 PM – 6:00 PM", room: "B3104", classNo: "23191 / BSIT301A", instructor: "Devilla, Jocelle" }
  ],
  Wednesday: [
    { subject: "Human-Computer Interaction", start: 480, end: 660, time: "8:00 AM – 11:00 AM", room: "COMPL2", classNo: "23172 / BSIT301A", instructor: "Reuta, Meljoi" },
    { subject: "Platform Technology (Operating Systems)", start: 720, end: 840, time: "12:00 PM – 2:00 PM", room: "B3106", classNo: "23164 / BSIT301A", instructor: "Penalba, Jomel M." },
    { subject: "Object-Oriented Programming", start: 840, end: 960, time: "2:00 PM – 4:00 PM", room: "B3106", classNo: "23204 / BSIT301A", instructor: "Penalba, Jomel M." }
  ],
  Thursday: [
    { subject: "Platform Technology (Operating Systems)", start: 720, end: 900, time: "12:00 PM – 3:00 PM", room: "COMPL2", classNo: "23164 / BSIT301A", instructor: "Penalba, Jomel M." },
    { subject: "Rizal's Life and Works", start: 900, end: 1080, time: "3:00 PM – 6:00 PM", room: "B3104", classNo: "23183 / BSIT301A", instructor: "Carreon, Jenifer" }
  ],
  Friday: [
    { subject: "Principles of Communication", start: 540, end: 720, time: "9:00 AM – 12:00 PM", room: "B3106", classNo: "23173 / BSIT301A", instructor: "Chavez, Jeffrey" },
    { subject: "Object-Oriented Programming", start: 720, end: 900, time: "12:00 PM – 3:00 PM", room: "COMPL3", classNo: "23204 / BSIT301A", instructor: "Penalba, Jomel M." }
  ],
  Saturday: [
    { subject: "P.E. / PATHFIT 3: Individual-Dual Sports", start: 480, end: 600, time: "8:00 AM – 10:00 AM", room: "GYM2", classNo: "23178 / BSIT301A", instructor: "Postrero, Mia A." }
  ],
  Sunday: []
};

const dayOrder = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const shortDay = { Sunday: "Sun", Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri", Saturday: "Sat" };

const $ = (id) => document.getElementById(id);

const liveTime = $("liveTime");
const liveDate = $("liveDate");
const liveClassCard = $("liveClassCard");
const glanceTitle = $("glanceTitle");
const glanceTimeline = $("glanceTimeline");
const classCountPill = $("classCountPill");
const dayTabs = $("dayTabs");
const scheduleList = $("scheduleList");
const selectedDateLabel = $("selectedDateLabel");
const todayBtn = $("todayBtn");
const calendarMonth = $("calendarMonth");
const calendarGrid = $("calendarGrid");
const prevMonth = $("prevMonth");
const nextMonth = $("nextMonth");
const noteInput = $("noteInput");
const charCount = $("charCount");
const addNoteBtn = $("addNoteBtn");
const notesList = $("notesList");
const noteCount = $("noteCount");
const weekBars = $("weekBars");
const installBtn = $("installBtn");
const installHelpBtn = $("installHelpBtn");
const installDialog = $("installDialog");
const closeInstallDialog = $("closeInstallDialog");
const toast = $("toast");

let deferredInstallPrompt = null;
let toastTimer = null;
let selectedISO = getManilaDateParts().iso;
let calendarView = { year: getManilaDateParts().year, month: getManilaDateParts().month - 1 };
let notes = loadNotes();

// Keep expanded class cards open even while the live clock updates.
const expandedClassCards = new Set();
let lastScheduleMinuteKey = "";
let lastCalendarDateKey = "";

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function getManilaDateParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const map = {};
  for (const part of parts) map[part.type] = part.value;
  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  return {
    year, month, day,
    weekday: map.weekday,
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  };
}

function weekdayFromISO(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return dayOrder[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function prettyDate(iso, options = {}) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC",
    weekday: options.weekday === false ? undefined : "long",
    month: "long",
    day: "numeric",
    year: options.year ? "numeric" : undefined
  }).format(date);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function formatCountdown(minutes) {
  if (minutes <= 0) return "now";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

function getStatus(item, minutesNow) {
  if (minutesNow >= item.end) return "done";
  if (minutesNow >= item.start && minutesNow < item.end) return "now";
  return "later";
}

function updateLiveClock() {
  const now = getManilaDateParts();

  liveTime.textContent = new Intl.DateTimeFormat("en-PH", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).format(new Date());

  liveDate.textContent = new Intl.DateTimeFormat("en-PH", {
    timeZone: TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date());

  renderLiveClass(now);
  renderGlance(now);

  // Only refresh today's schedule when the MINUTE changes.
  // Previously it rebuilt every second, which instantly closed expanded cards.
  const minuteKey = `${now.iso}-${now.hour}-${now.minute}`;
  if (selectedISO === now.iso && minuteKey !== lastScheduleMinuteKey) {
    lastScheduleMinuteKey = minuteKey;
    renderSchedule();
  }

  // Only refresh the calendar when the DATE changes.
  if (now.iso !== lastCalendarDateKey) {
    lastCalendarDateKey = now.iso;
    if (calendarView.year === now.year && calendarView.month === now.month - 1) {
      renderCalendar();
    }
  }
}

function renderLiveClass(now) {
  const classes = schedule[now.weekday] || [];
  const minutesNow = now.hour * 60 + now.minute;
  const current = classes.find(item => minutesNow >= item.start && minutesNow < item.end);
  const next = classes.find(item => item.start > minutesNow);

  if (current) {
    const total = current.end - current.start;
    const elapsed = minutesNow - current.start;
    const percent = Math.max(0, Math.min(100, (elapsed / total) * 100));
    liveClassCard.innerHTML = `
      <div class="section-title-row">
        <div>
          <p class="eyebrow">Happening now</p>
          <h2 class="live-subject">${escapeHtml(current.subject)}</h2>
        </div>
        <span class="status-pill now">Ends in ${formatCountdown(current.end - minutesNow)}</span>
      </div>
      <div class="live-meta">
        <span>🕒 ${escapeHtml(current.time)}</span>
        <span>📍 ${escapeHtml(current.room)}</span>
      </div>
      <div class="progress-track" aria-label="Class progress">
        <div class="progress-bar" style="width:${percent.toFixed(1)}%"></div>
      </div>
    `;
    return;
  }

  if (next) {
    liveClassCard.innerHTML = `
      <div class="section-title-row">
        <div>
          <p class="eyebrow">Next class</p>
          <h2 class="live-subject">${escapeHtml(next.subject)}</h2>
        </div>
        <span class="status-pill later">Starts in ${formatCountdown(next.start - minutesNow)}</span>
      </div>
      <div class="live-meta">
        <span>🕒 ${escapeHtml(next.time)}</span>
        <span>📍 ${escapeHtml(next.room)}</span>
      </div>
    `;
    return;
  }

  if (classes.length) {
    liveClassCard.innerHTML = `
      <p class="eyebrow">Classes finished</p>
      <h2 class="live-subject">Done for today 🌿</h2>
      <p class="muted">No more scheduled classes today.</p>
    `;
  } else {
    liveClassCard.innerHTML = `
      <p class="eyebrow">No classes today</p>
      <h2 class="live-subject">A clear day 🌷</h2>
      <p class="muted">Nothing on the college schedule today.</p>
    `;
  }
}

function renderGlance(now = getManilaDateParts()) {
  const classes = schedule[now.weekday] || [];
  const minutesNow = now.hour * 60 + now.minute;
  glanceTitle.textContent = `${now.weekday}'s timeline`;
  classCountPill.textContent = `${classes.length} class${classes.length === 1 ? "" : "es"}`;

  if (!classes.length) {
    glanceTimeline.innerHTML = `<div class="empty-state"><div class="empty-emoji">🌿</div><strong>No classes today</strong></div>`;
    return;
  }

  glanceTimeline.innerHTML = classes.map(item => {
    const status = getStatus(item, minutesNow);
    return `
      <div class="glance-item ${status}">
        <span class="glance-time">${escapeHtml(item.time.split(" – ")[0])}</span>
        <span class="timeline-dot"></span>
        <span class="glance-subject">${escapeHtml(item.subject)}</span>
      </div>
    `;
  }).join("");
}

function renderDayTabs() {
  const today = getManilaDateParts();
  const selectedDay = weekdayFromISO(selectedISO);
  dayTabs.innerHTML = "";

  ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].forEach(day => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `day-tab${day === selectedDay ? " active" : ""}${day === today.weekday ? " today" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(day === selectedDay));
    const count = (schedule[day] || []).length;
    btn.innerHTML = `${shortDay[day]}<span>${count ? count + (count === 1 ? " class" : " classes") : "free"}</span>`;
    btn.addEventListener("click", () => selectNearestDay(day));
    dayTabs.appendChild(btn);
  });
}

function selectNearestDay(targetDay) {
  const [year, month, day] = selectedISO.split("-").map(Number);
  const base = new Date(Date.UTC(year, month - 1, day));
  const currentIndex = base.getUTCDay();
  const targetIndex = dayOrder.indexOf(targetDay);
  let delta = targetIndex - currentIndex;
  if (delta > 3) delta -= 7;
  if (delta < -3) delta += 7;
  base.setUTCDate(base.getUTCDate() + delta);
  selectedISO = base.toISOString().slice(0,10);
  calendarView = { year: base.getUTCFullYear(), month: base.getUTCMonth() };
  renderAll();
}

function renderSchedule() {
  const selectedDay = weekdayFromISO(selectedISO);
  const classes = schedule[selectedDay] || [];
  const now = getManilaDateParts();
  const isToday = selectedISO === now.iso;
  const minutesNow = now.hour * 60 + now.minute;

  selectedDateLabel.textContent = prettyDate(selectedISO);
  scheduleList.innerHTML = "";

  if (!classes.length) {
    scheduleList.innerHTML = `
      <div class="empty-state">
        <div class="empty-emoji">🌷</div>
        <h3>No classes on ${selectedDay}</h3>
        <p class="muted">This day is completely clear on the schedule.</p>
      </div>
    `;
    return;
  }

  classes.forEach(item => {
    const status = isToday ? getStatus(item, minutesNow) : "later";
    const statusText = status === "now" ? "Happening now" : status === "done" ? "Finished" : "Scheduled";

    const cardKey = `${selectedISO}|${item.subject}|${item.start}`;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "class-card";
    card.setAttribute("aria-expanded", String(expandedClassCards.has(cardKey)));
    card.innerHTML = `
      <div class="class-card-main">
        <div class="class-time-block">
          <strong>${escapeHtml(item.time)}</strong>
          <span>${escapeHtml(item.room)}</span>
        </div>
        <div class="class-card-title">
          <h3>${escapeHtml(item.subject)}</h3>
          <p>${escapeHtml(item.instructor)}</p>
        </div>
        <div>
          <span class="status-pill ${status}">${statusText}</span>
          <span class="expand-icon" aria-hidden="true">+</span>
        </div>
      </div>
      <div class="class-details">
        <div class="detail-box"><span>Room</span><strong>${escapeHtml(item.room)}</strong></div>
        <div class="detail-box"><span>Class / Section</span><strong>${escapeHtml(item.classNo)}</strong></div>
        <div class="detail-box"><span>Instructor</span><strong>${escapeHtml(item.instructor)}</strong></div>
      </div>
    `;
    card.addEventListener("click", () => {
      const expanded = card.getAttribute("aria-expanded") === "true";
      const nextExpanded = !expanded;
      card.setAttribute("aria-expanded", String(nextExpanded));

      if (nextExpanded) {
        expandedClassCards.add(cardKey);
      } else {
        expandedClassCards.delete(cardKey);
      }
    });
    scheduleList.appendChild(card);
  });
}

function renderCalendar() {
  const { year, month } = calendarView;
  const monthDate = new Date(Date.UTC(year, month, 1, 12));
  calendarMonth.textContent = new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC", month: "long", year: "numeric"
  }).format(monthDate);

  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const today = getManilaDateParts();

  calendarGrid.innerHTML = "";

  for (let cell = 0; cell < 42; cell++) {
    let cellYear = year, cellMonth = month, cellDay, outside = false;

    if (cell < firstDay) {
      outside = true;
      cellMonth = month - 1;
      if (cellMonth < 0) { cellMonth = 11; cellYear--; }
      cellDay = prevMonthDays - firstDay + cell + 1;
    } else if (cell >= firstDay + daysInMonth) {
      outside = true;
      cellMonth = month + 1;
      if (cellMonth > 11) { cellMonth = 0; cellYear++; }
      cellDay = cell - (firstDay + daysInMonth) + 1;
    } else {
      cellDay = cell - firstDay + 1;
    }

    const iso = `${cellYear}-${String(cellMonth + 1).padStart(2,"0")}-${String(cellDay).padStart(2,"0")}`;
    const weekday = weekdayFromISO(iso);
    const hasClasses = (schedule[weekday] || []).length > 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `calendar-day${outside ? " outside" : ""}${iso === selectedISO ? " selected" : ""}${iso === today.iso ? " today" : ""}${hasClasses ? " has-classes" : ""}`;
    btn.textContent = cellDay;
    btn.setAttribute("aria-label", `${prettyDate(iso, {year:true})}${hasClasses ? ", class day" : ", no classes"}`);

    btn.addEventListener("click", () => {
      selectedISO = iso;
      calendarView = { year: cellYear, month: cellMonth };
      renderAll();
      document.querySelector(".schedule-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    calendarGrid.appendChild(btn);
  }
}

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem("crishaScheduleNotes") || "[]");
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem("crishaScheduleNotes", JSON.stringify(notes));
}

function renderNotes() {
  noteCount.textContent = `${notes.length} note${notes.length === 1 ? "" : "s"}`;

  if (!notes.length) {
    notesList.innerHTML = `<div class="empty-state"><div class="empty-emoji">📝</div><strong>No notes yet</strong><p class="muted">Add anything you do not want to forget.</p></div>`;
    return;
  }

  notesList.innerHTML = "";
  notes.forEach(note => {
    const item = document.createElement("div");
    item.className = "note-item";
    const created = new Intl.DateTimeFormat("en-PH", {
      timeZone: TIME_ZONE, month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
    }).format(new Date(note.createdAt));
    item.innerHTML = `
      <div>
        <p>${escapeHtml(note.text)}</p>
        <time>${escapeHtml(created)}</time>
      </div>
      <button class="delete-note" type="button" aria-label="Delete note">✕</button>
    `;
    item.querySelector(".delete-note").addEventListener("click", () => {
      notes = notes.filter(n => n.id !== note.id);
      saveNotes();
      renderNotes();
      showToast("Note removed");
    });
    notesList.appendChild(item);
  });
}

function addNote() {
  const text = noteInput.value.trim();
  if (!text) {
    showToast("Write a note first");
    noteInput.focus();
    return;
  }

  notes.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    createdAt: new Date().toISOString()
  });

  saveNotes();
  noteInput.value = "";
  charCount.textContent = "0 / 220";
  renderNotes();
  showToast("Note saved");
}

function renderWeekBars() {
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const totals = days.map(day => (schedule[day] || []).reduce((sum, item) => sum + (item.end - item.start), 0));
  const max = Math.max(...totals, 1);

  weekBars.innerHTML = days.map((day, i) => {
    const hours = totals[i] / 60;
    const pct = (totals[i] / max) * 100;
    return `
      <button class="week-row" type="button" data-day="${day}">
        <strong>${shortDay[day]}</strong>
        <span class="week-track"><span class="week-fill" style="display:block;width:${pct}%"></span></span>
        <span class="week-hours">${hours ? `${hours}h` : "Free"}</span>
      </button>
    `;
  }).join("");

  weekBars.querySelectorAll(".week-row").forEach(row => {
    row.addEventListener("click", () => {
      selectNearestDay(row.dataset.day);
      document.querySelector(".schedule-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderAll() {
  renderDayTabs();
  renderSchedule();
  renderCalendar();
  renderNotes();
  renderWeekBars();
}

todayBtn.addEventListener("click", () => {
  const today = getManilaDateParts();
  selectedISO = today.iso;
  calendarView = { year: today.year, month: today.month - 1 };
  renderAll();
  document.querySelector(".schedule-section").scrollIntoView({ behavior: "smooth", block: "start" });
});

prevMonth.addEventListener("click", () => {
  calendarView.month--;
  if (calendarView.month < 0) {
    calendarView.month = 11;
    calendarView.year--;
  }
  renderCalendar();
});

nextMonth.addEventListener("click", () => {
  calendarView.month++;
  if (calendarView.month > 11) {
    calendarView.month = 0;
    calendarView.year++;
  }
  renderCalendar();
});

noteInput.addEventListener("input", () => {
  charCount.textContent = `${noteInput.value.length} / 220`;
});

noteInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") addNote();
});

addNoteBtn.addEventListener("click", addNote);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.style.display = "";
});

installBtn.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  } else {
    installDialog.showModal();
  }
});

installHelpBtn.addEventListener("click", () => installDialog.showModal());
closeInstallDialog.addEventListener("click", () => installDialog.close());
installDialog.addEventListener("click", (event) => {
  if (event.target === installDialog) installDialog.close();
});

window.addEventListener("appinstalled", () => {
  installBtn.style.display = "none";
  showToast("App installed 🌷");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

renderAll();
updateLiveClock();
setInterval(updateLiveClock, 1000);
