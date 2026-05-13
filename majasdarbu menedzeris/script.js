let homeworks = JSON.parse(localStorage.getItem("homeworks")) || [];

const priorityNames = {
  low: "Zema",
  medium: "Vidēja",
  high: "Augsta"
};

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeBtn").textContent = isDark
    ? "☀️ Gaišais režīms"
    : "🌙 Tumšais režīms";

  localStorage.setItem("theme", isDark ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  document.getElementById("themeBtn").textContent = "☀️ Gaišais režīms";
}

function saveHomeworks() {
  localStorage.setItem("homeworks", JSON.stringify(homeworks));
}

function updateStats() {
  document.getElementById("totalCount").textContent = homeworks.length;
  document.getElementById("activeCount").textContent =
    homeworks.filter(hw => !hw.done).length;
  document.getElementById("doneCount").textContent =
    homeworks.filter(hw => hw.done).length;
}

function addHomework() {
  const subject = document.getElementById("subjectInput").value.trim();
  const task = document.getElementById("taskInput").value.trim();
  const date = document.getElementById("dateInput").value;
  const priority = document.getElementById("priorityInput").value;

  if (!subject || !task || !date) {
    alert("Lūdzu aizpildi visus laukus!");
    return;
  }

  homeworks.push({
    subject,
    task,
    date,
    priority,
    done: false,
    createdAt: new Date().toISOString()
  });

  saveHomeworks();
  showHomeworks();

  document.getElementById("subjectInput").value = "";
  document.getElementById("taskInput").value = "";
  document.getElementById("dateInput").value = "";
  document.getElementById("priorityInput").value = "low";
}

function showHomeworks() {
  const list = document.getElementById("homeworkList");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("filterInput").value;

  let filtered = homeworks.filter(hw => {
    const matchesSearch =
      hw.subject.toLowerCase().includes(search) ||
      hw.task.toLowerCase().includes(search);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !hw.done) ||
      (filter === "done" && hw.done) ||
      (filter === "high" && hw.priority === "high");

    return matchesSearch && matchesFilter;
  });

  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty">Nav atrastu mājasdarbu.</div>`;
    updateStats();
    return;
  }

  filtered.forEach(hw => {
    const realIndex = homeworks.indexOf(hw);

    const card = document.createElement("article");
    card.className = `card ${hw.priority} ${hw.done ? "done" : ""}`;

    card.innerHTML = `
      <div class="card-top">
        <h3>${escapeHTML(hw.subject)}</h3>
        <span class="badge">${priorityNames[hw.priority]} prioritāte</span>
      </div>

      <p class="task">${escapeHTML(hw.task)}</p>
      <p class="meta">📅 Termiņš: ${formatDate(hw.date)}</p>

      <div class="actions">
        <button class="done-btn" onclick="toggleDone(${realIndex})">
          ${hw.done ? "Atcelt" : "Izpildīts"}
        </button>
        <button class="delete-btn" onclick="deleteHomework(${realIndex})">
          Dzēst
        </button>
      </div>
    `;

    list.appendChild(card);
  });

  updateStats();
}

function toggleDone(index) {
  homeworks[index].done = !homeworks[index].done;
  saveHomeworks();
  showHomeworks();
}

function deleteHomework(index) {
  if (confirm("Vai tiešām dzēst šo mājasdarbu?")) {
    homeworks.splice(index, 1);
    saveHomeworks();
    showHomeworks();
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("lv-LV", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, function(symbol) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[symbol];
  });
}

showHomeworks();
