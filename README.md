# Aslan Khanmammadov — Portfolio

A static, responsive portfolio created for SITE 1101: Principles of Information Systems. It uses semantic HTML, modular CSS, and vanilla JavaScript, with no framework or build step.

## Live demo

https://aslankhanov01-dot.github.io/

The repository is named `aslankhanov01-dot.github.io`, so GitHub Pages serves the site from the domain root.

## Features

- Shared, responsive navigation and GitHub footer link on all pages.
- Home page with profile introduction and interests.
- About page as **Aslan’s World — Explore My Journey**, a top-down pixel-art game with keyboard and touch movement, building collisions, five personal locations, a hidden room, collectibles, a clickable minimap, save/reset, optional sound, full-screen play, and a cinematic completion scene.
- About Quick View that makes the personal profile available without playing.
- Projects rendered from a JavaScript data file, with topic filtering, YouTube thumbnail fallbacks, optional local screenshots, and a privacy-enhanced embedded player.
- Light/dark color palette, keyboard-accessible controls, reduced-motion support, page descriptions, and Open Graph metadata.

## Play Aslan’s World

- Move with **WASD** or the **arrow keys**; on small screens, use the on-screen directional pad.
- Walk up to a building and press **E** (or the on-screen **E** button) to explore its details.
- Collect the gold stars, use the pocket map to set a waypoint, and look off the marked trails for a hidden room.
- Progress saves in this browser. Use **Reset** to start over; sound is off until enabled.
- Open **Quick View** for the About information without entering the game.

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
    pp.jpg                  # Your portrait
    projects/               # Optional local project screenshots
  js/
    about-data.js
    about-game.js
    main.js
    nav.js
    projects-data.js
    projects.js
```

## Run locally

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

Serving the files locally ensures JavaScript modules and browser storage work as expected. No dependency installation or build command is needed.

## Tech

- HTML5 and CSS3
- Vanilla JavaScript ES modules
- Browser APIs: Canvas 2D, `localStorage`, `<dialog>`, pointer and keyboard events, optional Web Audio, and the Fullscreen API
- Google Fonts and YouTube's privacy-enhanced embed host
- GitHub Pages for static hosting

## Personalize before publishing

- The portrait is stored at `assets/images/pp.jpg`.
- The footer and Open Graph URLs point to the live GitHub repository and Pages site.
- Update project descriptions and tags in `assets/js/projects-data.js` as your work evolves.
- For a project screenshot, put the image in `assets/images/projects/` and set that object's `image` field to its relative path.

## AI use

AI assistance was used to implement and refine the site structure, styles, vanilla JavaScript interactions, and the About-page canvas game, including its world rendering, movement, collision handling, and progress systems. AI was also used to review the project documentation. The About game uses the personal information supplied for the portfolio; no additional personal qualifications or achievements were invented. The site owner should review the code and content before submission or publication.
