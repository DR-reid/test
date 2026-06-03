/**
 * Task Management
 */

const Tasks = {
  tasks: [],
  activeTaskId: null,
  onChange: null,
};

Tasks.init = function(tasks) {
  Tasks.tasks = tasks || [];
  Tasks.render();
};

Tasks.add = function(title) {
  const task = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    title: title.trim(),
    pomodoros: 0,
    completed: false,
    createdAt: new Date().toISOString()
  };
  Tasks.tasks.unshift(task);
  Tasks.render();
  Tasks.emitChange();
  return task;
};

Tasks.remove = function(id) {
  Tasks.tasks = Tasks.tasks.filter(t => t.id !== id);
  if (Tasks.activeTaskId === id) {
    Tasks.activeTaskId = null;
    Tasks.updateActiveLabel();
  }
  Tasks.render();
  Tasks.emitChange();
};

Tasks.toggleDone = function(id) {
  const task = Tasks.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    Tasks.render();
    Tasks.emitChange();
  }
};

Tasks.setActive = function(id) {
  if (Tasks.activeTaskId === id) {
    Tasks.activeTaskId = null;
  } else {
    const task = Tasks.tasks.find(t => t.id === id);
    if (task && !task.completed) {
      Tasks.activeTaskId = id;
    }
  }
  Timer.activeTaskId = Tasks.activeTaskId;
  Tasks.updateActiveLabel();
  Tasks.render();
  Tasks.emitChange();
};

Tasks.incrementPomodoro = function() {
  if (Tasks.activeTaskId) {
    const task = Tasks.tasks.find(t => t.id === Tasks.activeTaskId);
    if (task) {
      task.pomodoros++;
      Tasks.render();
      Tasks.emitChange();
    }
  }
};

Tasks.updateActiveLabel = function() {
  const label = document.getElementById('active-task-label');
  const nameEl = document.getElementById('active-task-name');

  if (Tasks.activeTaskId) {
    const task = Tasks.tasks.find(t => t.id === Tasks.activeTaskId);
    if (task) {
      label.classList.remove('hidden');
      nameEl.textContent = task.title;
    }
  } else {
    label.classList.add('hidden');
  }
};

Tasks.render = function() {
  const list = document.getElementById('task-list');

  list.innerHTML = Tasks.tasks.map(task => `
    <li class="task-item ${task.id === Tasks.activeTaskId ? 'active' : ''}" data-id="${task.id}">
      <div class="task-checkbox ${task.completed ? 'done' : ''}" data-action="toggle" data-id="${task.id}"></div>
      <span class="task-title ${task.completed ? 'done' : ''}" data-action="activate" data-id="${task.id}">${escapeHtml(task.title)}</span>
      ${task.pomodoros > 0 ? `<span class="task-pomos">🍅${task.pomodoros}</span>` : ''}
      <button class="task-delete" data-action="delete" data-id="${task.id}">✕</button>
    </li>
  `).join('');

  // Event delegation
  list.onclick = (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;

    switch (action) {
      case 'toggle':
        Tasks.toggleDone(id);
        break;
      case 'activate':
        Tasks.setActive(id);
        break;
      case 'delete':
        Tasks.remove(id);
        break;
    }
  };
};

Tasks.emitChange = function() {
  if (Tasks.onChange) Tasks.onChange(Tasks.tasks);
};

Tasks.getTasks = function() {
  return Tasks.tasks;
};

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
