const AUTH_KEY = 'collegeAdminToken';

function getToken() {
  return sessionStorage.getItem(AUTH_KEY);
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.href = 'index.html';
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  let response;

  try {
    response = await fetch(`${window.COLLEGE_API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Unable to reach the API. Confirm the backend is running on port 5001.');
  }

  const data = await response.json().catch(() => ({ message: 'The server returned an invalid response' }));
  if (response.status === 401 && path !== '/auth/login') {
    logout();
    throw new Error(data.message || 'Session expired');
  }
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}
