const STORAGE_KEY = "task-manager-todos";

const state = {
  todos: [],
  filter: "all",
  listeners: new Set(),

  init() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        this.todos = JSON.parse(stored);
      } catch {
        this.todos = [];
      }
    }
  },

  persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.todos));
  },

  addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return false;

    this.todos.unshift({
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    });

    this.persist();
    this.notify();
    return true;
  },

  toggleTodo(id) {
    const todo = this.todos.find((t) => t.id === id);
    if (!todo) return;

    todo.completed = !todo.completed;
    this.persist();
    this.notify();
  },

  deleteTodo(id) {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.persist();
    this.notify();
  },

  editTodo(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) return false;

    const todo = this.todos.find((t) => t.id === id);
    if (!todo) return false;

    todo.text = trimmed;
    this.persist();
    this.notify();
    return true;
  },

  moveTodo(fromId, toId) {
    const fromIndex = this.todos.findIndex((t) => t.id === fromId);
    const toIndex = this.todos.findIndex((t) => t.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const [moved] = this.todos.splice(fromIndex, 1);
    this.todos.splice(toIndex, 0, moved);
    this.persist();
    this.notify();
  },

  setFilter(filter) {
    this.filter = filter;
    this.notify();
  },

  clearCompleted() {
    this.todos = this.todos.filter((t) => !t.completed);
    this.persist();
    this.notify();
  },

  getFilteredTodos() {
    switch (this.filter) {
      case "active":
        return this.todos.filter((t) => !t.completed);
      case "completed":
        return this.todos.filter((t) => t.completed);
      default:
        return this.todos;
    }
  },

  getActiveCount() {
    return this.todos.filter((t) => !t.completed).length;
  },

  getCompletedCount() {
    return this.todos.filter((t) => t.completed).length;
  },

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  notify() {
    this.listeners.forEach((fn) => fn());
  },
};

export default state;
