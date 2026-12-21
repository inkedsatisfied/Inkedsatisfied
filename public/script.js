const form = document.querySelector('#booking-form');
const statusEl = document.querySelector('#form-status');
document.querySelector('#year').textContent = new Date().getFullYear();
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = 'SENDING REQUEST…'; statusEl.textContent = '';
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to send request.');
    form.reset(); statusEl.textContent = result.message + (result.confirmationSent ? ' A confirmation email has been sent.' : '');
  } catch (error) { statusEl.textContent = error.message; }
  finally { button.disabled = false; button.innerHTML = 'SEND APPOINTMENT REQUEST <span>↗</span>'; }
});
