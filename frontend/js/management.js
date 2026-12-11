const page = document.body.dataset.page;
const configurations = {
  students: {
    endpoint: '/students',
    label: 'Student',
    tableHeaders: ['Student ID', 'Name', 'Course', 'Year', 'Contact', 'Status', 'Actions'],
  },
  faculty: {
    endpoint: '/faculty',
    label: 'Faculty',
    tableHeaders: ['Faculty ID', 'Name', 'Department', 'Designation', 'Contact', 'Status', 'Actions'],
  },
};

if (!requireAuth()) {
  throw new Error('Authentication required');
}

const config = configurations[page];
const tableHead = document.querySelector('#table-head');
const tableBody = document.querySelector('#table-body');
const searchInput = document.querySelector('#search');
const form = document.querySelector('#record-form');
const dialog = document.querySelector('#record-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const formMessage = document.querySelector('#form-message');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-button');
const secondaryCancelButton = document.querySelector('#cancel-button-secondary');
const addButton = document.querySelector('#add-record');
const loading = document.querySelector('#loading');
let records = [];
let editingId = null;

tableHead.innerHTML = config.tableHeaders.map((header) => `<th>${header}</th>`).join('');

function recordMatches(record, query) {
  const values = page === 'students'
    ? [record.studentId, record.name, record.email, record.phone, record.course, record.status]
    : [record.facultyId, record.name, record.email, record.phone, record.department, record.status];
  return values.some((value) => String(value).toLowerCase().includes(query));
}

function renderRows() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleRecords = query ? records.filter((record) => recordMatches(record, query)) : records;

  if (!visibleRecords.length) {
    tableBody.innerHTML = `<tr><td colspan="${config.tableHeaders.length}" class="empty-state">No ${page} found.</td></tr>`;
    return;
  }

  tableBody.innerHTML = visibleRecords.map((record) => {
    const id = page === 'students' ? record.studentId : record.facultyId;
    const details = page === 'students'
      ? `<td>${escapeHTML(record.course)}</td><td>${escapeHTML(record.year)}</td>`
      : `<td>${escapeHTML(record.department)}</td><td>${escapeHTML(record.designation)}</td>`;
    const contact = `${escapeHTML(record.email)}<span>${escapeHTML(record.phone)}</span>`;

    return `
      <tr>
        <td><strong>${escapeHTML(id)}</strong></td>
        <td>${escapeHTML(record.name)}</td>
        ${details}
        <td>${contact}</td>
        <td><span class="status ${escapeHTML(record.status.toLowerCase().replaceAll(' ', '-'))}">${escapeHTML(record.status)}</span></td>
        <td class="actions">
          <button class="icon-button" data-action="edit" data-id="${escapeHTML(record._id)}" aria-label="Edit ${escapeHTML(record.name)}">Edit</button>
          <button class="icon-button danger" data-action="delete" data-id="${escapeHTML(record._id)}" aria-label="Delete ${escapeHTML(record.name)}">Delete</button>
        </td>
      </tr>`;
  }).join('');
}

async function loadRecords() {
  loading.hidden = false;
  tableBody.innerHTML = '';
  try {
    records = await apiRequest(config.endpoint);
    renderRows();
  } catch (error) {
    tableBody.innerHTML = `<tr><td colspan="${config.tableHeaders.length}" class="empty-state error-text">${escapeHTML(error.message)}</td></tr>`;
  } finally {
    loading.hidden = true;
  }
}

function openDialog(record = null) {
  editingId = record?._id || null;
  form.reset();
  clearMessage(formMessage);
  dialogTitle.textContent = record ? `Edit ${config.label}` : `Add ${config.label}`;
  submitButton.textContent = record ? 'Save changes' : `Add ${config.label}`;

  if (record) {
    for (const [key, value] of Object.entries(record)) {
      if (form.elements.namedItem(key)) {
        form.elements.namedItem(key).value = key === 'joiningDate' ? value.slice(0, 10) : value;
      }
    }
  }

  dialog.showModal();
}

function payloadFromForm() {
  const data = Object.fromEntries(new FormData(form));
  if (page === 'students') {
    data.year = Number(data.year);
    data.semester = Number(data.semester);
  } else {
    data.experienceYears = Number(data.experienceYears);
  }
  return data;
}

addButton.addEventListener('click', () => openDialog());
cancelButton.addEventListener('click', () => dialog.close());
secondaryCancelButton.addEventListener('click', () => dialog.close());
searchInput.addEventListener('input', renderRows);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(formMessage);
  submitButton.disabled = true;

  try {
    await apiRequest(editingId ? `${config.endpoint}/${editingId}` : config.endpoint, {
      method: editingId ? 'PUT' : 'POST',
      body: JSON.stringify(payloadFromForm()),
    });
    dialog.close();
    await loadRecords();
  } catch (error) {
    showMessage(formMessage, error.message);
  } finally {
    submitButton.disabled = false;
  }
});

tableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const record = records.find((item) => item._id === button.dataset.id);
  if (button.dataset.action === 'edit') {
    openDialog(record);
    return;
  }

  if (!window.confirm(`Delete ${record.name}? This action cannot be undone.`)) {
    return;
  }

  button.disabled = true;
  try {
    await apiRequest(`${config.endpoint}/${record._id}`, { method: 'DELETE' });
    await loadRecords();
  } catch (error) {
    window.alert(error.message);
    button.disabled = false;
  }
});

document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', logout);
});

loadRecords();
