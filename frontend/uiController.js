export class UIController {
  constructor() {
    this.resultsContainer = document.getElementById('resultsContainer');
    this.suggestionsContainer = document.getElementById('suggestionsContainer');
    this.suggestionsList = document.getElementById('suggestionsList');
  }

  displayResults(tasks) {
    if (!this.resultsContainer) return;

    if (tasks.length === 0) {
      this.showEmptyState();
      return;
    }

    this.resultsContainer.innerHTML = tasks.map((task, index) => this.createTaskCard(task, index + 1)).join('');
  }

  createTaskCard(task, rank) {
    const dueDate = new Date(task.due_date);
    const today = new Date();
    const isOverdue = dueDate < today;

    return `
      <div class="task-card priority-${task.priorityLevel}">
        <div class="task-card-header">
          <div>
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
              <span style="font-size: 1.5rem; font-weight: 700; color: var(--text-muted);">#${rank}</span>
              <h3 class="task-card-title">${this.escapeHtml(task.title)}</h3>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
            <span class="priority-badge ${task.priorityLevel}">${task.priorityLevel} Priority</span>
            <span class="score-display">${task.score}</span>
          </div>
        </div>

        <div class="task-card-details">
          <div class="detail-item">
            <span class="detail-label">Due Date</span>
            <span class="detail-value" style="color: ${isOverdue ? 'var(--priority-high)' : 'var(--text-primary)'}">
              ${this.formatDate(task.due_date)}
              ${isOverdue ? ' (Overdue)' : ''}
            </span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Estimated Hours</span>
            <span class="detail-value">${task.estimated_hours}h</span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Importance</span>
            <span class="detail-value">${task.importance}/10</span>
          </div>

          ${task.dependencies.length > 0 ? `
            <div class="detail-item">
              <span class="detail-label">Dependencies</span>
              <span class="detail-value">${task.dependencies.join(', ')}</span>
            </div>
          ` : ''}
        </div>

        <div class="explanation">
          <strong>Why this priority?</strong> ${this.escapeHtml(task.explanation)}
        </div>
      </div>
    `;
  }

  displaySuggestions(topTasks) {
    if (!this.suggestionsContainer || !this.suggestionsList) return;

    if (topTasks.length === 0) {
      this.suggestionsContainer.style.display = 'none';
      return;
    }

    this.suggestionsContainer.style.display = 'block';
    this.suggestionsList.innerHTML = topTasks.map((task, index) => this.createSuggestionCard(task, index + 1)).join('');
  }

  createSuggestionCard(task, rank) {
    return `
      <div class="suggestion-card">
        <h4>
          <span class="suggestion-rank">${rank}</span>
          ${this.escapeHtml(task.title)}
        </h4>
        <p style="margin: 8px 0 0 36px; color: var(--text-secondary); font-size: 0.9rem;">
          ${this.escapeHtml(task.explanation)}
        </p>
      </div>
    `;
  }

  showEmptyState() {
    this.resultsContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>No Analysis Yet</h3>
        <p>Add tasks and click "Analyze Tasks" to see prioritized results</p>
      </div>
    `;
    this.suggestionsContainer.style.display = 'none';
  }

  clearResults() {
    this.showEmptyState();
  }

  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '20px';
    errorDiv.style.right = '20px';
    errorDiv.style.zIndex = '1000';
    errorDiv.style.maxWidth = '400px';

    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.remove();
    }, 3000);
  }

  showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'error-message';
    successDiv.style.background = 'rgba(16, 185, 129, 0.1)';
    successDiv.style.borderColor = 'var(--success)';
    successDiv.style.color = 'var(--success)';
    successDiv.textContent = message;
    successDiv.style.position = 'fixed';
    successDiv.style.top = '20px';
    successDiv.style.right = '20px';
    successDiv.style.zIndex = '1000';
    successDiv.style.maxWidth = '400px';

    document.body.appendChild(successDiv);

    setTimeout(() => {
      successDiv.remove();
    }, 2000);
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dateStr);
    taskDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((taskDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}