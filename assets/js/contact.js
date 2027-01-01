import { CONTACT_EMAIL } from './config.js';

// Messages go through FormSubmit. The first submission sends an activation
// link to the address, which must be clicked once before messages arrive.
export function initContact() {
  if (!CONTACT_EMAIL) return;
  const form = document.getElementById('contact-form');
  const status = document.getElementById('status');
  const button = form.querySelector('button[type=submit]');
  const link = document.getElementById('email-link');
  link.href = `mailto:${CONTACT_EMAIL}`;
  link.textContent = CONTACT_EMAIL;
  document.getElementById('email-row').hidden = false;
  document.getElementById('no-form').hidden = true;
  form.hidden = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll('[required]')];
    fields.forEach((f) => f.setAttribute('aria-invalid', String(!f.value.trim() || !f.checkValidity())));
    const bad = fields.find((f) => f.getAttribute('aria-invalid') === 'true');
    if (bad) {
      status.textContent = bad.type === 'email' && bad.value ? 'Enter a valid email address.' : `Enter your ${bad.name}.`;
      bad.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 15000);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _subject: `Portfolio message from ${data.name}` }),
        signal: abort.signal,
      });
      const body = await res.json();
      if (!res.ok || String(body.success) !== 'true') throw new Error(body.message);
      form.reset();
      status.textContent = 'Message sent. Thank you.';
    } catch {
      const fallback = document.createElement('a');
      fallback.href = `mailto:${CONTACT_EMAIL}?body=${encodeURIComponent(data.message)}`;
      fallback.textContent = 'send it from your email app';
      status.replaceChildren('Your message wasn’t sent. Try again, or ', fallback, '.');
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
}
