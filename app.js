const STORAGE_KEY = "simple_todo_tasks_v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const taskCount = document.getElementById("task-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function render() {
  const filtered = getFilteredTasks();
  list.innerHTML = "";

  filtered.forEach((task) => {
    const item = document.createElement("li");
    item.className = `todo-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    item.appendChild(checkbox);

    if (editingId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "todo-edit-input";
      editInput.value = task.text;
      editInput.maxLength = 200;

      const commit = () => finishEdit(task.id, editInput.value);
      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          commit();
        } else if (event.key === "Escape") {
          editingId = null;
          render();
        }
      });
      editInput.addEventListener("blur", commit);

      item.appendChild(editInput);
      queueMicrotask(() => {
        editInput.focus();
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
      });
    } else {
      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = task.text;
      span.addEventListener("dblclick", () => startEdit(task.id));
      item.appendChild(span);
    }

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    if (editingId !== task.id) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-icon";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", `Edit "${task.text}"`);
      editBtn.addEventListener("click", () => startEdit(task.id));
      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-icon delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));
    actions.appendChild(deleteBtn);

    item.appendChild(actions);
    list.appendChild(item);
  });

  emptyState.classList.toggle("hidden", filtered.length > 0);
  if (filtered.length === 0) {
    if (currentFilter === "active" && tasks.length > 0) {
      emptyState.textContent = "All tasks are completed!";
    } else if (currentFilter === "completed" && tasks.length > 0) {
      emptyState.textContent = "No completed tasks yet.";
    } else {
      emptyState.textContent = "No tasks here yet. Add one above to get started!";
    }
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${remaining} ${remaining === 1 ? "item" : "items"} left`;

  const completedCount = tasks.length - remaining;
  clearCompletedBtn.disabled = completedCount === 0;
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  tasks.unshift({
    id: generateId(),
    text: trimmed,
    completed: false,
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function startEdit(id) {
  editingId = id;
  render();
}

function finishEdit(id, newText) {
  if (editingId !== id) return;
  const trimmed = newText.trim();
  editingId = null;
  if (trimmed) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, text: trimmed } : task
    );
    saveTasks();
  }
  render();
}

function deleteTask(id) {
  if (editingId === id) {
    editingId = null;
  }
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(input.value);
  input.value = "";
  input.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

render();
