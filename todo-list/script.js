/* =========================================================
   Ledger — script.js
   -----------------------------------------------------------
   This file implements every requirement of the to-do app:
   Create / Read / Update / Delete, Local Storage persistence,
   live search, and task completion.

   JS concepts used throughout, with notes:
   - `const` for values that are never reassigned (DOM refs,
     the STORAGE_KEY string).
   - `let` for values that change over time (currentEditId,
     the search query).
   - Arrays + Objects: `tasks` is an array of task objects,
     each shaped like { id, text, completed }.
   - Array methods: push() to add, filter() to remove/search,
     find() to look up a single task, forEach() to render.
   - Template literals to build HTML strings.
   - localStorage + JSON.stringify()/JSON.parse() to persist
     data between page loads.
   ========================================================= */

// ---------- Constants & state ----------
const STORAGE_KEY = "ledger.tasks";

// `tasks` is the single source of truth: an array of objects.
// Example shape: { id: "1699999999999", text: "Learn JavaScript", completed: false }
let tasks = [];

// Tracks which task (if any) is currently being edited inline.
let editingTaskId = null;

// Tracks the current search query so renderTasks() knows how to filter.
let searchQuery = "";

// ---------- DOM element references ----------
// document.getElementById() grabs the exact elements we defined in index.html.
const addForm = document.getElementById("addForm");
const taskInput = document.getElementById("taskInput");
const inputError = document.getElementById("inputError");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskCount = document.getElementById("taskCount");

// =========================================================
// Local Storage: saveTasks() / loadTasks()
// =========================================================

/**
 * saveTasks()
 * Persists the current `tasks` array to Local Storage.
 * JSON.stringify() turns the JS array/objects into a string,
 * because Local Storage can only store strings.
 */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * loadTasks()
 * Reads the saved string from Local Storage and turns it back
 * into a real JS array with JSON.parse(). If nothing has been
 * saved yet (first visit), it falls back to an empty array.
 */
function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  tasks = saved ? JSON.parse(saved) : [];
}

// =========================================================
// Create: addTask()
// =========================================================

function addTask(rawText) {
  const text = rawText.trim();

  // Reject empty tasks — this covers the "adding an empty task" test case.
  if (text === "") {
    inputError.hidden = false;
    return;
  }
  inputError.hidden = true;

  // Build a new task object and push() it into the array.
  const newTask = {
    id: Date.now().toString(), // simple unique id based on timestamp
    text: text,
    completed: false,
  };
  tasks.push(newTask);

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

// =========================================================
// Update: toggleTask() and editTask()
// =========================================================

/**
 * toggleTask(id)
 * Flips a task's completed status on or off.
 * find() locates the exact task object by id so we can mutate it directly.
 */
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

/**
 * beginEditTask(id)
 * Puts a single task into "editing mode" by remembering its id,
 * then re-renders so that task shows a text input instead of plain text.
 */
function beginEditTask(id) {
  editingTaskId = id;
  renderTasks();
}

/**
 * editTask(id, newText)
 * Saves the edited text back onto the task object (Update in CRUD).
 * Empty edits are ignored so a task can't be blanked out.
 */
function editTask(id, newText) {
  const trimmed = newText.trim();
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  if (trimmed !== "") {
    task.text = trimmed;
  }
  editingTaskId = null;
  saveTasks();
  renderTasks();
}

function cancelEditTask() {
  editingTaskId = null;
  renderTasks();
}

// =========================================================
// Delete: deleteTask()
// =========================================================

/**
 * deleteTask(id)
 * Removes a task from the array using filter(), which returns a
 * new array containing every task EXCEPT the one that matches id.
 */
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

// =========================================================
// Read + Search: renderTasks()
// =========================================================

/**
 * getVisibleTasks()
 * Applies the current search query to the full task list.
 * filter() + toLowerCase() gives a case-insensitive, partial-word match.
 */
function getVisibleTasks() {
  const query = searchQuery.trim().toLowerCase();
  if (query === "") return tasks;
  return tasks.filter((t) => t.text.toLowerCase().includes(query));
}

/**
 * renderTasks()
 * The single "Read" function: clears the list in the DOM and
 * rebuilds it from the `tasks` array (filtered by search).
 * forEach() walks the visible tasks and appends one <li> per task.
 */
function renderTasks() {
  const visibleTasks = getVisibleTasks();

  // Clear existing list content before re-drawing it.
  taskList.innerHTML = "";

  // Empty state handling: distinguish "no tasks at all" vs "no search matches".
  if (tasks.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent =
      "Nothing here yet — the page is an invitation, not a verdict.";
  } else if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent = `No tasks match "${searchQuery}".`;
  } else {
    emptyState.hidden = true;
  }

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " task--completed" : "");
    li.dataset.id = task.id;

    if (editingTaskId === task.id) {
      // Editing mode: render an input pre-filled with the current text.
      li.innerHTML = `
        <input type="checkbox" class="task__checkbox" ${task.completed ? "checked" : ""} disabled>
        <div class="task__body">
          <input type="text" class="task__edit-input" value="${escapeHtml(task.text)}" maxlength="120">
        </div>
        <div class="task__actions">
          <button class="task-icon-btn task-icon-btn--save" title="Save" aria-label="Save task">
            <svg viewBox="0 0 20 20" fill="none"><path d="M4 10.5l4 4 8-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button class="task-icon-btn task-icon-btn--cancel" title="Cancel" aria-label="Cancel edit">
            <svg viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </div>
      `;
    } else {
      // Normal display mode using a template literal to assemble the row.
      li.innerHTML = `
        <input type="checkbox" class="task__checkbox" ${task.completed ? "checked" : ""} aria-label="Mark task complete">
        <div class="task__body">
          <span class="task__text">${escapeHtml(task.text)}</span>
        </div>
        <div class="task__actions">
          <button class="task-icon-btn task-icon-btn--edit" title="Edit" aria-label="Edit task">
            <svg viewBox="0 0 20 20" fill="none"><path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          </button>
          <button class="task-icon-btn task-icon-btn--delete" title="Delete" aria-label="Delete task">
            <svg viewBox="0 0 20 20" fill="none"><path d="M5 6h10M8 6V4h4v2m-6 0l.6 10h6.8L14 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      `;
    }

    taskList.appendChild(li);
  });

  updateTaskCount();
  attachRowListeners();
}

