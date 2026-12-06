const list = document.querySelector("#tasks");
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const emptyState = document.querySelector("#empty-state");

const STORAGE_KEY = "study-queue";
let tasks = loadTasks();
// Persistent Study Queue section
function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");

        return Array.isArray(saved)
            ? saved.filter(
                task =>
                    task &&
                    typeof task.id === "string" &&
                    typeof task.text === "string" &&
                    typeof task.completed === "boolean"
            )
            : [];
    } catch {
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
        console.error("Unable to save the study queue.");
    }
}

function createTaskElement(task) {
    const item = document.createElement("li");
    item.dataset.id = task.id;
    item.classList.toggle("completed", task.completed);

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.dataset.action = "complete";
    completeButton.textContent = task.completed ? "Undo" : "Complete";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.action = "remove";
    removeButton.textContent = "Remove";

    item.append(text, completeButton, removeButton);
    return item;
}

function render() {
    list.replaceChildren(...tasks.map(createTaskElement));
    emptyState.hidden = tasks.length > 0;
}
// complete/remove task
form.addEventListener("submit", event => {
    event.preventDefault();

    const taskText = input.value.trim();

    if (!taskText) {
        input.focus();
        return;
    }

    tasks.push({
        id: crypto.randomUUID(),
        text: taskText,
        completed: false
    });

    saveTasks();
    render();

    input.value = "";
    input.focus();
});

list.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button || !list.contains(button)) return;

    const item = button.closest("li");
    const task = tasks.find(candidate => candidate.id === item.dataset.id);
    if (!task) return;

    if (button.dataset.action === "remove") {
        tasks = tasks.filter(candidate => candidate.id !== task.id);
    }

    if (button.dataset.action === "complete") {
        task.completed = !task.completed;
    }

    saveTasks();
    render();
});

render();
