# Contex website

A single static page (no build step) for GitHub Pages: `index.html` plus `assets/`.

- **Intro animation:** `assets/intro.js` pans and zooms real app screenshots (`assets/shots/`). Scenes, captions and timing are the `scenes` list at the top.
- **Sign-up form:** set `data-endpoint` on `<form id="signup">` in `index.html` to the email service's form URL. Until then the form says sign-ups open soon. Extra answers are sent as `metadata__<field>` (Buttondown's format), and `?s=agu-poster` in the URL is recorded as the source.
- **Preview locally:** `python3 -m http.server 8931`, then open http://127.0.0.1:8931.
