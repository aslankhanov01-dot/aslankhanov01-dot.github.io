import { aboutGameData } from "./about-data.js";

const SAVE_KEY = "aslan-world-progress-v1";
const LEGACY_SAVE_KEY = "aslan-portfolio-about-progress-v1";
const WORLD = { width: 1760, height: 1160 };
const MAIN_COUNT = aboutGameData.nodes.length;
const LOCATION_XP = 25;
const STAR_XP = 10;
const SECRET_XP = 50;
const TILE_SIZE = 32;

const LOCATION_LAYOUT = {
  education: { x: 265, y: 338, placeName: "University Building", building: { x: 145, y: 145, w: 240, h: 150 }, style: "university", sign: "ADA UNIVERSITY" },
  skills: { x: 780, y: 338, placeName: "Programming Lab", building: { x: 665, y: 145, w: 230, h: 150 }, style: "lab", sign: "PROGRAMMING LAB" },
  languages: { x: 1245, y: 338, placeName: "Language Center", building: { x: 1130, y: 145, w: 230, h: 150 }, style: "language", sign: "LANGUAGE CENTER" },
  interests: { x: 270, y: 922, placeName: "Interests Zone", building: { x: 145, y: 750, w: 250, h: 155 }, style: "interests", sign: "INTERESTS" },
  projects: { x: 1230, y: 922, placeName: "Project Center", building: { x: 1095, y: 750, w: 270, h: 155 }, style: "projects", sign: "PROJECTS" }
};

const SECRET_LAYOUT = {
  x: 1590,
  y: 925,
  building: { x: 1515, y: 765, w: 160, h: 128 },
  style: "secret",
  sign: "?"
};

const ROADS = [
  { x: 0, y: 515, w: WORLD.width, h: 94 },
  { x: 815, y: 0, w: 100, h: WORLD.height },
  { x: 0, y: 326, w: 1430, h: 54 },
  { x: 238, y: 326, w: 58, h: 650 },
  { x: 1205, y: 326, w: 75, h: 650 },
  { x: 1400, y: 326, w: 56, h: 650 },
  { x: 0, y: 925, w: 1705, h: 66 }
];

const STARS = [
  { id: "star-west", x: 485, y: 305 },
  { id: "star-north", x: 1048, y: 305 },
  { id: "star-south", x: 855, y: 945 },
  { id: "star-east", x: 1450, y: 559 },
  { id: "star-grove", x: 1480, y: 1000 }
];

const PALETTE = {
  grass: ["#769660", "#7d9c65", "#718e5c", "#829f69"],
  road: "#c5ad7b",
  roadEdge: "#8f7955",
  roof: {
    university: ["#738a70", "#50674f"],
    lab: ["#6d8d91", "#496e73"],
    language: ["#b18c60", "#8b684d"],
    interests: ["#9a9562", "#747c4d"],
    projects: ["#977c68", "#785d57"],
    secret: ["#77748c", "#5a5770"]
  }
};

const canvas = document.querySelector("#world-canvas");
const context = canvas?.getContext("2d");
const playfield = document.querySelector("#playfield");
const gameFrame = document.querySelector("#game-frame");
const miniMap = document.querySelector("#minimap-canvas");
const miniContext = miniMap?.getContext("2d");
const discoveryCount = document.querySelector("#discovery-count");
const discoveryProgress = document.querySelector("#discovery-progress");
const discoveryFill = document.querySelector("#discovery-fill");
const xpCount = document.querySelector("#xp-count");
const starCount = document.querySelector("#star-count");
const interactionPrompt = document.querySelector("#interaction-prompt");
const promptLocation = document.querySelector("#prompt-location");
const gameToast = document.querySelector("#game-toast");
const waypointList = document.querySelector("#waypoint-list");
const achievementList = document.querySelector("#achievement-list");
const locationDialog = document.querySelector("#location-dialog");
const dialogClose = document.querySelector("#dialog-close");
const dialogTitle = document.querySelector("#location-title");
const dialogSummary = document.querySelector("#dialog-summary");
const dialogDetails = document.querySelector("#location-details");
const dialogEmblem = document.querySelector("#dialog-emblem");
const dialogCategory = document.querySelector("#dialog-category");
const dialogKicker = document.querySelector("#dialog-kicker");
const dialogReward = document.querySelector("#dialog-reward");
const locationLink = document.querySelector("#location-link");
const soundToggle = document.querySelector("#sound-toggle");
const fullscreenToggle = document.querySelector("#fullscreen-toggle");
const resetButton = document.querySelector("#reset-game");
const completionScene = document.querySelector("#completion-scene");
const completionContinue = document.querySelector("#completion-continue");
const mainLocations = aboutGameData.nodes.map((node) => ({ ...node, ...LOCATION_LAYOUT[node.id] }));

