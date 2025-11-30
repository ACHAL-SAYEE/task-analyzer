from datetime import date, timedelta

def calculate_task_score(task):
    today = date.today()
    score = 0

    # Handle missing or invalid fields safely
    due_date = task.get('due_date')
    importance = task.get('importance', 5)
    estimated_hours = task.get('estimated_hours', 1)
    dependencies = task.get('dependencies', [])

    # Convert due_date string to date object if needed
    if isinstance(due_date, str):
        try:
            due_date = date.fromisoformat(due_date)
        except:
            # Invalid date → deprioritize
            return -999

    # --- 1. URGENCY (Deadline Weightage) ---
    days_left = (due_date - today).days

    if days_left < 0:
        score += 100  # Overdue tasks = highest priority
    elif days_left <= 3:
        score += 50
    elif days_left <= 7:
        score += 30
    else:
        score += max(0, 10 - days_left / 10)

    # --- 2. IMPORTANCE ---
    score += importance * 5  # Weighting importance more

    # --- 3. QUICK WINS (Effort-Based) ---
    if estimated_hours <= 1:
        score += 20
    elif estimated_hours <= 3:
        score += 10
    else:
        score -= estimated_hours  # Longer effort = lower priority

    # --- 4. DEPENDENCIES ---
    if dependencies:
        score -= (len(dependencies) * 5)  # If dependent, reduce priority a bit

    return round(score, 2)

def has_circular_dependency(task_id, tasks, visited=None):
    if visited is None:
        visited = set()
    if task_id in visited:
        return True  # circular
    visited.add(task_id)

    for dep_id in tasks.get(task_id, {}).get('dependencies', []):
        if has_circular_dependency(dep_id, tasks, visited):
            return True
    visited.remove(task_id)
    return False
