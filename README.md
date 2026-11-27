# contex website

A single static page (no build step), published with GitHub Pages at https://contexapp.github.io/: `index.html` plus `assets/`.

- **Sign-up form:** submissions go to a Google Sheet through a Google Apps Script web app. Its URL is in `data-endpoint` on `<form id="signup">` in `index.html`; the script and setup steps are in `apps-script/Code.gs`. A `?s=...` in the page URL (for example `?s=agu-poster`) is saved as the sign-up's source.
- **Videos:** web-ready demo videos are in `assets/videos/`, with still preview images in `assets/posters/`. The original recordings are kept locally in `video-sources/`, which git ignores.
- **Preview locally:** `python3 -m http.server 8931`, then open http://127.0.0.1:8931.
