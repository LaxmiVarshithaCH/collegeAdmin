const form = document.querySelector('#login-form');
const message = document.querySelector('#login-message');
const submitButton = form.querySelector('button[type="submit"]');

if (sessionStorage.getItem(AUTH_KEY)) {
  window.location.href = 'students.html';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(message);
  submitButton.disabled = true;
  submitButton.textContent = 'Signing in...';

  const formData = new FormData(form);
  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: formData.get('username'),
        password: formData.get('password'),
      }),
    });
    sessionStorage.setItem(AUTH_KEY, data.token);
    window.location.href = 'students.html';
  } catch (error) {
    showMessage(message, error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Sign in';
  }
});
