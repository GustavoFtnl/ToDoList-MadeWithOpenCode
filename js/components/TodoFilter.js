import state from "../core/state.js";

const FILTERS = [
  { key: "all", label: "Todas" },
  { key: "active", label: "Ativas" },
  { key: "completed", label: "Completadas" },
];

export default class TodoFilter {
  constructor(container) {
    this.container = container;
    this.render();
  }

  render() {
    this.container.innerHTML = "";

    const bar = document.createElement("div");
    bar.className = "filter-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Filtrar tarefas");

    FILTERS.forEach(({ key, label }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-btn${state.filter === key ? " active" : ""}`;
      btn.textContent = label;
      btn.setAttribute("aria-pressed", state.filter === key);
      btn.dataset.filter = key;

      btn.addEventListener("click", () => {
        state.setFilter(key);
      });

      bar.appendChild(btn);
    });

    this.container.appendChild(bar);
  }
}
