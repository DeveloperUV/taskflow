/* TaskFlow — application logic (vanilla JavaScript) */
"use strict";

const STORAGE_KEY = "taskflow.tasks.v1";
const THEME_KEY = "taskflow.theme.v1";

const starterTasks = [
  { id: "demo-1", title: "Map out the week ahead", priority: "high", project: "Work", dueDate: "", completed: false, createdAt: Date.now() - 3000 },
  { id: "demo-2", title: "Review JavaScript fundamentals", priority: "high", project: "Learning", dueDate: "", completed: false, createdAt: Date.now() - 2000 },
  { id: "demo-3", title: "Organise personal workspace", priority: "medium", project: "Personal", dueDate: "", completed: true, createdAt: Date.now() - 1000 },
  { id: "demo-4", title: "Build a responsive dashboard", priority: "medium", project: "Learning", dueDate: "", completed: false, createdAt: Date.now() }
];

// Application state: one source of truth for the task list and current view.
let tasks = loadTasks();
let activeProject = "all";
let activeView = "all";
let toastTimer;

const elements = {
  total: document.querySelector("#total-tasks"),
  completed: document.querySelector("#completed-tasks"),
  pending: document.querySelector("#pending-tasks"),
  percentage: document.querySelector("#progress-percentage"),
  progressBar: document.querySelector("#progress-bar"),
  list: document.querySelector("#task-list"),
  search: document.querySelector("#task-search"),
  filter: document.querySelector("#task-filter"),
  sort: document.querySelector("#task-sort"),
  count: document.querySelector("#visible-task-count"),
  navCount: document.querySelector("#nav-task-count"),
  modal: document.querySelector("#task-modal"),
  form: document.querySelector("#task-form"),
  title: document.querySelector("#task-title"),
  id: document.querySelector("#task-id"),
  priority: document.querySelector("#task-priority"),
  project: document.querySelector("#task-project"),
  due: document.querySelector("#task-due"),
  modalTitle: document.querySelector("#modal-title"),
  saveButton: document.querySelector("#save-task-btn"),
  toast: document.querySelector("#toast")
};

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [...starterTasks];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [...starterTasks];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks:", error);
    showToast("Could not save changes in this browser.");
  }
}

function createId() {
  return window.crypto?.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  elements.total.textContent = total;
  elements.completed.textContent = completed;
  elements.pending.textContent = pending;
  elements.percentage.textContent = percentage;
  elements.progressBar.style.width = `${percentage}%`;
  elements.navCount.textContent = total;
}

function getVisibleTasks() {
  const query = elements.search.value.trim().toLowerCase();
  const filter = elements.filter.value;

  let result = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(query);
    const matchesProject = activeProject === "all" || task.project === activeProject;
    const matchesView =
      activeView === "today" ? (!task.completed && task.dueDate === getTodayString()) :
      activeView === "important" ? task.priority === "high" :
      true;
    const matchesFilter =
      filter === "pending" ? !task.completed :
      filter === "completed" ? task.completed :
      filter === "high" ? task.priority === "high" :
      true;

    return matchesSearch && matchesProject && matchesView && matchesFilter;
  });

  const sort = elements.sort.value;
  result.sort((a, b) => {
    if (sort === "oldest") return a.createdAt - b.createdAt;
    if (sort === "priority") {
      const rank = { high: 3, medium: 2, low: 1 };
      return rank[b.priority] - rank[a.priority];
    }
    if (sort === "alphabetical") return a.title.localeCompare(b.title);
    return b.createdAt - a.createdAt;
  });
  return result;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  elements.count.textContent = visibleTasks.length;
  elements.list.replaceChildren();

  if (visibleTasks.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("div");
    icon.className = "empty-icon";
    icon.textContent = "✓";
    const heading = document.createElement("strong");
    heading.textContent = tasks.length === 0 ? "Your task list is clear" : "No tasks found";
    const message = document.createElement("p");
    message.textContent = tasks.length === 0 ? "Add a task to start building your momentum." : "Try changing your search or filters.";
    empty.append(icon, heading, message);
    elements.list.append(empty);
    return;
  }

  visibleTasks.forEach(task => {
    const row = document.createElement("article");
    row.className = `task-row${task.completed ? " is-completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const project = document.createElement("span");
    project.className = "task-project";
    project.textContent = task.project;
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority} priority`;
    meta.append(project, priority);

    if (task.dueDate) {
      const due = document.createElement("span");
      due.textContent = `Due ${formatDate(task.dueDate)}`;
      meta.append(due);
    }
    main.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    const edit = document.createElement("button");
    edit.className = "task-action";
    edit.type = "button";
    edit.textContent = "✎";
    edit.title = "Edit task";
    edit.setAttribute("aria-label", `Edit ${task.title}`);
    edit.addEventListener("click", () => openEditModal(task.id));

    const remove = document.createElement("button");
    remove.className = "task-action delete";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Delete task";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", () => deleteTask(task.id));
    actions.append(edit, remove);

    row.append(checkbox, main, actions);
    elements.list.append(row);
  });
}

