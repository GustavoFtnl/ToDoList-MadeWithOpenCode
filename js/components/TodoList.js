import state from "../core/state.js";

export default class TodoList {
  constructor(container) {
    this.container = container;
    this.previousIds = new Set();
    this.onEditCallback = null;
    this.draggedId = null;
    this.render();
  }

  render() {
    const todos = state.getFilteredTodos();

    if (todos.length === 0) {
      this.renderEmpty();
      return;
    }

    const existingList = this.container.querySelector(".task-list");
    const existingItems = {};

    if (existingList) {
      const existingLis = existingList.querySelectorAll(".task-item");
      existingLis.forEach((li) => {
        existingItems[li.dataset.id] = li;
      });
    }

    const newIds = new Set();
    const fragment = document.createDocumentFragment();
    const list = document.createElement("ul");
    list.className = "task-list";
    list.setAttribute("role", "list");

    todos.forEach((todo) => {
      const wasRendered = this.previousIds.has(todo.id);

      if (wasRendered && existingItems[todo.id]) {
        const item = existingItems[todo.id];
        const checkbox = item.querySelector(".task-checkbox");
        const text = item.querySelector(".task-text");
        if (checkbox && checkbox.checked !== todo.completed) {
          checkbox.checked = todo.completed;
        }
        if (text) {
          text.textContent = todo.text;
        }
        list.appendChild(item);
        newIds.add(todo.id);
      } else {
        const item = this.createTodoItem(todo);
        item.style.opacity = "0";
        item.style.transform = "translateY(-12px)";
        list.appendChild(item);
        newIds.add(todo.id);

        requestAnimationFrame(() => {
          item.style.opacity = "";
          item.style.transform = "";
          item.classList.add("task-item--enter");
        });
      }
    });

    fragment.appendChild(list);
    this.container.innerHTML = "";
    this.container.appendChild(fragment);
    this.previousIds = newIds;
  }

  createTodoItem(todo) {
    const item = document.createElement("li");
    item.className = "task-item";
    item.setAttribute("role", "listitem");
    item.setAttribute("draggable", "true");
    item.dataset.id = todo.id;

    const dragHandle = document.createElement("span");
    dragHandle.className = "task-drag-handle";
    dragHandle.setAttribute("aria-hidden", "true");
    dragHandle.textContent = "⋮⋮";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `Marcar "${todo.text}" como ${todo.completed ? "pendente" : "completa"}`);

    checkbox.addEventListener("change", () => {
      item.classList.add("task-item--checking");
      state.toggleTodo(todo.id);
      setTimeout(() => item.classList.remove("task-item--checking"), 200);
    });

    item.addEventListener("dragstart", (e) => {
      if (e.target === checkbox || e.target.closest(".task-checkbox")) {
        e.preventDefault();
        return;
      }
      this.draggedId = todo.id;
      item.classList.add("task-item--dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", todo.id);
    });

    item.addEventListener("dragend", () => {
      item.classList.remove("task-item--dragging");
      this.clearDropIndicators();
      this.draggedId = null;
    });

    item.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    });

    item.addEventListener("dragenter", (e) => {
      e.preventDefault();
      if (this.draggedId !== todo.id) {
        item.classList.add("task-item--drop-target");
      }
    });

    item.addEventListener("dragleave", () => {
      item.classList.remove("task-item--drop-target");
    });

    item.addEventListener("drop", (e) => {
      e.preventDefault();
      item.classList.remove("task-item--drop-target");
      if (this.draggedId && this.draggedId !== todo.id) {
        state.moveTodo(this.draggedId, todo.id);
      }
      this.clearDropIndicators();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = todo.text;
    text.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      this.onEdit(todo.id, todo.text);
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "task-edit-btn";
    editBtn.innerHTML = "&#x270E;";
    editBtn.setAttribute("aria-label", `Editar tarefa "${todo.text}"`);

    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.onEdit(todo.id, todo.text);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-delete-btn";
    deleteBtn.innerHTML = "&#x2715;";
    deleteBtn.setAttribute("aria-label", `Excluir tarefa "${todo.text}"`);

    deleteBtn.addEventListener("click", () => {
      item.classList.remove("task-item--enter");
      item.classList.add("task-item--exit");
      item.addEventListener("animationend", () => {
        state.deleteTodo(todo.id);
      }, { once: true });
    });

    item.appendChild(dragHandle);
    item.appendChild(checkbox);
    item.appendChild(text);
    item.appendChild(editBtn);
    item.appendChild(deleteBtn);

    item.addEventListener("animationend", () => {
      item.classList.remove("task-item--enter");
    }, { once: true });

    return item;
  }

  clearDropIndicators() {
    this.container.querySelectorAll(".task-item--drop-target").forEach((el) => {
      el.classList.remove("task-item--drop-target");
    });
  }

  onEdit(id, text) {
    if (this.onEditCallback) {
      this.onEditCallback(id, text);
    }
  }

  renderEmpty() {
    this.container.innerHTML = "";
    this.previousIds.clear();

    const empty = document.createElement("div");
    empty.className = "empty-state";

    const message = document.createElement("p");
    message.textContent = this.getEmptyMessage();
    message.className = "empty-state__text";

    empty.appendChild(message);
    this.container.appendChild(empty);
  }

  getEmptyMessage() {
    switch (state.filter) {
      case "active":
        return "Nenhuma tarefa ativa";
      case "completed":
        return "Nenhuma tarefa completada";
      default:
        return "Nenhuma tarefa ainda. Adicione uma acima!";
    }
  }
}
