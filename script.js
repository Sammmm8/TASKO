
// ======================================
// TASKO - Professional Productivity App
// ======================================

// DOM ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const editTaskId = document.getElementById("editTaskId");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const addTaskButton = document.getElementById("addTaskButton");
const cancelButton = document.getElementById("cancelButton");
const searchInput = document.getElementById("searchInput");

const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortFilter = document.getElementById("sortFilter");
const dashboardView = document.getElementById("dashboardView");
const calendarView = document.getElementById("calendarView");
const analyticsView = document.getElementById("analyticsView");

// STATE
let tasks = [];
let currentFilter = "all";

let calendarDate = new Date();
let selectedDate = getDateString(new Date());

// LOAD SAVED TASKS
try {
    tasks = JSON.parse(localStorage.getItem("taskoTasks")) || [];

    if (!Array.isArray(tasks)) tasks = [];
} catch (error) {
    tasks = [];
}

// DATE HELPERS
function getDateString(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

const todayString = getDateString(new Date());

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

dateInput.min = todayString;

// SAVE TASKS
function saveTasks() {
    localStorage.setItem("taskoTasks", JSON.stringify(tasks));
}

// OPEN FORM
addTaskButton.addEventListener("click", () => {
    resetForm();
    taskForm.classList.add("show");
    taskInput.focus();
});

// CLOSE FORM
cancelButton.addEventListener("click", () => {
    resetForm();
    taskForm.classList.remove("show");
});

// RESET FORM
function resetForm() {
    taskForm.reset();
    editTaskId.value = "";

    priorityInput.value = "Medium";

    document.getElementById("formTitle").textContent =
        "Add New Task";

    document.getElementById("saveTaskButton").textContent =
        "Save Task";
}

// ADD OR UPDATE TASK
taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (!taskName) {
        alert("Please enter a task!");
        return;
    }

    const editingId = editTaskId.value;

    if (editingId) {
        tasks = tasks.map(task => {
            if (task.id === editingId) {
                return {
                    ...task,
                    name: taskName,
                    category: categoryInput.value,
                    priority: priorityInput.value,
                    date: dateInput.value
                };
            }

            return task;
        });
    } else {
        tasks.push({
            id: Date.now().toString(),
            name: taskName,
            category: categoryInput.value,
            priority: priorityInput.value,
            date: dateInput.value,
            completed: false
        });
    }

    saveTasks();
    resetForm();
    taskForm.classList.remove("show");

    renderTasks();
    renderCalendar();
    renderAnalytics();
});

