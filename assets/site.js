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

  // Autoplay. Some phones block videos from starting on their own (e.g. iPhone
  // Low Power Mode). When that happens, show the play button, and start the
  // video at the visitor's next touch or click, which phones do allow.
  const blocked = new Set();
  const autoPlay = (v) => {
    v.play().then(() => blocked.delete(v)).catch(() => { v.controls = true; blocked.add(v); });
  };
  const onScreen = (v) => {
    const r = v.getBoundingClientRect();
    const seenHeight = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return r.height > 0 && seenHeight >= r.height / 2 && getComputedStyle(v).visibility !== 'hidden';
  };
  const retryBlocked = () => {
    blocked.forEach((v) => {
      if (onScreen(v)) v.play().then(() => { v.controls = false; blocked.delete(v); }).catch(() => {});
    });
  };
  addEventListener('touchend', retryBlocked, { passive: true });
  addEventListener('click', retryBlocked);

  // Demo videos play while at least half on screen and pause when scrolled
  // away. Visitors who ask for reduced motion get play controls instead.
  const demos = document.querySelectorAll('video.demo');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    demos.forEach((v) => (v.controls = true));
  } else {
    const seen = new IntersectionObserver((entries) => {
      for (const { target: v, isIntersecting } of entries) {
        if (isIntersecting) autoPlay(v);
        else v.pause();
      }
    }, { threshold: 0.5 });
    demos.forEach((v) => seen.observe(v));
  }

  // Feature demos.
  // Desktop: hovering (mouse) or tapping/pressing a heading shows its demo. The
  //   demos are stacked, so switching is instant. Each starts from the
  //   beginning when shown, plays only while on screen, and moves on to the
  //   next feature when it ends.
  // Phones (layout in style.css): each heading has its own demo below it, and
  //   every demo loops and plays whenever it's on screen.
  // Visitors who ask for reduced motion get play controls instead of autoplay.
  const stage = document.querySelector('.feature-stage');
  const features = [...document.querySelectorAll('.feature')];
  const phone = matchMedia('(max-width: 819px)');
  if (stage) {
    const clips = [...stage.querySelectorAll('video')];
    const hasIO = 'IntersectionObserver' in window;
    let current = 0;
    let stageOnScreen = !hasIO;
    const clipOnScreen = new Set(hasIO ? [] : clips);
    const play = (v) => { if (!reduceMotion) autoPlay(v); };

    const playCurrent = () => { if (stageOnScreen) play(clips[current]); };
    const showFeature = (i) => {
      if (phone.matches || i === current) return;
      clips[current].pause();
      current = i;
      features.forEach((b, j) => {
        b.classList.toggle('is-active', j === i);
        b.setAttribute('aria-pressed', j === i);
      });
      clips.forEach((v, j) => v.classList.toggle('is-active', j === i));
      clips[i].currentTime = 0;
      playCurrent();
    };

    // Switch behaviour when the screen crosses the phone/desktop width.
    const applyMode = () => {
      clips.forEach((v) => { v.loop = phone.matches; v.pause(); });
      if (phone.matches) clips.forEach((v) => { if (clipOnScreen.has(v)) play(v); });
      else playCurrent();
    };

    if (reduceMotion) clips.forEach((v) => (v.controls = true));
    features.forEach((btn, i) => {
      btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showFeature(i); });
      btn.addEventListener('click', () => showFeature(i));
    });
    clips.forEach((v, i) => v.addEventListener('ended', () => {
      if (!phone.matches && i === current && !reduceMotion) showFeature((i + 1) % clips.length);
    }));
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        stageOnScreen = entry.isIntersecting;
        if (phone.matches) return;
        if (stageOnScreen) playCurrent(); else clips[current].pause();
      }, { threshold: 0.5 }).observe(stage);
      const each = new IntersectionObserver((entries) => {
        for (const { target: v, isIntersecting } of entries) {
          if (isIntersecting) clipOnScreen.add(v); else clipOnScreen.delete(v);
          if (!phone.matches) continue;
          if (isIntersecting) play(v); else v.pause();
        }
      }, { threshold: 0.5 });
      clips.forEach((v) => each.observe(v));
    }
    phone.addEventListener('change', applyMode);
    applyMode();
  }

  // Where sign-ups go: set data-endpoint on the form to the Google Apps Script
  // web app URL (see apps-script/Code.gs). Until then nothing is saved.
  const form = document.getElementById('signup');
  if (!form) return;
  const msg = form.querySelector('.form-msg');
  const source = new URLSearchParams(location.search).get('s') || 'web';

  // "Other" write-in boxes: shown only when Other is picked. A hidden box is
  // disabled so its text isn't sent.
  const toggleOther = (show, box) => {
    box.hidden = !show;
    box.querySelector('input').disabled = !show;
  };
  for (const name of ['role', 'field']) {
    const select = form.elements[name];
    const box = form.elements[name + '_other'].closest('label');
    select.addEventListener('change', () => toggleOther(select.value === 'Other', box));
  }
  const toolsOther = form.tools_other.closest('label');
  const toolsOtherBox = form.querySelector('input[name=tools][value=Other]');
  toolsOtherBox.addEventListener('change', () => toggleOther(toolsOtherBox.checked, toolsOther));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'Please enter a valid email address.'; form.email.focus(); return; }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { msg.textContent = 'Thanks! We’ll be in touch soon.'; return; }
    // Sent as plain form fields, one spreadsheet column each (see apps-script/Code.gs).
    const data = new FormData(form);
    const out = new URLSearchParams();
    for (const [k, v] of data.entries()) if (k !== 'tools' && v.trim()) out.set(k, v.trim());
    out.set('email', email);
    out.set('tools', data.getAll('tools').join(', '));
    out.set('source', source);
    // Thank people straight away; Google takes a few seconds to save the row.
    // keepalive lets the request finish even if they close the tab. If it
    // fails outright (e.g. offline), bring the form back with their answers.
    const fields = form.querySelectorAll('label, fieldset, button');
    fields.forEach((el) => (el.style.display = 'none'));
    msg.textContent = 'Thanks! We’ll be in touch.';
    try {
      await fetch(endpoint, { method: 'POST', body: out, mode: 'no-cors', keepalive: true });
    } catch (err) {
      fields.forEach((el) => (el.style.display = ''));
      msg.textContent = 'That didn’t go through. Please try again in a moment.';
    }
  });
})();
