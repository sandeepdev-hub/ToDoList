const API = "https://crudcrud.com/api/bbbe5c5f4b5a49a688ab03ee55158022/todos";

function checkResponse(res) {
  if (!res.ok) {
    console.error("API Error:", res.status);
    alert("API error: " + res.status + " ( expired  URL)");
    throw new Error("API failed");
  }
  return res;
}

const nameInput = document.getElementById("nameInput");
const descInput = document.getElementById("descInput");
const addBtn = document.getElementById("addBtn");

const remainingDiv = document.getElementById("remaining");
const completedDiv = document.getElementById("completed");

addBtn.addEventListener("click", addTask);

async function fetchTasks() {
  try {
    const res = await fetch(API);
    checkResponse(res);
    const data = await res.json();
    render(data);
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

async function addTask() {
  const name = nameInput.value.trim();
  const description = descInput.value.trim();

  if (!name) {
    alert("Enter todo name");
    return;
  }

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, completed: false })
    });

    checkResponse(res);

    nameInput.value = "";
    descInput.value = "";

    fetchTasks();
  } catch (err) {
    console.error("Add error:", err);
  }
}

async function deleteTask(id) {
  const res = await fetch(`${API}/${id}`, { method: "DELETE" });
  checkResponse(res);
  fetchTasks();
}

async function markDone(task) {
  await fetch(`${API}/${task._id}`, { method: "DELETE" });

  const { _id, ...rest } = task;

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...rest, completed: true })
  });

  fetchTasks();
}

function createTodoElement(task) {
  const div = document.createElement("div");
  div.className = "todo";

  div.innerHTML = `
    <p><strong>${task.name}</strong></p>
    <p>${task.description || ""}</p>`;

  const actions = document.createElement("div");
  actions.className = "actions";

  if (!task.completed) {
    const doneBtn = document.createElement("button");
    doneBtn.textContent = "✔";
    doneBtn.className = "done";
    doneBtn.onclick = () => markDone(task);
    actions.appendChild(doneBtn);
  }

  const delBtn = document.createElement("button");
  delBtn.textContent = "X";
  delBtn.className = "delete";
  delBtn.onclick = () => deleteTask(task._id);

  actions.appendChild(delBtn);
  div.appendChild(actions);

  return div;
}

function render(tasks) {
  remainingDiv.innerHTML = "";
  completedDiv.innerHTML = "";

  tasks.forEach(task => {
    const el = createTodoElement(task);

    if (task.completed) {
      completedDiv.appendChild(el);
    } else {
      remainingDiv.appendChild(el);
    }
  });
}

fetchTasks();