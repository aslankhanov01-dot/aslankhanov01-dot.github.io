import { aboutGameData } from "./about-data.js";

const STORAGE_KEY = "aslan-portfolio-about-progress-v1";
const XP_PER_QUEST = 25;
const MAX_LEVEL = 5;

const questGrid = document.querySelector("#quest-grid");
const gameStatus = document.querySelector("#game-status");
const xpProgress = document.querySelector("#xp-progress");
const xpFill = document.querySelector("#xp-fill");
const xpLabel = document.querySelector("#xp-label");
const playerLevel = document.querySelector("#player-level");
const trophyShelf = document.querySelector("#trophy-shelf");
const skillTree = document.querySelector("#skill-tree");
const completionBanner = document.querySelector("#completion-banner");
const resetButton = document.querySelector("#reset-progress");
const questDialog = document.querySelector("#quest-dialog");
const dialogClose = document.querySelector("#dialog-close");
const dialogKicker = document.querySelector("#dialog-kicker");
const dialogTitle = document.querySelector("#dialog-title");
const dialogSummary = document.querySelector("#dialog-summary");
const dialogDetails = document.querySelector("#dialog-details");
const dialogReward = document.querySelector("#dialog-reward");
const confettiLayer = document.querySelector("#confetti-layer");

if (
  questGrid &&
  gameStatus &&
  xpProgress &&
  xpFill &&
  xpLabel &&
  playerLevel &&
  trophyShelf &&
  skillTree &&
  completionBanner &&
  resetButton &&
  questDialog &&
  dialogClose &&
  dialogKicker &&
  dialogTitle &&
  dialogSummary &&
  dialogDetails &&
  dialogReward &&
  confettiLayer
) {
  const knownNodeIds = new Set(aboutGameData.nodes.map((node) => node.id));
  const questButtons = new Map();
  const profilePhoto = document.querySelector(".player-portrait-frame img");
  let progress = loadProgress();
  let returnFocusTo = null;

  if (profilePhoto) {
    const showPhotoFallback = () => {
      profilePhoto.hidden = true;
      profilePhoto.parentElement.classList.add("is-photo-missing");
    };

    profilePhoto.addEventListener("error", showPhotoFallback, { once: true });
    if (profilePhoto.complete && profilePhoto.naturalWidth === 0) {
      showPhotoFallback();
    }
  }

  renderQuestNodes();
  renderSkillTree();
  renderTrophies();
  updateInterface();
  observeSkillTree();

  resetButton.addEventListener("click", resetProgress);
  dialogClose.addEventListener("click", () => questDialog.close());
  questDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      questDialog.close();
    }
  });
  questDialog.addEventListener("close", () => {
    if (returnFocusTo?.isConnected) {
      returnFocusTo.focus();
    }
    returnFocusTo = null;
  });
  questDialog.addEventListener("click", (event) => {
    if (event.target === questDialog) {
      questDialog.close();
    }
  });

  function loadProgress() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return { visited: [] };
      }

      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.visited)) {
        gameStatus.textContent = "Saved progress was invalid, so this run starts fresh.";
        return { visited: [] };
      }

      return {
        visited: [...new Set(parsed.visited.filter((id) => knownNodeIds.has(id)))]
      };
    } catch {
      gameStatus.textContent = "Saved progress couldn't be read. You can still play, but progress may not persist.";
      return { visited: [] };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch {
      gameStatus.textContent = "Progress is active for this visit, but couldn't be saved in this browser.";
      return false;
    }
  }

  function renderQuestNodes() {
    const fragment = document.createDocumentFragment();

    aboutGameData.nodes.forEach((node, index) => {
      const button = document.createElement("button");
      button.className = "quest-node";
      button.type = "button";
      button.setAttribute("aria-pressed", "false");

      const marker = document.createElement("span");
      marker.className = "quest-marker";
      marker.setAttribute("aria-hidden", "true");
      marker.textContent = String(index + 1).padStart(2, "0");

      const icon = document.createElement("span");
      icon.className = "quest-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = node.icon;

      const copy = document.createElement("span");
      copy.className = "quest-copy";
      const title = document.createElement("span");
      title.className = "quest-name";
      title.textContent = node.title;
      const summary = document.createElement("span");
      summary.className = "quest-subtitle";
      summary.textContent = node.summary;
      copy.append(title, summary);

      const state = document.createElement("span");
      state.className = "quest-state";
      state.textContent = "Explore";

      button.append(marker, icon, copy, state);
      button.addEventListener("click", () => openQuest(node, button));
      questButtons.set(node.id, button);
      fragment.append(button);
    });

    questGrid.replaceChildren(fragment);
  }

  function renderSkillTree() {
    const list = document.createElement("ul");
    list.className = "skill-tree-list";

    aboutGameData.skills.forEach((skill) => {
      const item = document.createElement("li");
      item.className = "skill-item";

      const branch = document.createElement("span");
      branch.className = "skill-branch";
      branch.textContent = skill.branch;

      const name = document.createElement("strong");
      name.className = "skill-name";
      name.textContent = skill.name;

      const level = document.createElement("span");
      level.className = "skill-level";
      level.textContent = skill.level;

      item.append(branch, name, level);
      list.append(item);
    });

    skillTree.replaceChildren(list);
  }

  function renderTrophies() {
    const fragment = document.createDocumentFragment();

    aboutGameData.achievements.forEach((achievement) => {
      const item = document.createElement("li");
      item.className = "trophy-item is-locked";
      item.dataset.achievement = achievement.id;

      const emblem = document.createElement("span");
      emblem.className = "trophy-emblem";
      emblem.setAttribute("aria-hidden", "true");
      emblem.textContent = achievement.icon;

      const details = document.createElement("span");
      details.className = "trophy-copy";
      const title = document.createElement("strong");
      title.textContent = achievement.title;
      const description = document.createElement("span");
      description.textContent = achievement.description;
      details.append(title, description);

      const state = document.createElement("span");
      state.className = "trophy-state";
      state.textContent = "Locked";

      item.append(emblem, details, state);
      fragment.append(item);
    });

    trophyShelf.replaceChildren(fragment);
  }

  function updateInterface() {
    const visitedCount = progress.visited.length;
    const totalXp = aboutGameData.nodes.length * XP_PER_QUEST;
    const currentXp = visitedCount * XP_PER_QUEST;
    const level = Math.min(MAX_LEVEL, 1 + Math.floor(currentXp / XP_PER_QUEST));
    const allComplete = visitedCount === aboutGameData.nodes.length;

    playerLevel.textContent = String(level);
    xpLabel.textContent = `${currentXp} / ${totalXp} XP`;
    xpProgress.setAttribute("aria-valuemax", String(totalXp));
    xpProgress.setAttribute("aria-valuenow", String(currentXp));
    xpProgress.setAttribute("aria-valuetext", `${currentXp} of ${totalXp} XP, level ${level}`);
    xpFill.style.width = `${(currentXp / totalXp) * 100}%`;
    completionBanner.hidden = !allComplete;

    aboutGameData.nodes.forEach((node) => {
      const button = questButtons.get(node.id);
      if (!button) {
        return;
      }

      const isVisited = progress.visited.includes(node.id);
      button.classList.toggle("is-cleared", isVisited);
      button.setAttribute("aria-pressed", String(isVisited));
      button.querySelector(".quest-state").textContent = isVisited ? "Cleared" : "Explore";
    });

    aboutGameData.achievements.forEach((achievement) => {
      const item = trophyShelf.querySelector(`[data-achievement="${achievement.id}"]`);
      const isEarned = visitedCount >= achievement.minNodes;
      item.classList.toggle("is-earned", isEarned);
      item.classList.toggle("is-locked", !isEarned);
      item.querySelector(".trophy-state").textContent = isEarned ? "Unlocked" : "Locked";
      item.setAttribute("aria-label", `${achievement.title}: ${isEarned ? "unlocked" : "locked"}. ${achievement.description}`);
    });
  }

  function openQuest(node, button) {
    const wasComplete = progress.visited.length === aboutGameData.nodes.length;
    const isNew = !progress.visited.includes(node.id);

    if (isNew) {
      progress.visited.push(node.id);
      const wasSaved = saveProgress();
      updateInterface();
      button.classList.add("is-unlocking");
      window.setTimeout(() => button.classList.remove("is-unlocking"), 550);
      gameStatus.textContent = wasSaved
        ? `${node.title} cleared — +${XP_PER_QUEST} XP.`
        : `${node.title} cleared — +${XP_PER_QUEST} XP. Progress may not persist in this browser.`;
    } else {
      gameStatus.textContent = `${node.title} is already cleared. Dossier reopened.`;
    }

    returnFocusTo = button;
    dialogKicker.textContent = isNew ? `QUEST CLEARED · +${XP_PER_QUEST} XP` : "QUEST DOSSIER";
    dialogTitle.textContent = node.title;
    dialogSummary.textContent = node.summary;
    dialogReward.textContent = isNew ? "Checkpoint saved to your profile." : "Checkpoint already recorded.";
    renderQuestDetails(node.details);

    if (!questDialog.open) {
      questDialog.showModal();
    }

    const isNowComplete = progress.visited.length === aboutGameData.nodes.length;
    if (!wasComplete && isNowComplete) {
      burstConfetti();
    }
  }

  function renderQuestDetails(details) {
    const fragment = document.createDocumentFragment();

    details.forEach((detail) => {
      const term = document.createElement("dt");
      term.textContent = detail.label;
      const description = document.createElement("dd");
      description.textContent = detail.value;
      fragment.append(term, description);
    });

    dialogDetails.replaceChildren(fragment);
  }

  function resetProgress() {
    progress = { visited: [] };
    let wasSaved = true;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      wasSaved = false;
    }

    updateInterface();
    gameStatus.textContent = wasSaved
      ? "Progress reset. Your quest map is ready for another run."
      : "Progress reset for this visit, but saved data couldn't be cleared from this browser.";
  }

  function observeSkillTree() {
    if (!("IntersectionObserver" in window)) {
      skillTree.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          skillTree.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });

    observer.observe(skillTree);
  }

  function burstConfetti() {
    const fragment = document.createDocumentFragment();
    const colors = ["#d7f36a", "#a59eff", "#f7a8d7", "#7cdbc0", "#ffcb70"];

    for (let index = 0; index < 32; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.setProperty("--confetti-color", colors[index % colors.length]);
      piece.style.setProperty("--confetti-delay", `${Math.random() * 250}ms`);
      piece.style.setProperty("--confetti-drift", `${Math.round(Math.random() * 130 - 65)}px`);
      piece.style.setProperty("--confetti-spin", `${Math.round(Math.random() * 540 + 180)}deg`);
      fragment.append(piece);
    }

    confettiLayer.replaceChildren(fragment);
    window.setTimeout(() => confettiLayer.replaceChildren(), 2400);
  }
}