if (
  canvas &&
  context &&
  miniMap &&
  miniContext &&
  playfield &&
  gameFrame &&
  discoveryCount &&
  discoveryProgress &&
  discoveryFill &&
  xpCount &&
  starCount &&
  interactionPrompt &&
  promptLocation &&
  gameToast &&
  waypointList &&
  achievementList &&
  locationDialog &&
  dialogClose &&
  dialogTitle &&
  dialogSummary &&
  dialogDetails &&
  dialogEmblem &&
  dialogCategory &&
  dialogKicker &&
  dialogReward &&
  locationLink &&
  soundToggle &&
  fullscreenToggle &&
  resetButton &&
  completionScene &&
  completionContinue
) {
  const keysDown = new Set();
  const touchDirections = new Set();
  const obstacles = createObstacles();
  const trees = createTrees();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const player = { x: 820, y: 640, facing: "down", moving: false, walkTime: 0, speed: 184 };
  const camera = { x: 0, y: 0 };
  let state;
  let nearbyLocation = null;
  let waypoint = null;
  let soundEnabled = false;
  let audioContext = null;
  let toastTimer = 0;
  let lastFrameTime = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let pixelRatio = 1;
  let returnFocusTo = canvas;

  state = loadProgress();
  renderWaypoints();
  renderAchievements();
  updateHud();
  resizeCanvases();
  updateCamera();
  renderMiniMap();

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeCanvases).observe(playfield);
  } else {
    window.addEventListener("resize", resizeCanvases);
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", clearMovement);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearMovement();
    }
  });

  canvas.addEventListener("pointerdown", () => canvas.focus());
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  miniMap.addEventListener("click", setCustomWaypoint);
  dialogClose.addEventListener("click", () => locationDialog.close());
  locationDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      locationDialog.close();
    }
  });
  locationDialog.addEventListener("close", () => {
    if (!completionScene.hidden) {
      completionContinue.focus();
    } else if (returnFocusTo?.isConnected) {
      returnFocusTo.focus();
    }
    nearbyLocation = null;
    updateInteractionPrompt();
  });
  locationDialog.addEventListener("click", (event) => {
    if (event.target === locationDialog) {
      locationDialog.close();
    }
  });
  soundToggle.addEventListener("click", toggleSound);
  fullscreenToggle.addEventListener("click", toggleFullscreen);
  resetButton.addEventListener("click", resetGame);
  completionContinue.addEventListener("click", () => {
    completionScene.hidden = true;
    canvas.focus();
  });
  document.addEventListener("fullscreenchange", updateFullscreenButton);
  bindTouchControls();

  updateAchievements();
  updateInteractionPrompt();

  if (state.discovered.length > 0) {
    showToast(`Welcome back. ${state.discovered.length} location${state.discovered.length === 1 ? "" : "s"} already found.`);
  }

  requestAnimationFrame(frame);

  function loadProgress() {
    const emptyState = { discovered: [], collected: [], secretFound: false, completionShown: false };

    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        return validateProgress(JSON.parse(saved));
      }

      const legacySave = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legacySave) {
        const legacy = JSON.parse(legacySave);
        const migrated = validateProgress({ discovered: legacy?.visited ?? [] });
        localStorage.setItem(SAVE_KEY, JSON.stringify(migrated));
        return migrated;
      }

      return emptyState;
    } catch (error) {
      console.error("Could not load saved world progress.", error);
      showToast("Saved progress could not be read. You can still explore this world.");
      return emptyState;
    }
  }

  function validateProgress(saved) {
    if (!saved || typeof saved !== "object") {
      return { discovered: [], collected: [], secretFound: false, completionShown: false };
    }

    const locationIds = new Set(mainLocations.map((location) => location.id));
    const starIds = new Set(STARS.map((star) => star.id));
    const discovered = Array.isArray(saved.discovered) ? saved.discovered : [];
    const collected = Array.isArray(saved.collected) ? saved.collected : [];

    return {
      discovered: [...new Set(discovered.filter((id) => locationIds.has(id)))],
      collected: [...new Set(collected.filter((id) => starIds.has(id)))],
      secretFound: saved.secretFound === true,
      completionShown: saved.completionShown === true
    };
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error("Could not save world progress.", error);
      showToast("Progress is active for this visit, but could not be saved in this browser.");
      return false;
    }
  }

  function createObstacles() {
    const buildingObstacles = mainLocations.map((location) => location.building);
    return [
      ...buildingObstacles,
      SECRET_LAYOUT.building,
      { x: 500, y: 735, w: 210, h: 118 },
      { x: 482, y: 716, w: 245, h: 150 },
      { x: -18, y: -18, w: WORLD.width + 36, h: 18 },
      { x: -18, y: WORLD.height, w: WORLD.width + 36, h: 18 },
      { x: -18, y: 0, w: 18, h: WORLD.height },
      { x: WORLD.width, y: 0, w: 18, h: WORLD.height }
    ];
  }

  function createTrees() {
    const result = [];
    for (let y = 55; y < WORLD.height - 42; y += 84) {
      for (let x = 55; x < WORLD.width - 42; x += 94) {
        const seed = hash(x, y);
        if (seed % 7 < 2) {
          continue;
        }

        const tree = {
          x: x + (seed % 27) - 13,
          y: y + ((seed >>> 4) % 25) - 12,
          size: 23 + (seed % 9)
        };
        if (isNearRoad(tree.x, tree.y, 52) || isNearBuilding(tree.x, tree.y, 48)) {
          continue;
        }
        if (distance(tree.x, tree.y, 820, 640) < 112 || isNearWater(tree.x, tree.y, 48)) {
          continue;
        }
        if (mainLocations.some((location) => distance(tree.x, tree.y, location.x, location.y) < 72)) {
          continue;
        }
        if (distance(tree.x, tree.y, SECRET_LAYOUT.x, SECRET_LAYOUT.y) < 78) {
          continue;
        }
        result.push(tree);
      }
    }
    return result;
  }

  function isNearRoad(x, y, margin) {
    return ROADS.some((road) =>
      x >= road.x - margin &&
      x <= road.x + road.w + margin &&
      y >= road.y - margin &&
      y <= road.y + road.h + margin
    );
  }

  function isNearBuilding(x, y, margin) {
    return [...mainLocations.map((location) => location.building), SECRET_LAYOUT.building].some((building) =>
      x >= building.x - margin &&
      x <= building.x + building.w + margin &&
      y >= building.y - margin &&
      y <= building.y + building.h + margin
    );
  }

  function isNearWater(x, y, margin = 0) {
    return x >= 482 - margin && x <= 727 + margin && y >= 716 - margin && y <= 866 + margin;
  }

  function hash(x, y) {
    let value = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519);
    value = Math.imul(value ^ (value >>> 13), 1274126177);
    return (value ^ (value >>> 16)) >>> 0;
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function resizeCanvases() {
    const bounds = playfield.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
      return;
    }

    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    viewWidth = bounds.width;
    viewHeight = bounds.height;
    canvas.width = Math.round(viewWidth * pixelRatio);
    canvas.height = Math.round(viewHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
    updateCamera();
    renderMiniMap();
  }

  function handleKeyDown(event) {
    if (locationDialog.open) {
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "e" || key === "enter") {
      if (nearbyLocation && canControlGame()) {
        event.preventDefault();
        interact();
      }
      return;
    }

    const direction = keyToDirection(key);
    if (!direction || !canControlGame()) {
      return;
    }

    event.preventDefault();
    keysDown.add(direction);
    canvas.focus({ preventScroll: true });
  }

  function handleKeyUp(event) {
    const direction = keyToDirection(event.key.toLowerCase());
    if (direction) {
      keysDown.delete(direction);
    }
  }

  function keyToDirection(key) {
    if (key === "arrowup" || key === "w") return "up";
    if (key === "arrowdown" || key === "s") return "down";
    if (key === "arrowleft" || key === "a") return "left";
    if (key === "arrowright" || key === "d") return "right";
    return null;
  }

  function canControlGame() {
    const active = document.activeElement;
    return active === document.body || active === canvas || playfield.contains(active);
  }

  function clearMovement() {
    keysDown.clear();
    touchDirections.clear();
  }

  function bindTouchControls() {
    document.querySelectorAll("[data-move]").forEach((button) => {
      const direction = button.dataset.move;
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        touchDirections.add(direction);
        canvas.focus({ preventScroll: true });
      });

      const release = (event) => {
        if (event) event.preventDefault();
        touchDirections.delete(direction);
      };
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    });

    document.querySelector("[data-action='interact']")?.addEventListener("click", interact);
  }

  function frame(timestamp) {
    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.045) : 0;
    lastFrameTime = timestamp;

    updatePlayer(delta);
    collectNearbyStars();
    updateCamera();
    updateInteractionPrompt();
    drawWorld(timestamp / 1000);
    renderMiniMap();
    requestAnimationFrame(frame);
  }

  function updatePlayer(delta) {
    const horizontal = Number(keysDown.has("right") || touchDirections.has("right")) - Number(keysDown.has("left") || touchDirections.has("left"));
    const vertical = Number(keysDown.has("down") || touchDirections.has("down")) - Number(keysDown.has("up") || touchDirections.has("up"));
    const magnitude = Math.hypot(horizontal, vertical);
    player.moving = magnitude > 0;

    if (!player.moving) {
      return;
    }

    const dx = (horizontal / magnitude) * player.speed * delta;
    const dy = (vertical / magnitude) * player.speed * delta;
    if (Math.abs(horizontal) > Math.abs(vertical)) {
      player.facing = horizontal > 0 ? "right" : "left";
    } else {
      player.facing = vertical > 0 ? "down" : "up";
    }

    moveAxis(dx, 0);
    moveAxis(0, dy);
    player.walkTime += delta * 11;
  }

  function moveAxis(dx, dy) {
    const nextX = player.x + dx;
    const nextY = player.y + dy;
    const radius = 10;
    if (nextX < radius || nextY < radius || nextX > WORLD.width - radius || nextY > WORLD.height - radius) {
      return;
    }

    const blockedByBuilding = obstacles.some((obstacle) =>
      circleHitsRectangle(nextX, nextY, radius, obstacle)
    );
    const blockedByTree = trees.some((tree) =>
      circleHitsRectangle(nextX, nextY, radius, { x: tree.x - 8, y: tree.y - 6, w: 16, h: 15 })
    );
    if (blockedByBuilding || blockedByTree) {
      return;
    }

    player.x = nextX;
    player.y = nextY;
  }

  function circleHitsRectangle(x, y, radius, rectangle) {
    const closestX = Math.max(rectangle.x, Math.min(x, rectangle.x + rectangle.w));
    const closestY = Math.max(rectangle.y, Math.min(y, rectangle.y + rectangle.h));
    return distance(x, y, closestX, closestY) < radius;
  }

  function collectNearbyStars() {
    let changed = false;
    for (const star of STARS) {
      if (state.collected.includes(star.id) || distance(player.x, player.y, star.x, star.y) > 20) {
        continue;
      }

      state.collected.push(star.id);
      changed = true;
      playChime(880, 0.13);
      showToast(`Star found · +${STAR_XP} XP`);
    }

    if (changed) {
      saveProgress();
      updateHud();
    }
  }

  function updateCamera() {
    if (!viewWidth || !viewHeight) {
      return;
    }
    camera.x = Math.max(0, Math.min(WORLD.width - viewWidth, player.x - viewWidth / 2));
    camera.y = Math.max(0, Math.min(WORLD.height - viewHeight, player.y - viewHeight / 2));
  }

  function updateInteractionPrompt() {
    if (locationDialog.open) {
      interactionPrompt.hidden = true;
      return;
    }

    const candidates = [
      ...mainLocations.map((location) => ({ ...location, secret: false })),
      { ...aboutGameData.secretLocation, ...SECRET_LAYOUT, secret: true }
    ];
    let nearest = null;
    let nearestDistance = Infinity;

    for (const location of candidates) {
      if (location.secret && state.secretFound) {
        continue;
      }
      const currentDistance = distance(player.x, player.y, location.x, location.y);
      const range = location.secret ? 58 : 66;
      if (currentDistance <= range && currentDistance < nearestDistance) {
        nearest = location;
        nearestDistance = currentDistance;
      }
    }

    nearbyLocation = nearest;
    interactionPrompt.hidden = !nearest;
    if (nearest) {
      promptLocation.textContent = nearest.secret ? "A quiet room, hidden from the map" : nearest.placeName || nearest.title;
    }
  }

  function interact() {
    updateInteractionPrompt();
    if (!nearbyLocation) {
      showToast("Walk close to a place to discover it.");
      return;
    }

    clearMovement();
    const location = nearbyLocation;
    const isNew = location.secret
      ? !state.secretFound
      : !state.discovered.includes(location.id);
    returnFocusTo = canvas;

    if (location.secret) {
      state.secretFound = true;
    } else if (isNew) {
      state.discovered.push(location.id);
    }

    const wasSaved = isNew ? saveProgress() : true;
    const xpReward = location.secret ? SECRET_XP : LOCATION_XP;
    if (isNew) {
      playChime(location.secret ? 1040 : 660, 0.18);
      showToast(`${location.secret ? "Secret discovered" : (location.placeName || location.title) + " discovered"} · +${xpReward} XP`);
    }

    updateHud();
    updateAchievements();
    setDialog(location, isNew, wasSaved);
    locationDialog.showModal();
    nearbyLocation = null;
    updateInteractionPrompt();

    if (!location.secret && !state.completionShown && state.discovered.length === MAIN_COUNT) {
      state.completionShown = true;
      saveProgress();
      completionScene.hidden = false;
      if (reduceMotion) {
        completionScene.classList.add("is-complete");
      }
    }
  }

  function setDialog(location, isNew, wasSaved) {
    dialogTitle.textContent = location.placeName || location.title;
    dialogSummary.textContent = location.summary;
    dialogEmblem.textContent = location.icon || "✦";
    dialogCategory.textContent = location.secret ? "HIDDEN ENTRY" : "FIELD ENTRY";
    dialogKicker.textContent = location.secret ? "YOU FOUND A SECRET" : "A PLACE IN MY WORLD";
    dialogReward.textContent = isNew
      ? `New discovery · +${location.secret ? SECRET_XP : LOCATION_XP} XP${wasSaved ? " · Progress saved" : " · Progress may not persist"}`
      : "You’ve already discovered this place. Take another look around.";

    const fragment = document.createDocumentFragment();
    location.details.forEach((detail) => {
      const term = document.createElement("dt");
      term.textContent = detail.label;
      const description = document.createElement("dd");
      description.textContent = detail.value;
      fragment.append(term, description);
    });
    dialogDetails.replaceChildren(fragment);

    if (location.href) {
      locationLink.href = location.href;
      locationLink.textContent = location.linkLabel || "Explore";
      locationLink.append(document.createElement("span"));
      locationLink.lastElementChild.setAttribute("aria-hidden", "true");
      locationLink.lastElementChild.textContent = " ↗";
      locationLink.hidden = false;
    } else {
      locationLink.hidden = true;
    }
  }

  function updateHud() {
    const discovered = state.discovered.length;
    discoveryCount.textContent = `${discovered} / ${MAIN_COUNT}`;
    discoveryProgress.setAttribute("aria-valuemax", String(MAIN_COUNT));
    discoveryProgress.setAttribute("aria-valuenow", String(discovered));
    discoveryFill.style.width = `${(discovered / MAIN_COUNT) * 100}%`;
    starCount.textContent = String(state.collected.length);
    const xp = discovered * LOCATION_XP + state.collected.length * STAR_XP + (state.secretFound ? SECRET_XP : 0);
    xpCount.textContent = `${xp} XP`;
  }

  function renderWaypoints() {
    const fragment = document.createDocumentFragment();
    mainLocations.forEach((location) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "waypoint-button";
      button.textContent = location.placeName || location.title;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => setWaypoint(location));
      fragment.append(button);
    });
    waypointList.replaceChildren(fragment);
  }

  function setWaypoint(location) {
    const placeName = location.placeName || location.title;
    waypoint = { x: location.x, y: location.y, label: placeName };
    waypointList.querySelectorAll(".waypoint-button").forEach((button) => {
      const selected = button.textContent === placeName;
      button.setAttribute("aria-pressed", String(selected));
    });
    showToast(`Waypoint set · ${placeName}. Follow the gold marker.`);
    renderMiniMap();
  }

  function setCustomWaypoint(event) {
    const bounds = miniMap.getBoundingClientRect();
    const mapX = (event.clientX - bounds.left) / bounds.width;
    const mapY = (event.clientY - bounds.top) / bounds.height;
    waypoint = {
      x: Math.max(0, Math.min(1, mapX)) * WORLD.width,
      y: Math.max(0, Math.min(1, mapY)) * WORLD.height,
      label: "Trail waypoint"
    };
    waypointList.querySelectorAll(".waypoint-button").forEach((button) => button.setAttribute("aria-pressed", "false"));
    showToast("Waypoint placed. Follow the gold marker on the trail.");
    renderMiniMap();
  }

  function renderAchievements() {
    const fragment = document.createDocumentFragment();
    aboutGameData.achievements.forEach((achievement) => {
      const item = document.createElement("li");
      item.className = "achievement-item";
      item.dataset.achievement = achievement.id;
      item.hidden = Boolean(achievement.hidden);

      const icon = document.createElement("span");
      icon.className = "achievement-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = achievement.icon;

      const title = document.createElement("span");
      title.textContent = achievement.hidden ? "???" : achievement.title;
      item.append(icon, title);
      fragment.append(item);
    });
    achievementList.replaceChildren(fragment);
  }

  function updateAchievements() {
    const discovered = state.discovered.length;
    aboutGameData.achievements.forEach((achievement) => {
      const item = achievementList.querySelector(`[data-achievement="${achievement.id}"]`);
      if (!item) return;

      const earned = achievement.hidden ? state.secretFound : discovered >= achievement.minNodes;
      item.hidden = Boolean(achievement.hidden) && !earned;
      item.classList.toggle("is-earned", earned);
      item.setAttribute("aria-label", `${achievement.title}: ${earned ? "earned" : "locked"}. ${achievement.description}`);
      const title = item.lastElementChild;
      title.textContent = earned || !achievement.hidden ? achievement.title : "???";
    });
  }

  function showToast(message, duration = 2600) {
    gameToast.textContent = message;
    gameToast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      gameToast.hidden = true;
    }, duration);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
    soundToggle.title = soundEnabled ? "Turn sound off" : "Turn sound on";
    showToast(soundEnabled ? "Soft game sounds on." : "Sound off.");
    if (soundEnabled) {
      playChime(520, 0.1);
    }
  }

  function playChime(frequency, duration) {
    if (!soundEnabled) return;
    try {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        soundEnabled = false;
        soundToggle.setAttribute("aria-pressed", "false");
        soundToggle.setAttribute("aria-label", "Turn sound on");
        soundToggle.title = "Turn sound on";
        showToast("Sound is not available in this browser.");
        return;
      }

      audioContext ||= new AudioContextConstructor();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, audioContext.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.error("Could not play the optional game sound.", error);
      soundEnabled = false;
      soundToggle.setAttribute("aria-pressed", "false");
      soundToggle.setAttribute("aria-label", "Turn sound on");
      soundToggle.title = "Turn sound on";
      showToast("Game sound could not start. You can continue playing without it.");
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (gameFrame.requestFullscreen) {
        await gameFrame.requestFullscreen();
      } else {
        showToast("Full screen is not available in this browser.");
      }
    } catch (error) {
      console.error("Could not change the game display mode.", error);
      showToast("Full screen could not be opened. You can keep exploring here.");
    }
  }

  function updateFullscreenButton() {
    const active = document.fullscreenElement === gameFrame;
    fullscreenToggle.setAttribute("aria-label", active ? "Exit full screen" : "Enter full screen");
    fullscreenToggle.title = active ? "Exit full screen" : "Enter full screen";
    resizeCanvases();
  }

  function resetGame() {
    state = { discovered: [], collected: [], secretFound: false, completionShown: false };
    player.x = 820;
    player.y = 640;
    waypoint = null;
    nearbyLocation = null;
    completionScene.hidden = true;
    interactionPrompt.hidden = true;
    waypointList.querySelectorAll(".waypoint-button").forEach((button) => button.setAttribute("aria-pressed", "false"));

    let cleared = true;
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(LEGACY_SAVE_KEY);
    } catch (error) {
      console.error("Could not clear saved world progress.", error);
      cleared = false;
    }

    updateHud();
    updateAchievements();
    updateCamera();
    renderMiniMap();
    showToast(cleared ? "World reset. A new journey begins." : "World reset for this visit, but saved data could not be cleared.");
    canvas.focus();
  }

  function drawWorld(time) {
    if (!viewWidth || !viewHeight) return;

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, viewWidth, viewHeight);
    context.fillStyle = "#73935e";
    context.fillRect(0, 0, viewWidth, viewHeight);
    context.save();
    context.translate(-Math.floor(camera.x), -Math.floor(camera.y));
    drawGrass();
    drawPaths();
    drawPond(time);
    drawDecor(time);
    drawWorldEdges();

    const renderItems = [
      ...mainLocations.map((location) => ({ type: "building", y: location.building.y + location.building.h, location })),
      { type: "building", y: SECRET_LAYOUT.building.y + SECRET_LAYOUT.building.h, location: { ...aboutGameData.secretLocation, ...SECRET_LAYOUT } },
      ...trees.map((tree) => ({ type: "tree", y: tree.y, tree })),
      { type: "player", y: player.y }
    ].sort((a, b) => a.y - b.y);

    renderItems.forEach((item) => {
      if (item.type === "building") drawBuilding(item.location, time);
      if (item.type === "tree") drawTree(item.tree, time);
      if (item.type === "player") drawPlayer(time);
    });

    drawStars(time);
    if (waypoint) drawWaypoint(waypoint, time);
    drawFireflies(time);
    context.restore();
    drawVignette();
  }

  function drawGrass() {
    const startX = Math.floor(camera.x / TILE_SIZE) * TILE_SIZE;
    const startY = Math.floor(camera.y / TILE_SIZE) * TILE_SIZE;
    const columns = Math.ceil(viewWidth / TILE_SIZE) + 2;
    const rows = Math.ceil(viewHeight / TILE_SIZE) + 2;

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = startX + column * TILE_SIZE;
        const y = startY + row * TILE_SIZE;
        const seed = hash(x, y);
        context.fillStyle = PALETTE.grass[seed % PALETTE.grass.length];
        context.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        if (seed % 5 === 0) {
          context.fillStyle = "rgb(211 217 151 / 32%)";
          context.fillRect(x + 7 + (seed % 12), y + 8 + ((seed >>> 4) % 12), 2, 2);
          context.fillRect(x + 16, y + 19, 2, 2);
        } else if (seed % 13 === 0) {
          context.fillStyle = "#ead992";
          context.fillRect(x + 9, y + 12, 3, 3);
          context.fillStyle = "#f4e9bf";
          context.fillRect(x + 10, y + 10, 2, 2);
        }
      }
    }
  }

  function drawPaths() {
    ROADS.forEach((road, index) => {
      context.fillStyle = PALETTE.roadEdge;
      context.fillRect(road.x - 3, road.y - 3, road.w + 6, road.h + 6);
      context.fillStyle = PALETTE.road;
      context.fillRect(road.x, road.y, road.w, road.h);
      context.fillStyle = "rgb(255 242 197 / 25%)";
      if (road.w > road.h) {
        context.fillRect(road.x, road.y + 8, road.w, 3);
        context.fillRect(road.x, road.y + road.h - 10, road.w, 3);
      } else {
        context.fillRect(road.x + 8, road.y, 3, road.h);
        context.fillRect(road.x + road.w - 10, road.y, 3, road.h);
      }

      const step = index % 2 === 0 ? 44 : 39;
      const length = road.w > road.h ? road.w : road.h;
      const start = road.w > road.h ? road.x : road.y;
      for (let offset = 18; offset < length; offset += step) {
        context.fillStyle = "rgb(90 79 55 / 13%)";
        if (road.w > road.h) {
          context.fillRect(start + offset, road.y + 20, 7, 2);
          context.fillRect(start + offset - 15, road.y + road.h - 25, 6, 2);
        } else {
          context.fillRect(road.x + 20, start + offset, 2, 7);
          context.fillRect(road.x + road.w - 24, start + offset - 14, 2, 6);
        }
      }
    });
  }

  function drawPond(time) {
    context.fillStyle = "#52714f";
    context.fillRect(490, 734, 230, 126);
    context.fillStyle = "#5b9b99";
    context.fillRect(500, 741, 210, 108);
    context.fillStyle = "#79b8a8";
    context.fillRect(510, 750, 190, 18);
    context.fillStyle = "#3e7777";
    context.fillRect(520, 793, 168, 45);
    const rippleX = reduceMotion ? 555 : 555 + ((time * 16) % 108);
    context.fillStyle = "rgb(222 244 187 / 48%)";
    context.fillRect(rippleX, reduceMotion ? 777 : 777 + Math.sin(time * 2) * 2, 26, 3);
    context.fillRect(reduceMotion ? 652 : 652 - ((time * 12) % 90), 817, 18, 2);
    context.fillStyle = "#c8bc83";
    context.fillRect(488, 730, 13, 135);
    context.fillRect(710, 740, 13, 110);
  }

  function drawDecor(time) {
    for (let x = 425; x < 740; x += 29) {
      const y = reduceMotion ? 700 : 700 + Math.sin((x + time * 10) * 0.03) * 5;
      context.fillStyle = "#526e46";
      context.fillRect(x, y, 4, 17);
      context.fillStyle = "#a9b866";
      context.fillRect(x - 3, y - 5, 10, 7);
    }

    for (let x = 410; x < 760; x += 34) {
      context.fillStyle = "#887d5a";
      context.fillRect(x, 862, 24, 9);
      context.fillStyle = "#c8bb8a";
      context.fillRect(x + 2, 862, 20, 3);
    }
  }

  function drawWorldEdges() {
    context.fillStyle = "#526d4d";
    context.fillRect(0, 0, WORLD.width, 12);
    context.fillRect(0, WORLD.height - 12, WORLD.width, 12);
    context.fillRect(0, 0, 12, WORLD.height);
    context.fillRect(WORLD.width - 12, 0, 12, WORLD.height);
    for (let x = 16; x < WORLD.width; x += 38) {
      context.fillStyle = "#d1c28a";
      context.fillRect(x, 8, 5, 9);
      context.fillRect(x, WORLD.height - 17, 5, 9);
    }
    for (let y = 16; y < WORLD.height; y += 38) {
      context.fillStyle = "#d1c28a";
      context.fillRect(8, y, 9, 5);
      context.fillRect(WORLD.width - 17, y, 9, 5);
    }
  }

  function drawBuilding(location, time) {
    const { x, y, w, h } = location.building;
    const [roof, roofDark] = PALETTE.roof[location.style] || PALETTE.roof.university;

    context.fillStyle = "rgb(22 37 29 / 30%)";
    context.fillRect(x + 12, y + h + 8, w, 18);
    context.fillStyle = "#6b624a";
    context.fillRect(x - 7, y + h - 8, w + 14, 17);
    context.fillStyle = "#d5c795";
    context.fillRect(x - 4, y + h - 12, w + 8, 8);
    context.fillStyle = "#ded4ad";
    context.fillRect(x + 9, y + 20, w - 18, h - 27);
    context.fillStyle = roofDark;
    context.fillRect(x + 4, y + 7, w - 8, h - 24);
    context.fillStyle = roof;
    context.fillRect(x + 12, y + 12, w - 24, h - 39);
    context.fillStyle = "rgb(238 231 190 / 30%)";
    context.fillRect(x + 17, y + 17, w - 34, 4);

    const roofRows = Math.floor((h - 52) / 18);
    for (let row = 0; row < roofRows; row += 1) {
      const rowY = y + 28 + row * 18;
      context.fillStyle = "rgb(34 51 41 / 24%)";
      context.fillRect(x + 15, rowY, w - 30, 2);
      for (let column = 0; column < 4; column += 1) {
        const tileX = x + 24 + column * ((w - 48) / 4);
        context.fillStyle = column % 2 ? "rgb(239 226 179 / 20%)" : "rgb(31 48 39 / 17%)";
        context.fillRect(tileX, rowY + 5, 12, 3);
      }
    }

    context.fillStyle = "#263b35";
    context.fillRect(x + 30, y + 47, 28, 29);
    context.fillRect(x + w - 58, y + 47, 28, 29);
    context.fillStyle = "#a8d1b3";
    context.fillRect(x + 34, y + 51, 20, 21);
    context.fillRect(x + w - 54, y + 51, 20, 21);
    context.fillStyle = "rgb(249 239 186 / 65%)";
    context.fillRect(x + 43, y + 51, 3, 21);
    context.fillRect(x + w - 45, y + 51, 3, 21);

    context.fillStyle = "#39473a";
    context.fillRect(x + w / 2 - 13, y + h - 29, 26, 22);
    context.fillStyle = "#bc9660";
    context.fillRect(x + w / 2 - 10, y + h - 26, 20, 19);
    context.fillStyle = "#3f4330";
    context.fillRect(x + w / 2 + 5, y + h - 16, 2, 2);

    const signWidth = Math.max(58, location.sign.length * 7 + 18);
    context.fillStyle = "#203329";
    context.fillRect(x + w / 2 - signWidth / 2, y + 2, signWidth, 18);
    context.fillStyle = location.style === "secret" ? "#f0d48d" : "#e4deb9";
    context.font = "700 9px monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(location.sign, x + w / 2, y + 11);

    if (location.style === "secret") {
      const glow = 0.45 + Math.sin(time * 2.4) * 0.16;
      context.fillStyle = `rgba(224, 192, 123, ${glow})`;
      context.fillRect(x + w / 2 - 18, y + h - 33, 36, 3);
      context.fillRect(x + w / 2 - 3, y + h - 46, 6, 6);
    }

    const locationData = location.id && location.id !== aboutGameData.secretLocation.id;
    if (locationData) {
      const discovered = state.discovered.includes(location.id);
      drawLocationMarker(location.x, location.y - 26, discovered, time);
    }
  }

  function drawLocationMarker(x, y, discovered, time) {
    const bob = reduceMotion ? 0 : Math.sin(time * 2.6 + x) * 3;
    context.fillStyle = "rgb(20 32 25 / 70%)";
    context.fillRect(x - 12, y + 14 + bob, 24, 4);
    context.fillStyle = discovered ? "#9de2b1" : "#f2d284";
    context.fillRect(x - 8, y + bob, 16, 14);
    context.fillStyle = "#2c4032";
    context.fillRect(x - 5, y + 3 + bob, 10, 8);
    context.fillStyle = discovered ? "#dcf2d1" : "#fff3c9";
    context.fillRect(x - 2, y + 5 + bob, 4, 4);
  }

  function drawTree(tree, time) {
    const sway = reduceMotion ? 0 : Math.sin(time * 1.1 + tree.x) * 1.5;
    context.fillStyle = "rgb(30 45 30 / 32%)";
    context.fillRect(tree.x - 19, tree.y + 4, 40, 13);
    context.fillStyle = "#604d38";
    context.fillRect(tree.x - 5, tree.y - 1, 11, 24);
    context.fillStyle = "#8c7049";
    context.fillRect(tree.x - 2, tree.y + 4, 4, 12);
    context.fillStyle = "#416746";
    context.fillRect(tree.x - tree.size, tree.y - tree.size * 1.7 + sway, tree.size * 2, tree.size * 1.4);
    context.fillStyle = "#54804d";
    context.fillRect(tree.x - tree.size + 5, tree.y - tree.size * 1.7 + sway, tree.size * 1.55, tree.size * 0.9);
    context.fillStyle = "#6c9555";
    context.fillRect(tree.x - tree.size + 9, tree.y - tree.size * 1.7 + sway + 4, tree.size * 0.72, 5);
    context.fillRect(tree.x + 5, tree.y - tree.size * 1.7 + sway + 11, tree.size * 0.68, 5);
    context.fillStyle = "rgb(202 214 139 / 24%)";
    context.fillRect(tree.x - tree.size + 13, tree.y - tree.size * 1.7 + sway + 8, 4, 4);
  }

  function drawPlayer(time) {
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    const stride = player.moving && !reduceMotion ? Math.round(Math.sin(player.walkTime) * 3) : 0;

    context.fillStyle = "rgb(23 39 28 / 36%)";
    context.fillRect(x - 12, y + 9, 24, 7);
    context.fillStyle = "rgb(236 216 160 / 22%)";
    context.fillRect(x - 8, y - 25, 16, 3);

    if (player.facing === "up") {
      context.fillStyle = "#332b25";
      context.fillRect(x - 8, y - 21, 16, 14);
      context.fillStyle = "#513a2d";
      context.fillRect(x - 6, y - 20, 12, 10);
    } else {
      context.fillStyle = "#322b25";
      context.fillRect(x - 8, y - 21, 16, 15);
      context.fillStyle = "#e3b58a";
      context.fillRect(x - 6, y - 16, 12, 10);
      context.fillStyle = "#3f3028";
      context.fillRect(x - 7, y - 21, 14, 6);
      context.fillRect(x + (player.facing === "left" ? -8 : 3), y - 17, 5, 4);
      if (player.facing !== "down") {
        context.fillStyle = "#302a24";
        context.fillRect(x + (player.facing === "left" ? -4 : 2), y - 14, 2, 2);
      }
    }

    context.fillStyle = "#e4d7b4";
    context.fillRect(x - 8, y - 7, 16, 5);
    context.fillStyle = "#568575";
    context.fillRect(x - 9, y - 3, 18, 12);
    context.fillStyle = "#76a693";
    context.fillRect(x - 6, y - 3, 8, 9);
    context.fillStyle = "#d6c49c";
    context.fillRect(x - 4, y + 0, 2, 6);
    context.fillStyle = "#4a3a31";
    context.fillRect(x - 7, y + 8 + stride, 6, 6);
    context.fillRect(x + 1, y + 8 - stride, 6, 6);
    context.fillStyle = "#d9c69e";
    context.fillRect(x - 8, y + 13 + stride, 8, 3);
    context.fillRect(x, y + 13 - stride, 8, 3);
  }

  function drawStars(time) {
    STARS.forEach((star, index) => {
      if (state.collected.includes(star.id)) return;
      const pulse = reduceMotion ? 0 : Math.sin(time * 3 + index) * 2;
      const y = star.y + pulse;
      context.fillStyle = "rgb(246 212 129 / 20%)";
      context.fillRect(star.x - 12, y - 12, 24, 24);
      context.fillStyle = "#f4d57c";
      context.fillRect(star.x - 2, y - 9, 4, 18);
      context.fillRect(star.x - 9, y - 2, 18, 4);
      context.fillStyle = "#fff3c6";
      context.fillRect(star.x - 2, y - 3, 4, 6);
      context.fillRect(star.x - 5, y - 6, 3, 3);
      context.fillRect(star.x + 2, y + 3, 3, 3);
    });
  }

  function drawWaypoint(point, time) {
    if (point.x >= camera.x && point.x <= camera.x + viewWidth && point.y >= camera.y && point.y <= camera.y + viewHeight) {
      const pulse = reduceMotion ? 0 : Math.sin(time * 3) * 3;
      context.strokeStyle = "#ffe49a";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(point.x, point.y, 11 + pulse, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#fff1bd";
      context.fillRect(point.x - 3, point.y - 3, 6, 6);
      return;
    }

    const screenX = point.x - camera.x;
    const screenY = point.y - camera.y;
    const centerX = viewWidth / 2;
    const centerY = viewHeight / 2;
    const angle = Math.atan2(screenY - centerY, screenX - centerX);
    const edgeX = Math.max(28, Math.min(viewWidth - 28, centerX + Math.cos(angle) * (viewWidth / 2 - 32)));
    const edgeY = Math.max(28, Math.min(viewHeight - 28, centerY + Math.sin(angle) * (viewHeight / 2 - 32)));
    context.save();
    context.translate(edgeX, edgeY);
    context.rotate(angle);
    context.fillStyle = "#ffe49a";
    context.beginPath();
    context.moveTo(11, 0);
    context.lineTo(-7, -7);
    context.lineTo(-4, 0);
    context.lineTo(-7, 7);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawFireflies(time) {
    const points = [
      [432, 475], [455, 478], [740, 438], [995, 680], [1005, 704],
      [1452, 720], [1390, 1040], [690, 1040], [400, 690], [1020, 1000]
    ];
    points.forEach(([x, y], index) => {
      const blink = reduceMotion ? 0.35 : (Math.sin(time * 2.2 + index * 1.7) + 1) / 2;
      const offsetX = reduceMotion ? 0 : Math.sin(time + index) * 2;
      const offsetY = reduceMotion ? 0 : Math.cos(time * 0.8 + index) * 2;
      context.fillStyle = `rgba(255, 232, 153, ${0.22 + blink * 0.56})`;
      context.fillRect(x + offsetX, y + offsetY, 3, 3);
    });
  }

  function drawVignette() {
    const vignette = context.createRadialGradient(
      viewWidth / 2,
      viewHeight / 2,
      Math.min(viewWidth, viewHeight) * 0.24,
      viewWidth / 2,
      viewHeight / 2,
      Math.max(viewWidth, viewHeight) * 0.78
    );
    vignette.addColorStop(0, "rgb(17 28 20 / 0%)");
    vignette.addColorStop(1, "rgb(17 28 20 / 18%)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, viewWidth, viewHeight);
  }

  function renderMiniMap() {
    if (!miniContext) return;
    const width = miniMap.width;
    const height = miniMap.height;
    const scaleX = width / WORLD.width;
    const scaleY = height / WORLD.height;
    miniContext.clearRect(0, 0, width, height);
    miniContext.fillStyle = "#6f8d59";
    miniContext.fillRect(0, 0, width, height);

    miniContext.fillStyle = "#c2aa78";
    ROADS.forEach((road) => {
      miniContext.fillRect(road.x * scaleX, road.y * scaleY, road.w * scaleX, road.h * scaleY);
    });
    miniContext.fillStyle = "#568b83";
    miniContext.fillRect(500 * scaleX, 741 * scaleY, 210 * scaleX, 108 * scaleY);

    mainLocations.forEach((location) => {
      const discovered = state.discovered.includes(location.id);
      miniContext.fillStyle = discovered ? "#f4d57c" : "#425544";
      miniContext.fillRect(location.building.x * scaleX, location.building.y * scaleY, location.building.w * scaleX, location.building.h * scaleY);
      miniContext.fillStyle = discovered ? "#fff2bc" : "#a7bd8a";
      miniContext.fillRect(location.x * scaleX - 2, location.y * scaleY - 2, 4, 4);
    });

    if (state.secretFound) {
      miniContext.fillStyle = "#f4d57c";
      miniContext.fillRect(SECRET_LAYOUT.building.x * scaleX, SECRET_LAYOUT.building.y * scaleY, SECRET_LAYOUT.building.w * scaleX, SECRET_LAYOUT.building.h * scaleY);
    }

    if (waypoint) {
      miniContext.strokeStyle = "#fff0a9";
      miniContext.lineWidth = 2;
      miniContext.beginPath();
      miniContext.arc(waypoint.x * scaleX, waypoint.y * scaleY, 5, 0, Math.PI * 2);
      miniContext.stroke();
    }

    miniContext.fillStyle = "#e88b64";
    miniContext.fillRect(player.x * scaleX - 3, player.y * scaleY - 3, 6, 6);
    miniContext.strokeStyle = "rgb(244 238 205 / 80%)";
    miniContext.lineWidth = 1;
    miniContext.strokeRect(camera.x * scaleX, camera.y * scaleY, viewWidth * scaleX, viewHeight * scaleY);
  }
}
