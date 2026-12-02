
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const filterButtons = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

// Load saved tasks from the browser.
function loadTasks() {
    try {
        const savedTasks = JSON.parse(
            localStorage.getItem("tasks")
        );

        return Array.isArray(savedTasks) ? savedTasks : [];
    } catch {
        return [];
    }
}

// Save tasks in browser local storage.
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add a new task.
function addTask(title) {
    const task = {
        id: crypto.randomUUID(),
        title: title,
        completed: false
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
}

// Change the completion status.
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveTasks();
    renderTasks();
}

// Delete a task.
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Update task counters.
function updateStats() {
    const completed = tasks.filter(
        task => task.completed
    ).length;

    totalCount.textContent = tasks.length;
    completedCount.textContent = completed;
    pendingCount.textContent = tasks.length - completed;
}

// Return tasks based on the selected filter.
function getFilteredTasks() {
    if (currentFilter === "pending") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}

// Display tasks on the website.
function renderTasks() {
    taskList.replaceChildren();

    const filteredTasks = getFilteredTasks();

    emptyMessage.hidden = filteredTasks.length > 0;

    filteredTasks.forEach(task => {
        const item = document.createElement("li");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            `Complete ${task.title}`
        );

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const title = document.createElement("span");
        title.className = "task-text";
        title.textContent = task.title;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        item.append(checkbox, title, deleteButton);
        taskList.appendChild(item);
    });

    updateStats();
}

// Handle form submission.
taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    addTask(title);

    taskInput.value = "";
    taskInput.focus();
});

// Handle filter selection.
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Display saved tasks when the page loads.
renderTasks();
