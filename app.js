const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const historyList = document.getElementById('history-list');
const statTotal = document.getElementById('stat-total');
const statPending = document.getElementById('stat-pending');
const statCompleted = document.getElementById('stat-completed');
const filterSubject = document.getElementById('filter-subject');
const filterStatus = document.getElementById('filter-status');
const filterDue = document.getElementById('filter-due');
const clearAllBtn = document.getElementById('clear-all');

let tasks = [];

const storageKey = 'tototo-homework-tasks';

function loadTasks() {
  const saved = localStorage.getItem(storageKey);
  tasks = saved ? JSON.parse(saved) : [];
}

function saveTasks() {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function getPriorityClass(priority) {
  return priority === '高' ? 'high' : priority === '中' ? 'medium' : 'low';
}

function formatDate(value) {
  if (!value) return '期限なし';
  const date = new Date(value);
  return date.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function filterTasks(items) {
  const subject = filterSubject.value.trim().toLowerCase();
  const status = filterStatus.value;
  const dueValue = filterDue.value;

  return items.filter(task => {
    const matchesSubject = subject === '' || task.subject.toLowerCase().includes(subject);
    const matchesStatus = status === 'all' || (status === 'pending' ? !task.completed : task.completed);
    const matchesDue = dueValue === '' || (task.dueDate && task.dueDate <= dueValue);
    return matchesSubject && matchesStatus && matchesDue;
  });
}

function render() {
  const pendingTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  statTotal.textContent = tasks.length;
  statPending.textContent = pendingTasks.length;
  statCompleted.textContent = completedTasks.length;

  taskList.innerHTML = '';
  historyList.innerHTML = '';

  const activeTasks = filterTasks(pendingTasks);
  const historyTasks = filterTasks(completedTasks);

  if (activeTasks.length === 0) {
    taskList.innerHTML = '<p class="empty-state">現在、表示できる未完了の宿題はありません。</p>';
  }

  if (historyTasks.length === 0) {
    historyList.innerHTML = '<p class="empty-state">完了履歴がありません。宿題を完了するとここに表示されます。</p>';
  }

  activeTasks.forEach(task => {
    taskList.appendChild(createTaskCard(task));
  });

  historyTasks.forEach(task => {
    historyList.appendChild(createTaskCard(task));
  });
}

function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card ${task.completed ? 'completed' : ''}`;

  const header = document.createElement('div');
  header.className = 'task-card-header';
  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title;
  header.appendChild(title);

  const badge = document.createElement('span');
  badge.className = `badge ${getPriorityClass(task.priority)}`;
  badge.textContent = task.priority;
  header.appendChild(badge);

  const meta = document.createElement('div');
  meta.className = 'task-meta';
  meta.innerHTML = `<span>教科: ${task.subject}</span><span>期限: ${formatDate(task.dueDate)}</span><span>${task.completed ? '完了済み' : '未完了'}</span>`;

  const notes = document.createElement('p');
  notes.className = 'task-notes';
  notes.textContent = task.notes || 'メモはありません。';

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'complete';
  toggleBtn.textContent = task.completed ? '未完了に戻す' : '完了にする';
  toggleBtn.addEventListener('click', () => {
    task.completed = !task.completed;
    task.updatedAt = new Date().toISOString();
    saveTasks();
    render();
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete';
  deleteBtn.textContent = '削除';
  deleteBtn.addEventListener('click', () => {
    tasks = tasks.filter(item => item.id !== task.id);
    saveTasks();
    render();
  });

  actions.append(toggleBtn, deleteBtn);
  card.append(header, meta, notes, actions);

  return card;
}

function addTask(event) {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const dueDate = document.getElementById('dueDate').value;
  const priority = document.getElementById('priority').value;
  const notes = document.getElementById('notes').value.trim();

  if (!title || !subject || !dueDate) {
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    title,
    subject,
    dueDate,
    priority,
    notes,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  saveTasks();
  render();
  taskForm.reset();
}

function clearAll() {
  if (!confirm('本当にすべての宿題を削除しますか？ この操作は元に戻せません。')) {
    return;
  }
  tasks = [];
  saveTasks();
  render();
}

function init() {
  loadTasks();
  render();

  taskForm.addEventListener('submit', addTask);
  filterSubject.addEventListener('input', render);
  filterStatus.addEventListener('change', render);
  filterDue.addEventListener('change', render);
  clearAllBtn.addEventListener('click', clearAll);
}

init();