// FORMAT DATE
function formatDate(date) {
    if (!date) return "No deadline";

    const parts = date.split("-");

    const taskDate = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

    return taskDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// OVERDUE CHECK
function isOverdue(task) {
    return task.date &&
        task.date < todayString &&
        !task.completed;
}

// UPDATE STATISTICS
function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// FILTER TASKS
function getFilteredTasks() {
    let filtered = [...tasks];

    switch (currentFilter) {
        case "today":
            filtered = filtered.filter(
                task => task.date === todayString
            );
            break;

        case "pending":
            filtered = filtered.filter(
                task => !task.completed
            );
            break;

        case "completed":
            filtered = filtered.filter(
                task => task.completed
            );
            break;
    }

    const searchTerm = searchInput.value.trim().toLowerCase();

    if (searchTerm) {
        filtered = filtered.filter(task =>
            task.name.toLowerCase().includes(searchTerm) ||
            (task.category || "").toLowerCase().includes(searchTerm) ||
            (task.priority || "Medium").toLowerCase().includes(searchTerm)
        );
    }

    if (categoryFilter.value !== "all") {
        filtered = filtered.filter(
            task => task.category === categoryFilter.value
        );
    }

    if (priorityFilter.value !== "all") {
        filtered = filtered.filter(
            task => (task.priority || "Medium") === priorityFilter.value
        );
    }

        // SORT TASKS
    const sortType = sortFilter.value;

    if (sortType === "newest") {
        filtered.sort((a, b) =>
            Number(b.id) - Number(a.id)
        );
    }

    else if (sortType === "oldest") {
        filtered.sort((a, b) =>
            Number(a.id) - Number(b.id)
        );
    }

    else if (sortType === "date") {
        filtered.sort((a, b) => {
            if (!a.date) return 1;
            if (!b.date) return -1;

            return a.date.localeCompare(b.date);
        });
    }

    else if (sortType === "priority") {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        filtered.sort((a, b) =>
            (priorityOrder[a.priority || "Medium"] || 2) -
            (priorityOrder[b.priority || "Medium"] || 2)
        );
    }
    return filtered;
}

// DISPLAY TASKS
function renderTasks() {
    taskList.replaceChildren();

    const filteredTasks = getFilteredTasks();

    const headings = {
        all: "My Tasks",
        today: "Today's Tasks",
        pending: "Pending Tasks",
        completed: "Completed Tasks"
    };

    document.getElementById("taskHeading").textContent =
        headings[currentFilter];

    emptyState.classList.toggle(
        "show",
        filteredTasks.length === 0
    );

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) taskItem.classList.add("done");
        if (isOverdue(task)) taskItem.classList.add("overdue");

        // CHECKBOX
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // TASK INFORMATION
        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.name;

        const taskDate = document.createElement("p");

        taskDate.textContent = isOverdue(task)
            ? "Overdue · " + formatDate(task.date)
            : formatDate(task.date);

        taskInfo.append(taskTitle, taskDate);

        // CATEGORY
        const category = document.createElement("span");

        category.className = "category";
        category.textContent = task.category || "Personal";

        // PRIORITY
        const priority = document.createElement("span");

        priority.className = "priority " +
            (task.priority || "Medium").toLowerCase();

        priority.textContent =
            (task.priority || "Medium") + " Priority";

        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskItem.append(
            checkbox,
            taskInfo,
            category,
            priority,
            editButton,
            deleteButton
        );

        taskList.appendChild(taskItem);
    });

    updateStatistics();
}

// EDIT TASK
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editTaskId.value = task.id;
    taskInput.value = task.name;

    categoryInput.value = task.category || "Personal";
    priorityInput.value = task.priority || "Medium";
    dateInput.value = task.date || "";

    document.getElementById("formTitle").textContent =
        "Edit Task";

    document.getElementById("saveTaskButton").textContent =
        "Update Task";

    taskForm.classList.add("show");
    taskInput.focus();
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            const completed = !task.completed;

            return {
                ...task,
                completed,
                completedAt: completed
                    ? getDateString(new Date())
                    : null
            };
        }

        return task;
    });

    saveTasks();

    renderTasks();
    renderCalendar();
    renderAnalytics();
}

// DELETE TASK
function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();
    renderCalendar();
    renderAnalytics();
}

// SEARCH AND FILTER EVENTS
searchInput.addEventListener("input", renderTasks);
categoryFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);
sortFilter.addEventListener("change", renderTasks);
// SIDEBAR NAVIGATION
document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        const filter = button.dataset.filter;
        const view = button.dataset.view;

        if (filter) {
            currentFilter = filter;

            dashboardView.hidden = false;
            calendarView.hidden = true;
            analyticsView.hidden = true;

            renderTasks();
        }

        if (view === "calendar") {
            dashboardView.hidden = true;
            calendarView.hidden = false;
            analyticsView.hidden = true;

            renderCalendar();
        }

        if (view === "analytics") {
            dashboardView.hidden = true;
            calendarView.hidden = true;
            analyticsView.hidden = false;

            renderAnalytics();
        }
    });
});

// ======================================
// CALENDAR SYSTEM
// ======================================

