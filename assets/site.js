// Contour lines behind the hero (echoing the app icon), and the sign-up form.
(function () {
  const svg = document.querySelector('.contours');
  if (svg) {
    const paths = [];
    for (let k = 0; k < 16; k++) {
      const base = -40 + k * 44;
      let d = '';
      for (let x = -20; x <= 1220; x += 20) {
        const y = base + 38 * Math.sin(x / 210 + k * 0.35) + 22 * Math.sin(x / 97 - k * 0.6) + 0.06 * k * (x - 600) * Math.sin(k);
        d += (x === -20 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
      paths.push(`<path d="${d}"/>`);
    }
    svg.innerHTML = paths.join('');
  }

  // Where sign-ups go: set data-endpoint on the form to the email service's
  // form URL (e.g. Buttondown's embed-subscribe URL). Until then the form says so.
  const form = document.getElementById('signup');
  if (!form) return;
  const msg = form.querySelector('.form-msg');
  const source = new URLSearchParams(location.search).get('s') || 'web';
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'Please enter a valid email address.'; form.email.focus(); return; }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { msg.textContent = 'Sign-ups open very soon. Please check back in a day or two.'; return; }
    const data = new FormData(form);
    const tools = data.getAll('tools').join(', ');
    data.delete('tools');
    // Buttondown keeps extra fields as metadata__<name>.
    const out = new FormData();
    out.set('email', email);
    out.set('tag', source);
    for (const [k, v] of data.entries()) if (k !== 'email' && v) out.set('metadata__' + k, v);
    if (tools) out.set('metadata__tools', tools);
    out.set('metadata__source', source);
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await fetch(endpoint, { method: 'POST', body: out, mode: 'no-cors' });
      form.querySelectorAll('label, fieldset, button').forEach((el) => (el.style.display = 'none'));
      msg.textContent = 'Thanks! Check your inbox to confirm your email.';
    } catch (err) {
      btn.disabled = false;
      msg.textContent = 'That didn’t go through. Please try again in a moment.';
    }
  });
})();
