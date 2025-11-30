// import './style.css';
import { UIController } from "./uiController.js";
console.log("fucd2d");
const serverUrl = "http://localhost:8000";
let tasks = [];
let taskIdCounter = 1;

const uiController = new UIController();

document.addEventListener("DOMContentLoaded", () => {
  loadTasksFromDB();
  setupEventListeners();
  updateTaskList();
});

/* ----------------------- EVENT LISTENERS ----------------------- */
function setupEventListeners() {
  document
    .getElementById("taskForm")
    .addEventListener("submit", handleTaskSubmit);
  document
    .getElementById("analyzeBtn")
    .addEventListener("click", handleAnalyze);
  document.getElementById("clearBtn").addEventListener("click", clearAllTasks);
  document
    .getElementById("loadJsonBtn")
    .addEventListener("click", handleJsonLoad);
  document
    .getElementById("strategy")
    .addEventListener("change", () => tasks.length && handleAnalyze());

  // Live Importance Slider Update
  console.log("fuck 12", document.getElementById("importance"));
  document.getElementById("importance").addEventListener("input", (e) => {
    console.log("e.t ", e.target.value);
    document.getElementById("importanceValue").textContent = e.target.value;
  });

  // // Handle Tab Switching
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Event delegation for remove button
  document.getElementById("taskList").addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-task-btn")) {
      removeTask(parseInt(e.target.dataset.id));
    }
  });
}

/* ------------------------- TAB HANDLER ------------------------- */
function switchTab(tabName) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.tab === tabName)
    );

  document
    .querySelectorAll(".tab-content")
    .forEach((content) =>
      content.classList.toggle(
        "active",
        content.id === (tabName === "form" ? "form-tab" : "json-tab")
      )
    );
}

// /* --------------------- ADD TASK (FORM) ------------------------- */
async function handleTaskSubmit(e) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const estimatedHours = parseFloat(
    document.getElementById("estimatedHours").value
  );
  const importance = parseInt(document.getElementById("importance").value);
  const dependenciesInput = document
    .getElementById("dependencies")
    .value.trim();

  if (!title || !dueDate || !estimatedHours) {
    uiController.showError("Please fill in all required fields");
    return;
  }

  const dependencies = dependenciesInput
    ? dependenciesInput
        .split(",")
        .map((id) => parseInt(id.trim()))
        .filter((id) => !isNaN(id))
    : [];

  const newTask = {
    title,
    due_date: dueDate,
    estimated_hours: estimatedHours,
    importance,
    dependencies,
  };

  try {
    const response = await fetch(`${serverUrl}/api/tasks/create/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTask),
    });

    if (!response.ok) throw new Error(`Failed to save: ${response.status}`);

    const result = await response.json();

    tasks.push(result.task); // Sync local list with DB result
    updateTaskList();

    uiController.showSuccess(`Task "${title}" added to database`);

    e.target.reset();
    document.getElementById("importance").value = 5;
    document.getElementById("importanceValue").textContent = "5";
  } catch (error) {
    uiController.showError(`Error saving: ${error.message}`);
  }
}

// /* ------------------ LOAD JSON INPUT ------------------ */
function handleJsonLoad() {
  const jsonInput = document.getElementById("jsonInput").value.trim();

  if (!jsonInput) return uiController.showError("Please paste JSON data");

  try {
    const parsedTasks = JSON.parse(jsonInput);
    if (!Array.isArray(parsedTasks)) throw new Error("JSON must be an array");

    parsedTasks.forEach((task) => {
      if (
        !task.title ||
        !task.due_date ||
        !task.estimated_hours ||
        !task.importance
      ) {
        throw new Error(
          "Each task must have title, due_date, estimated_hours, and importance"
        );
      }

      tasks.push({
        id: taskIdCounter++,
        ...task,
        dependencies: task.dependencies || [],
      });
    });

    document.getElementById("jsonInput").value = "";
    updateTaskList();
    uiController.showSuccess(`${parsedTasks.length} tasks loaded successfully`);
  } catch (error) {
    uiController.showError(`Invalid JSON: ${error.message}`);
  }
}

/* ------------------------- UPDATE UI ------------------------- */
function updateTaskList() {
  const taskList = document.getElementById("taskList");

  if (tasks.length === 0) {
    return (taskList.innerHTML = '<p class="empty">No tasks added yet</p>');
  }

  taskList.innerHTML = tasks
    .map(
      (task) => `
    <div class="task-item">
      <div>
        <h4>${task.title}</h4>
        <p>Due: ${formatDate(task.due_date)} | ${
        task.estimated_hours
      }h | Importance: ${task.importance}/10</p>
      </div>
      <button class="btn btn-outline remove-task-btn" data-id="${task.id}">
        Remove
      </button>
    </div>
  `
    )
    .join("");
}

function removeTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  updateTaskList();
  uiController.showSuccess("Task removed");
}

/* ------------------- ANALYZE USING DRF API -------------------- */
async function handleAnalyze() {
  if (tasks.length === 0)
    return uiController.showError("Please add tasks first");

  const strategy = document.getElementById("strategy").value;

  try {
    const response = await fetch(
      `${serverUrl}/api/tasks/analyze/?strategy=${strategy}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tasks),
      }
    );

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const analyzedTasks = await response.json();
    uiController.displayResults(analyzedTasks);
    uiController.displaySuggestions(analyzedTasks.slice(0, 3));
  } catch (error) {
    uiController.showError(`Analysis failed: ${error.message}`);
  }
}

/* ------------------------- UTILITIES ------------------------- */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateISO(date) {
  return date.toISOString().split("T")[0];
}

/* -------------------- CLEAR & LOAD DEMO -------------------- */
function clearAllTasks() {
  if (confirm("Clear all tasks?")) {
    tasks = [];
    taskIdCounter = 1;
    updateTaskList();
    uiController.clearResults();
    uiController.showSuccess("All tasks cleared");
  }
}

async function loadTasksFromDB() {
  try {
    const response = await fetch(`${serverUrl}/api/tasks/list/`);
    if (!response.ok) throw new Error('Failed to load tasks from database');

    const loadedTasks = await response.json();
    tasks = loadedTasks.map(task => ({
      ...task,
      id: task.id  // Ensure local ID matches DB ID
    }));

    updateTaskList();
    uiController.showSuccess('Tasks loaded from database');
  } catch (error) {
    console.error('Error loading tasks:', error);
    uiController.showError('Could not load saved tasks');
  }
}