/**
 * escapeHtml()
 * Small safety helper so task text can never break the HTML
 * structure or inject markup when rendered via template literals.
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/**
 * updateTaskCount()
 * Shows a small summary line, e.g. "4 tasks, 2 done".
 */
function updateTaskCount() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  taskCount.textContent = `${total} task${total !== 1 ? "s" : ""}, ${done} done`;
}

// =========================================================
// Event wiring
// =========================================================

/**
 * attachRowListeners()
 * Since task rows are rebuilt every render, their buttons need
 * fresh event listeners each time. addEventListener() wires up
 * checkboxes, edit/save/cancel/delete buttons per row.
 */
function attachRowListeners() {
  taskList.querySelectorAll(".task").forEach((row) => {
    const id = row.dataset.id;

    const checkbox = row.querySelector(".task__checkbox");
    if (checkbox && !checkbox.disabled) {
      checkbox.addEventListener("change", () => toggleTask(id));
    }

    const editBtn = row.querySelector(".task-icon-btn--edit");
    if (editBtn) {
      editBtn.addEventListener("click", () => beginEditTask(id));
    }

    const deleteBtn = row.querySelector(".task-icon-btn--delete");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => deleteTask(id));
    }

    const saveBtn = row.querySelector(".task-icon-btn--save");
    const editInput = row.querySelector(".task__edit-input");
    if (saveBtn && editInput) {
      saveBtn.addEventListener("click", () => editTask(id, editInput.value));
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") editTask(id, editInput.value);
        if (e.key === "Escape") cancelEditTask();
      });
      // Auto-focus the edit field and put the cursor at the end.
      editInput.focus();
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    }

    const cancelBtn = row.querySelector(".task-icon-btn--cancel");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", cancelEditTask);
    }
  });
}

// Create: submitting the add-task form.
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
});

// Hide the "empty task" error as soon as the user starts typing again.
taskInput.addEventListener("input", () => {
  if (taskInput.value.trim() !== "") inputError.hidden = true;
});

// Search: live filtering as the user types (case-insensitive, partial match).
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTasks();
});

// =========================================================
// Init: load saved tasks the moment the page opens.
// =========================================================
loadTasks();
renderTasks();
