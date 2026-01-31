/**
 * Professional Task Management System
 * Enhanced with filtering, statistics, and local storage
 */

class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
    this.currentFilter = 'all';
    this.init();
  }

  init() {
    this.cacheDOM();
    this.bindEvents();
    this.renderTasks();
    this.updateStats();
  }

  cacheDOM() {
    this.form = document.getElementById('taskForm');
    this.titleInput = document.getElementById('title');
    this.descriptionInput = document.getElementById('description');
    this.statusSelect = document.getElementById('status');
    this.prioritySelect = document.getElementById('priority');
    this.taskList = document.getElementById('taskList');
    this.emptyState = document.getElementById('emptyState');
    this.filterButtons = document.querySelectorAll('.filter-btn');
    
    // Stats elements
    this.totalTasksEl = document.getElementById('totalTasks');
    this.pendingTasksEl = document.getElementById('pendingTasks');
    this.completedTasksEl = document.getElementById('completedTasks');
  }

  bindEvents() {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    this.filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => this.handleFilter(e));
    });
  }

  handleSubmit(e) {
    e.preventDefault();

    const task = {
      id: this.generateId(),
      title: this.titleInput.value.trim(),
      description: this.descriptionInput.value.trim(),
      status: this.statusSelect.value,
      priority: this.prioritySelect.value,
      createdAt: new Date().toISOString()
    };

    this.tasks.push(task);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    this.form.reset();
    
    // Focus back to title input
    this.titleInput.focus();
    
    // Show success feedback
    this.showNotification('Task added successfully!');
  }

  handleFilter(e) {
    const filter = e.target.dataset.filter;
    this.currentFilter = filter;
    
    // Update active state
    this.filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    this.renderTasks();
  }

  deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.tasks = this.tasks.filter(task => task.id !== id);
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
      this.showNotification('Task deleted successfully!');
    }
  }

  toggleStatus(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      if (task.status === 'Completed') {
        task.status = 'Pending';
      } else if (task.status === 'Pending') {
        task.status = 'In Progress';
      } else {
        task.status = 'Completed';
      }
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  getFilteredTasks() {
    if (this.currentFilter === 'all') {
      return this.tasks;
    }
    return this.tasks.filter(task => task.status === this.currentFilter);
  }

  renderTasks() {
    const filteredTasks = this.getFilteredTasks();
    
    if (filteredTasks.length === 0) {
      this.emptyState.classList.remove('hidden');
      this.taskList.innerHTML = '';
      this.taskList.appendChild(this.emptyState);
      return;
    }

    this.emptyState.classList.add('hidden');
    this.taskList.innerHTML = '';

    filteredTasks.forEach(task => {
      const taskCard = this.createTaskCard(task);
      this.taskList.appendChild(taskCard);
    });
  }

  createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card status-${task.status.toLowerCase().replace(' ', '-')}`;
    
    const statusClass = task.status.toLowerCase().replace(' ', '-');
    const priorityClass = task.priority.toLowerCase();

    card.innerHTML = `
      <div class="task-card-content">
        <div class="task-header">
          <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
        </div>
        <p class="task-description">${this.escapeHtml(task.description)}</p>
        <div class="task-meta">
          <span class="badge badge-status status-${statusClass}">
            ${this.getStatusIcon(task.status)} ${task.status}
          </span>
          <span class="badge badge-priority priority-${priorityClass}">
            ${this.getPriorityIcon(task.priority)} ${task.priority}
          </span>
          <span class="badge" style="background-color: var(--color-gray-100); color: var(--color-gray-600);">
            ${this.formatDate(task.createdAt)}
          </span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn btn-secondary" onclick="taskManager.toggleStatus('${task.id}')" title="Change status">
          ${this.getStatusIcon(task.status === 'Completed' ? 'Pending' : task.status === 'Pending' ? 'In Progress' : 'Completed')}
        </button>
        <button class="btn btn-danger" onclick="taskManager.deleteTask('${task.id}')" title="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    return card;
  }

  updateStats() {
    const total = this.tasks.length;
    const pending = this.tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length;
    const completed = this.tasks.filter(t => t.status === 'Completed').length;

    this.totalTasksEl.textContent = total;
    this.pendingTasksEl.textContent = pending;
    this.completedTasksEl.textContent = completed;
  }

  getStatusIcon(status) {
    const icons = {
      'Pending': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle></svg>',
      'In Progress': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"></path></svg>',
      'Completed': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
    };
    return icons[status] || '';
  }

  getPriorityIcon(priority) {
    const icons = {
      'Low': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7 7 7-7"></path></svg>',
      'Medium': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
      'High': '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7-7 7 7"></path></svg>'
    };
    return icons[priority] || '';
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  saveTasks() {
    localStorage.setItem('professionalTasks', JSON.stringify(this.tasks));
  }

  loadTasks() {
    const tasks = localStorage.getItem('professionalTasks');
    return tasks ? JSON.parse(tasks) : [];
  }

  showNotification(message) {
    // Simple notification - can be enhanced with a toast library
    console.log(message);
  }
}

// Initialize the task manager
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
  taskManager = new TaskManager();
});