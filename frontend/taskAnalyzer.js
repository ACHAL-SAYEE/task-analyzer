export class TaskAnalyzer {
  analyzeTasks(tasks, strategy = 'smart') {
    const analyzedTasks = tasks.map(task => {
      const score = this.calculateScore(task, tasks, strategy);
      const explanation = this.generateExplanation(task, score, strategy);
      const priorityLevel = this.getPriorityLevel(score);

      return {
        ...task,
        score,
        explanation,
        priorityLevel
      };
    });

    return analyzedTasks.sort((a, b) => b.score - a.score);
  }

  calculateScore(task, allTasks, strategy) {
    switch (strategy) {
      case 'deadline':
        return this.deadlineDrivenScore(task, allTasks);
      case 'impact':
        return this.highImpactScore(task, allTasks);
      case 'fastest':
        return this.fastestWinsScore(task, allTasks);
      case 'smart':
      default:
        return this.smartBalanceScore(task, allTasks);
    }
  }

  smartBalanceScore(task, allTasks) {
    let score = 0;

    const urgencyScore = this.calculateUrgency(task.due_date);
    score += urgencyScore * 3;

    const importanceScore = task.importance * 5;
    score += importanceScore;

    const effortScore = this.calculateEffortScore(task.estimated_hours);
    score += effortScore;

    const dependencyScore = this.calculateDependencyScore(task, allTasks);
    score += dependencyScore;

    return Math.round(score);
  }

  deadlineDrivenScore(task, allTasks) {
    let score = 0;

    const urgencyScore = this.calculateUrgency(task.due_date);
    score += urgencyScore * 8;

    const importanceScore = task.importance * 2;
    score += importanceScore;

    const dependencyScore = this.calculateDependencyScore(task, allTasks);
    score += dependencyScore * 0.5;

    return Math.round(score);
  }

  highImpactScore(task, allTasks) {
    let score = 0;

    const importanceScore = task.importance * 10;
    score += importanceScore;

    const dependencyScore = this.calculateDependencyScore(task, allTasks);
    score += dependencyScore;

    const urgencyScore = this.calculateUrgency(task.due_date);
    score += urgencyScore * 1;

    return Math.round(score);
  }

  fastestWinsScore(task, allTasks) {
    let score = 0;

    const effortScore = this.calculateEffortScore(task.estimated_hours);
    score += effortScore * 5;

    const urgencyScore = this.calculateUrgency(task.due_date);
    score += urgencyScore * 2;

    const importanceScore = task.importance * 2;
    score += importanceScore;

    return Math.round(score);
  }

  calculateUrgency(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

    if (daysUntilDue < 0) {
      return 100 + Math.abs(daysUntilDue) * 5;
    } else if (daysUntilDue === 0) {
      return 90;
    } else if (daysUntilDue === 1) {
      return 70;
    } else if (daysUntilDue <= 3) {
      return 50;
    } else if (daysUntilDue <= 7) {
      return 30;
    } else if (daysUntilDue <= 14) {
      return 15;
    } else {
      return 5;
    }
  }

  calculateEffortScore(hours) {
    if (hours <= 1) {
      return 20;
    } else if (hours <= 2) {
      return 15;
    } else if (hours <= 4) {
      return 10;
    } else if (hours <= 8) {
      return 5;
    } else {
      return 2;
    }
  }

  calculateDependencyScore(task, allTasks) {
    let score = 0;

    const dependentTasks = allTasks.filter(t =>
      t.dependencies && t.dependencies.includes(task.id)
    );

    score += dependentTasks.length * 15;

    const hasCircularDep = this.detectCircularDependency(task, allTasks);
    if (hasCircularDep) {
      score -= 50;
    }

    return score;
  }

  detectCircularDependency(task, allTasks, visited = new Set()) {
    if (visited.has(task.id)) {
      return true;
    }

    visited.add(task.id);

    if (!task.dependencies || task.dependencies.length === 0) {
      return false;
    }

    for (const depId of task.dependencies) {
      const depTask = allTasks.find(t => t.id === depId);
      if (depTask && this.detectCircularDependency(depTask, allTasks, new Set(visited))) {
        return true;
      }
    }

    return false;
  }

  getPriorityLevel(score) {
    if (score >= 100) return 'high';
    if (score >= 50) return 'medium';
    return 'low';
  }

  generateExplanation(task, score, strategy) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.due_date);
    due.setHours(0, 0, 0, 0);
    const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

    let explanation = [];

    if (daysUntilDue < 0) {
      explanation.push(`This task is ${Math.abs(daysUntilDue)} day(s) overdue.`);
    } else if (daysUntilDue === 0) {
      explanation.push('This task is due today.');
    } else if (daysUntilDue === 1) {
      explanation.push('This task is due tomorrow.');
    } else if (daysUntilDue <= 3) {
      explanation.push(`This task is due in ${daysUntilDue} days.`);
    }

    if (task.importance >= 8) {
      explanation.push('High importance rating.');
    } else if (task.importance <= 3) {
      explanation.push('Low importance rating.');
    }

    if (task.estimated_hours <= 2) {
      explanation.push('Quick win - can be completed quickly.');
    } else if (task.estimated_hours >= 8) {
      explanation.push('Significant time investment required.');
    }

    if (strategy === 'deadline') {
      explanation.push('Prioritized based on deadline urgency.');
    } else if (strategy === 'impact') {
      explanation.push('Prioritized based on importance level.');
    } else if (strategy === 'fastest') {
      explanation.push('Prioritized as a quick win task.');
    } else {
      explanation.push('Balanced scoring across urgency, importance, and effort.');
    }

    return explanation.join(' ');
  }
}