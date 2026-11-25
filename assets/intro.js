// Intro animation: real app screenshots, panned and zoomed, with captions.
// render(t) is a pure function of time, so the same timeline plays live in the
// page and can be exported frame by frame to a video (window.introSeek).
(function () {
  const W = 2880, H = 1800;            // screenshot size in pixels
  const FULL = { x: 0, y: 0, w: W };
  const S = 'assets/shots/';

  // Regions are in screenshot pixels; height follows the 16:10 frame.
  const scenes = [
    { card: 'title', dur: 3.6 },
    { img: '01-start', dur: 5, from: FULL, to: { x: 1900, y: 40, w: 980 },
      ring: { x: 2130, y: 140, w: 380, h: 140, at: 1.8 },
      cap: 'Every paper in your project, with its PDF and your tags.' },
    { img: '04-pdf', dur: 5.5, from: FULL, to: { x: 1520, y: 700, w: 1000 },
      ring: { x: 1640, y: 985, w: 560, h: 70, at: 2.0 },
      cap: 'Read and highlight PDFs right next to your notes.' },
    { img: '02b-mention', dur: 4.6, from: { x: 300, y: 500, w: 1700 }, to: { x: 440, y: 700, w: 1240 },
      ring: { x: 640, y: 1000, w: 840, h: 82, at: 1.4 },
      cap: 'Type @ to cite a paper while you write.' },
    { img: '02c-cited', dur: 3.2, from: { x: 440, y: 700, w: 1240 }, to: { x: 460, y: 690, w: 1200 },
      cap: 'Each citation stays linked to its paper.' },
    { img: '02-draft', dur: 5, from: { x: 300, y: 200, w: 1800 }, to: { x: 1100, y: 520, w: 1000 },
      ring: { x: 1430, y: 664, w: 430, h: 64, at: 1.9 },
      cap: 'Quote a passage. The chip jumps back to the exact spot in the PDF.' },
    { img: '02-draft', dur: 4.8, from: { x: 300, y: 600, w: 1800 }, to: { x: 500, y: 860, w: 1500 },
      ring: { x: 1180, y: 1200, w: 360, h: 360, at: 1.7 },
      cap: 'Keep a reading list as a table inside your notes.' },
    { img: '07-bib', dur: 5.6, from: { x: 500, y: 300, w: 1060 }, to: { x: 500, y: 1080, w: 1060 },
      cap: 'Build the reference list in one click, in the style you need.' },
    { img: '06-library', dur: 4, from: FULL, to: { x: 0, y: 0, w: 2500 },
      cap: 'One library across all your projects. Syncs with Zotero.' },
    { card: 'end', dur: 5 },
  ];
  let total = 0;
  scenes.forEach((s) => { s.start = total; total += s.dur; });
  const FADE = 0.4;

  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;

  function build(root) {
    const stage = root.querySelector('.intro-stage');
    const els = scenes.map((s) => {
      const el = document.createElement('div');
      el.className = 'intro-scene';
      if (s.card) {
        el.classList.add('intro-card', 'intro-card--' + s.card);
        el.innerHTML = s.card === 'title'
          ? '<img src="assets/icon.png" alt=""><div class="ic-name">Contex</div><div class="ic-line">Your papers, PDFs and notes in one place.</div>'
          : '<img src="assets/icon.png" alt=""><div class="ic-line">Local-first: your library stays on your computer.</div><div class="ic-sub">Free early access · Mac (Apple Silicon)</div>';
      } else {
        el.innerHTML = `<div class="intro-layer"><img src="${S}${s.img}.webp" alt="" draggable="false">${s.ring ? '<div class="intro-ring"></div>' : ''}</div>`;
        const r = el.querySelector('.intro-ring');
        if (r) Object.assign(r.style, {
          left: (s.ring.x / W * 100) + '%', top: (s.ring.y / H * 100) + '%',
          width: (s.ring.w / W * 100) + '%', height: (s.ring.h / H * 100) + '%',
        });
      }
      stage.appendChild(el);
      return el;
    });
    const cap = root.querySelector('.intro-caption');
    const bar = root.querySelector('.intro-progress span');

    function render(t) {
      t = ((t % total) + total) % total;
      let caption = '';
      scenes.forEach((s, i) => {
        const el = els[i];
        const local = t - s.start;
        // Fade in at the start and out at the end of its own time (a short dip, never two
        // screenshots on top of each other).
        let op = 0;
        if (local >= 0 && local < s.dur) op = Math.min(clamp(local / FADE, 0, 1), clamp((s.dur - local) / (FADE * 0.6), 0, 1));
        el.style.opacity = op;
        el.style.zIndex = i;
        if (!op) { el.style.visibility = 'hidden'; return; }
        el.style.visibility = 'visible';
        if (local >= 0 && local < s.dur && s.cap) caption = s.cap;
        if (s.card) {
          const u = clamp(local / s.dur, 0, 1);
          el.style.setProperty('--u', u.toFixed(4));
          return;
        }
        const u = ease(clamp(local / s.dur, 0, 1));
        const x = lerp(s.from.x, s.to.x, u), y = lerp(s.from.y, s.to.y, u), w = lerp(s.from.w, s.to.w, u);
        const z = W / w;
        const layer = el.firstChild;
        layer.style.transform = `scale(${z}) translate(${-x / W * 100}%, ${-y / H * 100}%)`;
        const ring = layer.querySelector('.intro-ring');
        if (ring) {
          const a = clamp((local - s.ring.at) / 0.45, 0, 1);
          ring.style.opacity = a;
          ring.style.borderWidth = (3 / z) + 'px';
          ring.style.borderRadius = (10 / z) + 'px';
          ring.style.boxShadow = `0 0 0 ${(9 / z) * (1 - a) + 4 / z}px rgba(234, 88, 12, ${0.25 * a})`;
          ring.style.transform = `scale(${1.12 - 0.12 * ease(a)})`;
        }
      });
      if (cap.textContent !== caption) {
        cap.textContent = caption;
        cap.classList.toggle('is-empty', !caption);
      }
      if (bar) bar.style.width = (t / total * 100).toFixed(2) + '%';
    }

    // Live playback.
    let playing = false, t0 = null, offset = 0, raf = 0;
    const btn = root.querySelector('.intro-play');
    const tick = (now) => {
      if (t0 === null) t0 = now;
      render(offset + (now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    const play = () => { if (playing) return; playing = true; t0 = null; raf = requestAnimationFrame(tick); root.classList.remove('is-paused'); if (btn) btn.setAttribute('aria-label', 'Pause'); };
    const pause = () => {
      playing = false; cancelAnimationFrame(raf);
      if (t0 !== null) offset += (performance.now() - t0) / 1000;
      t0 = null;
      root.classList.add('is-paused'); if (btn) btn.setAttribute('aria-label', 'Play');
    };
    if (btn) btn.addEventListener('click', () => (playing ? pause() : play()));
    const prog = root.querySelector('.intro-progress');
    if (prog) prog.addEventListener('click', (e) => {
      const r = prog.getBoundingClientRect();
      offset = clamp((e.clientX - r.left) / r.width, 0, 1) * total; t0 = null;
      if (!playing) render(offset);
    });

    window.introSeek = (t) => { pause(); offset = t; render(t); };
    window.introTotal = total;

    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || /[?&]still\b/.test(location.search)) { render(scenes[2].start + 3); pause(); }
    else {
      // Only run while on screen.
      render(0);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => es.forEach((e) => {
          if (e.isIntersecting && !root.dataset.userPaused) play(); else if (playing) pause();
        })).observe(root);
        if (btn) btn.addEventListener('click', () => { if (playing) delete root.dataset.userPaused; else root.dataset.userPaused = '1'; });
      } else play();
    }
  }

  document.querySelectorAll('.intro').forEach(build);
})();
