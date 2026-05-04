import state from "./core/state.js";
import TodoInput from "./components/TodoInput.js";
import TodoList from "./components/TodoList.js";
import TodoFilter from "./components/TodoFilter.js";
import TodoEditModal from "./components/TodoEditModal.js";

class App {
  constructor() {
    this.inputContainer = document.getElementById("todo-input");
    this.listContainer = document.getElementById("todo-list");
    this.filterContainer = document.getElementById("todo-filter");
    this.counterEl = document.getElementById("todo-counter");
    this.clearBtn = document.getElementById("btn-clear-completed");
    this.themeToggle = document.getElementById("theme-toggle");
    this.themeLabel = document.getElementById("theme-label");

    this.todoInput = null;
    this.todoList = null;
    this.todoFilter = null;
    this.editModal = null;
  }

  init() {
    state.init();
    this.initTheme();

    this.editModal = new TodoEditModal();

    this.todoInput = new TodoInput(this.inputContainer);
    this.todoList = new TodoList(this.listContainer);
    this.todoList.onEditCallback = (id, text) => {
      this.editModal.open(id, text);
    };
    this.todoFilter = new TodoFilter(this.filterContainer);

    this.updateCounter();
    this.updateClearButton();

    state.subscribe(() => {
      this.todoList.render();
      this.todoFilter.render();
      this.updateCounter();
      this.updateClearButton();
    });

    this.clearBtn.addEventListener("click", () => {
      state.clearCompleted();
    });

    this.themeToggle.addEventListener("click", () => this.toggleTheme());
  }

  initTheme() {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      document.documentElement.setAttribute("data-theme", "light");
      this.themeLabel.textContent = "Escuro";
    }
  }

  toggleTheme() {
    const html = document.documentElement;
    const isLight = html.getAttribute("data-theme") === "light";
    html.setAttribute("data-theme", isLight ? "dark" : "light");
    this.themeLabel.textContent = isLight ? "Claro" : "Escuro";
    localStorage.setItem("theme", isLight ? "dark" : "light");
  }

  updateCounter() {
    const count = state.getActiveCount();
    this.counterEl.textContent = `${count} ${count === 1 ? "tarefa ativa" : "tarefas ativas"}`;
  }

  updateClearButton() {
    const completed = state.getCompletedCount();
    this.clearBtn.style.display = completed > 0 ? "inline-flex" : "none";
    this.clearBtn.textContent = `Limpar completadas (${completed})`;
  }
}

const app = new App();
app.init();

export default app;
