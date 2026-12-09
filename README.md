# Aslan Khanmammadov — Portfolio

A static, responsive portfolio created for SITE 1101: Principles of Information Systems. It uses semantic HTML, modular CSS, and vanilla JavaScript, with no framework or build step.

## Live demo

https://[USERNAME].github.io/[REPO]/

Replace `[USERNAME]` and `[REPO]` with the GitHub account and repository name. For a repository named `[USERNAME].github.io`, the site is served from the domain root.

## Features

- Shared, responsive navigation and GitHub footer link on all pages.
- Home page with profile introduction and interests.
- Gamified About page with an XP-based quest map, achievements, animated skill tree, local progress saving, reset control, and completion celebration.
- Projects rendered from a JavaScript data file, with topic filtering, YouTube thumbnail fallbacks, optional local screenshots, and a privacy-enhanced embedded player.
- Light/dark color palette, keyboard-accessible controls, reduced-motion support, page descriptions, and Open Graph metadata.

## Project structure

```text
index.html
about.html
projects.html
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
    favicon.svg
    pp.jpeg                 # Add your portrait
    projects/               # Optional local project screenshots
  js/
    about-data.js
    about-game.js
    main.js
    nav.js
    projects-data.js
    projects.js
  resume.pdf                # Add your resume PDF
```

## Run locally

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

Serving the files locally ensures JavaScript modules and browser storage work as expected. No dependency installation or build command is needed.

## Tech

- HTML5 and CSS3
- Vanilla JavaScript ES modules
- Browser APIs: `localStorage`, `IntersectionObserver`, and `<dialog>`
- Google Fonts and YouTube's privacy-enhanced embed host
- GitHub Pages for static hosting

## Personalize before publishing

- Add your portrait as `assets/images/pp.jpeg` and your resume as `assets/resume.pdf`.
- Replace `[USERNAME]` and `[REPO]` in the footer and Open Graph URLs.
- Replace the bracketed prompts in `assets/js/projects-data.js` with your own project details.
- For a project screenshot, put the image in `assets/images/projects/` and set that object's `image` field to its relative path.

## AI use

AI assistance was used to scaffold and refine the page structure, styles, and vanilla JavaScript interactions, and to review the project documentation. The site owner should review and personalize all content, especially project descriptions, before submission or publication.
