# Personal Portfolio

A static, mobile-friendly portfolio for **SITE 1101: Principles of Information Systems**, built with HTML, CSS, and vanilla JavaScript. It has no framework or build step and can be hosted directly with GitHub Pages.

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects

## Project structure

```text
assets/
  css/
    base.css
    components.css
    layout.css
    pages/
      about.css
      home.css
      projects.css
  images/
    pp.jpeg
    projects/
  js/
    about-data.js
    about-game.js
    main.js
    nav.js
    projects-data.js
    projects.js
```

The About page includes a quest-based player profile; quest progress is saved in browser local storage. Add your portrait at `assets/images/pp.jpeg` and your PDF at `assets/resume.pdf` to enable the profile image and resume download. Replace `[USERNAME]` and `[REPO]` in the GitHub links with your account and repository before publishing.

The Projects page renders cards from `assets/js/projects-data.js`; replace the bracketed description prompts with your project details. Add local project screenshots under `assets/images/projects/` and set the matching project's `image` field to that relative path; otherwise the card uses its YouTube thumbnail.

## Preview locally

Open `index.html` in a browser. No installation or build command is required.

## Publish with GitHub Pages

Push this repository to GitHub, then select the `main` branch and root (`/`) folder under **Settings → Pages**.
