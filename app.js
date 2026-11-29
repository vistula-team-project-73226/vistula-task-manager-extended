let config, baseUrl, headers;
let editingId = null;

const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-description');
const categorySelect = document.getElementById('task-category');
const submitBtn = document.getElementById('task-submit');
const list = document.getElementById('task-list');
const statusEl = document.getElementById('status-message');
const newCategoryInput = document.getElementById('new-category-name');
const addCategoryBtn = document.getElementById('add-category-button');
const filterCategory = document.getElementById('filter-category');
const filterStatus = document.getElementById('filter-status');

let categories = [];

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.className = isError ? 'error' : '';
}

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}/${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function loadCategories() {
  try {
    categories = await api('categories?select=*&order=id.asc');
    fillCategorySelects();
  } catch (e) {
    setStatus('Could not load categories: ' + e.message, true);
  }
}

function fillCategorySelects() {
  const formValue = categorySelect.value;
  const filterValue = filterCategory.value;

  categorySelect.innerHTML = '<option value="">No category</option>';
  filterCategory.innerHTML = '<option value="">All categories</option>';

  categories.forEach(c => {
    categorySelect.add(new Option(c.name, c.id));
    filterCategory.add(new Option(c.name, c.id));
  });

  categorySelect.value = formValue;
  filterCategory.value = filterValue;
}

async function addCategory() {
  const name = newCategoryInput.value.trim();
  if (!name) { setStatus('Category name is required.', true); return; }
  try {
    await api('categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ name })
    });
    newCategoryInput.value = '';
    setStatus('Category added.');
    await loadCategories();
    loadTasks();
  } catch (e) {
    setStatus('Could not add category: ' + e.message, true);
  }
}

async function loadTasks() {
  try {
    let query = 'tasks?select=*,categories(name)&order=id.asc';
    if (filterCategory.value) query += `&category_id=eq.${filterCategory.value}`;
    if (filterStatus.value) query += `&completed=eq.${filterStatus.value}`;

    const tasks = await api(query);
    render(tasks);
    const filtered = filterCategory.value || filterStatus.value;
    setStatus(tasks.length ? '' : (filtered ? 'No tasks match the filters.' : 'No tasks yet. Add one above.'));
  } catch (e) {
    setStatus('Could not load tasks: ' + e.message, true);
  }
}

function render(tasks) {
  list.innerHTML = '';
  tasks.forEach(t => {
    const item = document.createElement('div');
    item.className = 'task-item' + (t.completed ? ' done' : '');
    item.dataset.id = t.id;

    const title = document.createElement('p');
    title.className = 'task-title';
    title.textContent = t.title;

    const desc = document.createElement('p');
    desc.className = 'task-description';
    desc.textContent = t.description || '';

    const cat = document.createElement('span');
    cat.className = 'task-category';
    cat.textContent = t.categories ? t.categories.name : 'No category';

    const status = document.createElement('p');
    status.className = 'task-status';
    status.textContent = t.completed ? 'Completed' : 'Not completed';

    const catChange = document.createElement('select');
    catChange.className = 'change-category';
    catChange.setAttribute('aria-label', 'Change category');
    catChange.add(new Option('No category', ''));
    categories.forEach(c => catChange.add(new Option(c.name, c.id)));
    catChange.value = t.category_id === null ? '' : t.category_id;
    catChange.addEventListener('change', () => changeCategory(t.id, catChange.value));

    const toggle = document.createElement('button');
    toggle.className = 'toggle-task';
    toggle.textContent = t.completed ? 'Mark incomplete' : 'Mark complete';
    toggle.addEventListener('click', () => toggleTask(t));

    const edit = document.createElement('button');
    edit.className = 'edit-task';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => startEdit(t));

    const del = document.createElement('button');
    del.className = 'delete-task';
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteTask(t.id));

    item.append(title, desc, cat, status, catChange, toggle, edit, del);
    list.appendChild(item);
  });
}

function startEdit(t) {
  editingId = t.id;
  titleInput.value = t.title;
  descInput.value = t.description || '';
  categorySelect.value = t.category_id === null ? '' : t.category_id;
  submitBtn.textContent = 'Save changes';
  titleInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  submitBtn.textContent = 'Add task';
}

async function changeCategory(id, value) {
  try {
    await api(`tasks?id=eq.${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: value === '' ? null : Number(value) })
    });
    setStatus('Category changed.');
    loadTasks();
  } catch (e) {
    setStatus('Could not change category: ' + e.message, true);
  }
}

async function toggleTask(t) {
  try {
    await api(`tasks?id=eq.${t.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !t.completed })
    });
    setStatus('Task updated.');
    loadTasks();
  } catch (e) {
    setStatus('Could not update task: ' + e.message, true);
  }
}

async function deleteTask(id) {
  try {
    await api(`tasks?id=eq.${id}`, { method: 'DELETE' });
    if (editingId === id) resetForm();
    setStatus('Task deleted.');
    loadTasks();
  } catch (e) {
    setStatus('Could not delete task: ' + e.message, true);
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const body = {
    title: titleInput.value.trim(),
    description: descInput.value.trim(),
    category_id: categorySelect.value === '' ? null : Number(categorySelect.value)
  };
  if (!body.title) { setStatus('Title is required.', true); return; }
  try {
    if (editingId === null) {
      await api('tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(body)
      });
      setStatus('Task added.');
    } else {
      await api(`tasks?id=eq.${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      setStatus('Task saved.');
    }
    resetForm();
    loadTasks();
  } catch (e) {
    setStatus('Could not save task: ' + e.message, true);
  }
});

addCategoryBtn.addEventListener('click', addCategory);
filterCategory.addEventListener('change', loadTasks);
filterStatus.addEventListener('change', loadTasks);

async function init() {
  try {
    const res = await fetch('config.json');
    config = await res.json();
    baseUrl = `${config.supabaseUrl}/rest/v1`;
    headers = {
      apikey: config.supabasePublishableKey,
      Authorization: `Bearer ${config.supabasePublishableKey}`
    };
    await loadCategories();
    loadTasks();
  } catch (e) {
    setStatus('Could not load configuration: ' + e.message, true);
  }
}

init();