function renderCalendar() {
    const calendarGrid = document.getElementById("calendarGrid");

    calendarGrid.replaceChildren();

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    document.getElementById("calendarMonth").textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    dayNames.forEach(day => {
        const heading = document.createElement("div");

        heading.className = "calendar-day-name";
        heading.textContent = day;

        calendarGrid.appendChild(heading);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // EMPTY DAYS
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");

        empty.className = "calendar-empty";

        calendarGrid.appendChild(empty);
    }

    // MONTH DAYS
    for (let day = 1; day <= daysInMonth; day++) {
        const date = getDateString(
            new Date(year, month, day)
        );

        const dayButton = document.createElement("button");

        dayButton.className = "calendar-day";
        dayButton.textContent = day;

        if (date === todayString) {
            dayButton.classList.add("today-date");
        }

        if (date === selectedDate) {
            dayButton.classList.add("selected-date");
        }

        const dayTasks = tasks.filter(
            task => task.date === date
        );

        if (dayTasks.length > 0) {
            dayButton.classList.add("has-tasks");

            const dot = document.createElement("span");
            dot.className = "calendar-dot";

            dayButton.appendChild(dot);
        }

        dayButton.addEventListener("click", () => {
            selectedDate = date;

            renderCalendar();
            renderCalendarTasks();
        });

        calendarGrid.appendChild(dayButton);
    }

    renderCalendarTasks();
}

// CALENDAR MONTH BUTTONS
document.getElementById("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// SHOW SELECTED DATE TASKS
function renderCalendarTasks() {
    const calendarTaskList =
        document.getElementById("calendarTaskList");

    calendarTaskList.replaceChildren();

    document.getElementById("selectedDateHeading").textContent =
        formatDate(selectedDate);

    const selectedTasks = tasks.filter(
        task => task.date === selectedDate
    );

    if (selectedTasks.length === 0) {
        const message = document.createElement("p");

        message.className = "calendar-empty-message";
        message.textContent = "No tasks scheduled for this date.";

        calendarTaskList.appendChild(message);
        return;
    }

    selectedTasks.forEach(task => {
        const item = document.createElement("div");

        item.className = "calendar-task-item";

        const name = document.createElement("span");
        name.textContent = task.name;

        const status = document.createElement("span");

        status.textContent = task.completed
            ? "Completed"
            : "Pending";

        item.append(name, status);

        calendarTaskList.appendChild(item);
    });
}

// ======================================
// PRODUCTIVITY ANALYTICS
// ======================================

function renderAnalytics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("analyticsRate").textContent =
        rate + "%";

    document.getElementById("analyticsCompleted").textContent =
        completed;

    document.getElementById("analyticsPending").textContent =
        pending;

    document.getElementById("analyticsProgress").style.width =
        rate + "%";

    renderBreakdown("categoryAnalytics", "category");
    renderBreakdown("priorityAnalytics", "priority");
    renderWeeklyAnalytics();
    renderDailySummary();
    // ======================================
// TASKO - CSV DATA EXPORT
// ======================================

const exportTasksButton = document.getElementById("exportTasksButton");

exportTasksButton.addEventListener("click", () => {

    if (tasks.length === 0) {
        alert("No tasks available to export!");
        return;
    }

    const headers = [
        "Task Name",
        "Category",
        "Priority",
        "Due Date",
        "Status"
    ];

    const rows = tasks.map(task => [
        task.name,
        task.category || "Personal",
        task.priority || "Medium",
        task.date || "No deadline",
        task.completed ? "Completed" : "Pending"
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "TASKO-Tasks.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Your TASKO tasks have been exported successfully!");
});
// ======================================
// TASKO - BROWSER REMINDERS
// ======================================

const reminderToggle = document.getElementById("reminderToggle");

// Enable browser notifications
reminderToggle.addEventListener("click", async () => {

    if (!("Notification" in window)) {
        alert("Your browser does not support notifications.");
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
        reminderToggle.textContent = "🔔 Reminders Enabled";

        alert("TASKO reminders are now enabled!");

        checkTaskReminders();

    } else {
        alert("Please allow notifications to use TASKO reminders.");
    }
});

// Check pending tasks
function checkTaskReminders() {

    if (!("Notification" in window) ||
        Notification.permission !== "granted") {
        return;
    }

    const today = getDateString(new Date());

    const dueTasks = tasks.filter(task =>
        !task.completed &&
        task.date &&
        task.date <= today
    );

    dueTasks.forEach(task => {

        const reminderKey = "taskoReminder_" + task.id;

        if (localStorage.getItem(reminderKey) === today) {
            return;
        }

        new Notification("TASKO - Task Reminder", {
            body: task.name + " is due today or overdue!",
            icon: "🌿"
        });

        localStorage.setItem(reminderKey, today);
    });
}

// Check reminders when the page opens
if ("Notification" in window &&
    Notification.permission === "granted") {
    checkTaskReminders();
}

// Check reminders every minute
setInterval(checkTaskReminders, 60000);
}

// CATEGORY AND PRIORITY BREAKDOWN
function renderBreakdown(elementId, property) {
    const container = document.getElementById(elementId);

    container.replaceChildren();

    const groups = {};

    tasks.forEach(task => {
        const value = task[property] ||
            (property === "priority" ? "Medium" : "Personal");

        groups[value] = (groups[value] || 0) + 1;
    });

    if (Object.keys(groups).length === 0) {
        const message = document.createElement("p");

        message.className = "analytics-empty";
        message.textContent = "Add tasks to see your insights.";

        container.appendChild(message);
        return;
    }

    Object.entries(groups).forEach(([name, count]) => {
        const row = document.createElement("div");

        row.className = "breakdown-row";

        const label = document.createElement("span");
        label.textContent = name;

        const value = document.createElement("strong");
        value.textContent = count;

        row.append(label, value);

        container.appendChild(row);
    });
}

// INITIAL DISPLAY
renderTasks();
renderCalendar();
renderAnalytics();

const themeToggle = document.getElementById("themeToggle");

let currentTheme = localStorage.getItem("taskoTheme") || "light";

function applyTheme() {
    document.body.classList.toggle(
        "dark-mode",
        currentTheme === "dark"
    );

    themeToggle.textContent =
        currentTheme === "dark" ? "☀️" : "🌙";

    themeToggle.setAttribute(
        "aria-pressed",
        currentTheme === "dark"
    );
}

// Toggle theme
themeToggle.addEventListener("click", () => {
    currentTheme =
        currentTheme === "light" ? "dark" : "light";

    localStorage.setItem("taskoTheme", currentTheme);

    applyTheme();
});

// Set theme on page load
applyTheme();

// ======================================
// WEEKLY PRODUCTIVITY TRACKER
// ======================================

function renderWeeklyAnalytics() {
    const container = document.getElementById("weeklyAnalytics");

    container.replaceChildren();

    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);

        const dateString = getDateString(date);

        const count = tasks.filter(task =>
            task.completedAt === dateString
        ).length;

        const row = document.createElement("div");
        row.className = "weekly-day";

        const label = document.createElement("span");
        label.textContent = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const track = document.createElement("div");
        track.className = "weekly-track";

        const fill = document.createElement("div");
        fill.className = "weekly-fill";

        const width = Math.min(count * 20, 100);
        fill.style.width = count > 0 ? width + "%" : "0%";

        const value = document.createElement("strong");
        value.textContent = count;

        track.appendChild(fill);
        row.append(label, track, value);

        container.appendChild(row);
    }
}
// ======================================
// TASKO - DAILY PRODUCTIVITY SUMMARY
// ======================================

function renderDailySummary() {

    const today = getDateString(new Date());

    // Tasks completed today
    const completedToday = tasks.filter(task =>
        task.completed && task.completedAt === today
    ).length;

    // Tasks due today and still pending
    const pendingToday = tasks.filter(task =>
        !task.completed && task.date === today
    ).length;

    // All overdue pending tasks
    const overdueToday = tasks.filter(task =>
        isOverdue(task)
    ).length;

    // Calculate daily completion rate
    const totalToday =
        completedToday + pendingToday + overdueToday;

    const completionRate = totalToday === 0
        ? 0
        : Math.round((completedToday / totalToday) * 100);

    document.getElementById("todayCompleted").textContent =
        completedToday;

    document.getElementById("todayPending").textContent =
        pendingToday;

    document.getElementById("todayOverdue").textContent =
        overdueToday;

    document.getElementById("todayRate").textContent =
        completionRate + "%";
}