function render() {
  updateDashboard();
  renderTasks();
}

function addTask(taskData) {
  const newTask = {
    id: createId(),
    title: taskData.title,
    priority: taskData.priority,
    project: taskData.project,
    dueDate: taskData.dueDate,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(newTask);
  saveTasks();
  render();
  showToast("Task created successfully.");
}

function updateTask(id, taskData) {
  tasks = tasks.map(task => task.id === id ? { ...task, ...taskData } : task);
  saveTasks();
  render();
  showToast("Task updated.");
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
  showToast("Task status updated.");
}

function deleteTask(id) {
  const taskToDelete = tasks.find(task => task.id === id);
  if (!taskToDelete) return;
  if (!window.confirm(`Delete "${taskToDelete.title}"?`)) return;
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
  showToast("Task deleted.");
}

function openModal() {
  elements.form.reset();
  elements.id.value = "";
  elements.modalTitle.textContent = "Create a task";
  elements.saveButton.textContent = "Create task";
  elements.modal.classList.add("open");
  elements.modal.setAttribute("aria-hidden", "false");
  window.setTimeout(() => elements.title.focus(), 50);
}

function openEditModal(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  elements.form.reset();
  elements.id.value = task.id;
  elements.title.value = task.title;
  elements.priority.value = task.priority;
  elements.project.value = task.project;
  elements.due.value = task.dueDate;
  elements.modalTitle.textContent = "Edit task";
  elements.saveButton.textContent = "Save changes";
  elements.modal.classList.add("open");
  elements.modal.setAttribute("aria-hidden", "false");
  elements.title.focus();
}

function closeModal() {
  elements.modal.classList.remove("open");
  elements.modal.setAttribute("aria-hidden", "true");
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(`${dateString}T00:00:00`));
}

function getTodayString() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function setActiveProject(project) {
  activeProject = project;
  document.querySelectorAll(".project-link").forEach(button => {
    button.classList.toggle("active", button.dataset.project === project);
  });
  renderTasks();
  document.querySelector("#page-breadcrumb").textContent = project === "all" ? "Overview" : project;
}

function addProject() {
  const name = window.prompt("Enter a project name:");
  if (!name || !name.trim()) return;
  const cleanName = name.trim().slice(0, 24);
  const exists = [...document.querySelectorAll(".project-link")].some(button => button.dataset.project.toLowerCase() === cleanName.toLowerCase());
  if (exists) {
    showToast("That project already exists.");
    return;
  }
  const button = document.createElement("button");
  button.className = "project-link";
  button.dataset.project = cleanName;
  const dot = document.createElement("span");
  dot.className = "project-dot";
  dot.style.background = "#9b8cf3";
  button.append(dot, document.createTextNode(cleanName));
  button.addEventListener("click", () => setActiveProject(cleanName));
  document.querySelector("#project-nav").append(button);
  elements.project.add(new Option(cleanName, cleanName));
  setActiveProject(cleanName);
  showToast(`Project "${cleanName}" added.`);
}

// Event listeners keep user interactions separate from the functions that update data.
document.querySelector("#open-task-modal").addEventListener("click", openModal);
document.querySelector("#close-task-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-task").addEventListener("click", closeModal);
elements.modal.addEventListener("click", event => {
  if (event.target === elements.modal) closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

elements.form.addEventListener("submit", event => {
  event.preventDefault();
  const taskData = {
    title: elements.title.value.trim(),
    priority: elements.priority.value,
    project: elements.project.value,
    dueDate: elements.due.value
  };
  if (!taskData.title) return;
  if (elements.id.value) updateTask(elements.id.value, taskData);
  else addTask(taskData);
  closeModal();
});

elements.search.addEventListener("input", renderTasks);
elements.filter.addEventListener("change", renderTasks);
elements.sort.addEventListener("change", renderTasks);

document.querySelectorAll(".project-link").forEach(button => {
  button.addEventListener("click", () => setActiveProject(button.dataset.project));
});
document.querySelectorAll(".nav-link[data-view]").forEach(link => {
  link.addEventListener("click", () => {
    activeView = link.dataset.view;
    activeProject = "all";
    document.querySelectorAll(".project-link").forEach(button => button.classList.toggle("active", button.dataset.project === "all"));
    document.querySelectorAll(".nav-link[data-view]").forEach(item => item.classList.toggle("active", item === link));
    document.querySelector("#page-breadcrumb").textContent = link.textContent.trim();
    renderTasks();
  });
});

document.querySelector("#clear-completed").addEventListener("click", () => {
  const completedCount = tasks.filter(task => task.completed).length;
  if (completedCount === 0) {
    showToast("There are no completed tasks to clear.");
    return;
  }
  if (!window.confirm(`Remove ${completedCount} completed task(s)?`)) return;
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
  showToast("Completed tasks cleared.");
});

document.querySelector("#add-project-btn").addEventListener("click", addProject);

document.querySelector("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem(THEME_KEY) === "dark") document.body.classList.add("dark");

document.querySelector("#mobile-menu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("mobile-open");
});

document.querySelector("#current-date").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
}).format(new Date());

render();
