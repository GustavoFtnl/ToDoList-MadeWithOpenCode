import state from "../core/state.js";

export default class TodoEditModal {
  constructor() {
    this.overlay = null;
    this.dialog = null;
    this.input = null;
    this.currentId = null;
    this._onKeydown = this._onKeydown.bind(this);
    this.render();
  }

  _onKeydown(e) {
    if (e.key === "Escape" && this.isOpen()) {
      this.close();
    }
  }

  render() {
    this.overlay = document.createElement("div");
    this.overlay.className = "modal-overlay";
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.addEventListener("click", (e) => {
      if (e.target === this.overlay) this.close();
    });

    this.dialog = document.createElement("div");
    this.dialog.className = "modal-dialog";
    this.dialog.setAttribute("role", "dialog");
    this.dialog.setAttribute("aria-modal", "true");
    this.dialog.setAttribute("aria-label", "Editar tarefa");

    const heading = document.createElement("h2");
    heading.className = "modal-title";
    heading.textContent = "Editar tarefa";

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.className = "modal-input";
    this.input.setAttribute("aria-label", "Novo texto da tarefa");
    this.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.save();
      if (e.key === "Escape") this.close();
    });

    const actions = document.createElement("div");
    actions.className = "modal-actions";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "modal-btn modal-btn--secondary";
    cancelBtn.textContent = "Cancelar";
    cancelBtn.addEventListener("click", () => this.close());

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "modal-btn modal-btn--primary";
    saveBtn.textContent = "Salvar";
    saveBtn.addEventListener("click", () => this.save());

    actions.appendChild(cancelBtn);
    actions.appendChild(saveBtn);

    this.dialog.appendChild(heading);
    this.dialog.appendChild(this.input);
    this.dialog.appendChild(actions);
    this.overlay.appendChild(this.dialog);

    document.body.appendChild(this.overlay);
  }

  open(todoId, currentText) {
    this.currentId = todoId;
    this.input.value = currentText;
    this.overlay.style.display = "flex";
    this.overlay.setAttribute("aria-hidden", "false");
    document.addEventListener("keydown", this._onKeydown);
    this.input.focus();
    this.input.select();
  }

  close() {
    this.overlay.style.display = "none";
    this.overlay.setAttribute("aria-hidden", "true");
    this.currentId = null;
    document.removeEventListener("keydown", this._onKeydown);
  }

  save() {
    if (!this.currentId) return;
    const success = state.editTodo(this.currentId, this.input.value);
    if (success) this.close();
  }

  isOpen() {
    return this.overlay && this.overlay.style.display === "flex";
  }
}
