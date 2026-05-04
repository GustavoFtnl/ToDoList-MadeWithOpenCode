import state from "../core/state.js";

export default class TodoInput {
  constructor(container) {
    this.container = container;
    this.input = null;
    this.errorEl = null;
    this.render();
  }

  render() {
    this.container.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "task-input-wrapper";
    this.wrapper = wrapper;

    const icon = document.createElement("span");
    icon.className = "input-icon";
    icon.textContent = "+";
    icon.setAttribute("aria-hidden", "true");

    const input = document.createElement("input");
    this.input = input;
    input.type = "text";
    input.placeholder = "Adicionar nova tarefa...";
    input.setAttribute("aria-label", "Texto da nova tarefa");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-describedby", "input-error");

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        this.handleSubmit();
      }
    });

    input.addEventListener("input", () => {
      this.clearError();
    });

    wrapper.addEventListener("click", () => {
      this.input.focus();
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-primary";
    addBtn.textContent = "Adicionar";
    addBtn.setAttribute("aria-label", "Adicionar tarefa");

    addBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.handleSubmit();
    });

    wrapper.appendChild(icon);
    wrapper.appendChild(input);
    wrapper.appendChild(addBtn);

    this.container.appendChild(wrapper);

    this.errorEl = document.createElement("p");
    this.errorEl.id = "input-error";
    this.errorEl.className = "input-error";
    this.errorEl.setAttribute("role", "alert");
    this.errorEl.setAttribute("aria-live", "assertive");
    this.errorEl.style.display = "none";
    this.container.appendChild(this.errorEl);
  }

  handleSubmit() {
    const text = this.input.value;
    if (!state.addTodo(text)) {
      this.showError("O campo não pode estar vazio");
      this.input.focus();
      return;
    }

    this.input.value = "";
    this.clearError();
  }

  showError(message) {
    this.errorEl.textContent = message;
    this.errorEl.style.display = "block";
    this.wrapper.classList.add("input-error-state");
  }

  clearError() {
    this.errorEl.style.display = "none";
    this.errorEl.textContent = "";
    this.wrapper.classList.remove("input-error-state");
  }
}
