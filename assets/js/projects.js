import { projects } from "./projects-data.js";

const projectGrid = document.querySelector("#project-grid");
const projectFilter = document.querySelector("#project-filter");
const projectCount = document.querySelector("#project-count");
const videoDialog = document.querySelector("#video-dialog");
const videoDialogClose = document.querySelector("#video-dialog-close");
const videoDialogTitle = document.querySelector("#video-dialog-title");
const projectVideo = document.querySelector("#project-video");
const videoExternalLink = document.querySelector("#video-external-link");

if (
  projectGrid &&
  projectFilter &&
  projectCount &&
  videoDialog &&
  videoDialogClose &&
  videoDialogTitle &&
  projectVideo &&
  videoExternalLink
) {
  let returnFocusTo = null;

  renderFilters();
  renderProjects();
  updateProjectCount(projects.length);

  projectFilter.addEventListener("change", filterProjects);
  videoDialogClose.addEventListener("click", () => videoDialog.close());
  videoDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      videoDialog.close();
    }
  });
  videoDialog.addEventListener("click", (event) => {
    if (event.target === videoDialog) {
      videoDialog.close();
    }
  });
  videoDialog.addEventListener("close", () => {
    // Unloading the iframe stops playback after the dialog closes.
    projectVideo.removeAttribute("src");
    if (returnFocusTo?.isConnected) {
      returnFocusTo.focus();
    }
    returnFocusTo = null;
  });

  function renderFilters() {
    const tags = [...new Set(projects.flatMap((project) => project.tags))].sort((a, b) => a.localeCompare(b));
    const fragment = document.createDocumentFragment();

    tags.forEach((tag) => {
      const option = document.createElement("option");
      option.value = tag;
      option.textContent = tag;
      fragment.append(option);
    });

    projectFilter.append(fragment);
  }

  function renderProjects() {
    const fragment = document.createDocumentFragment();

    projects.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = "project-card";
      card.dataset.tags = project.tags.join("|");

      const artwork = document.createElement("div");
      artwork.className = "project-artwork";

      const image = document.createElement("img");
      image.className = "project-thumbnail";
      image.src = project.image || `https://img.youtube.com/vi/${project.videoId}/hqdefault.jpg`;
      image.alt = `Thumbnail for ${project.title}`;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => showImageFallback(artwork, image, project.title), { once: true });

      const projectNumber = document.createElement("span");
      projectNumber.className = "project-index";
      projectNumber.setAttribute("aria-hidden", "true");
      projectNumber.textContent = `PROJECT ${String(index + 1).padStart(2, "0")}`;
      artwork.append(image, projectNumber);

      const content = document.createElement("div");
      content.className = "project-content";

      const title = document.createElement("h2");
      title.id = `project-title-${index + 1}`;
      title.textContent = project.title;

      const description = document.createElement("p");
      description.className = "project-description";
      description.textContent = project.description;

      const tagList = document.createElement("ul");
      tagList.className = "project-tags";
      tagList.setAttribute("aria-label", `${project.title} topics`);
      project.tags.forEach((tag) => {
        const tagItem = document.createElement("li");
        tagItem.textContent = tag;
        tagList.append(tagItem);
      });

      const actions = document.createElement("div");
      actions.className = "project-actions";

      const watchButton = document.createElement("button");
      watchButton.className = "button button-primary watch-button";
      watchButton.type = "button";
      watchButton.textContent = "Watch video";
      watchButton.setAttribute("aria-label", `Watch ${project.title} video`);
      watchButton.addEventListener("click", () => openVideo(project, watchButton));
      actions.append(watchButton);

      if (project.link) {
        const projectLink = document.createElement("a");
        projectLink.className = "project-link";
        projectLink.href = project.link;
        projectLink.target = "_blank";
        projectLink.rel = "noopener noreferrer";
        projectLink.textContent = "Project details";
        actions.append(projectLink);
      }

      content.append(title, description, tagList, actions);
      card.append(artwork, content);
      fragment.append(card);
    });

    projectGrid.replaceChildren(fragment);
  }

  function showImageFallback(artwork, image, title) {
    image.hidden = true;
    artwork.classList.add("is-image-unavailable");

    const fallback = document.createElement("span");
    fallback.className = "image-fallback-label";
    fallback.textContent = `${title} · thumbnail unavailable`;
    artwork.append(fallback);
  }

  function filterProjects() {
    const selectedTag = projectFilter.value;
    let visibleCount = 0;

    projectGrid.querySelectorAll(".project-card").forEach((card) => {
      const tags = card.dataset.tags.split("|");
      const isVisible = selectedTag === "all" || tags.includes(selectedTag);
      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    updateProjectCount(visibleCount);
  }

  function updateProjectCount(count) {
    projectCount.textContent = `${count} ${count === 1 ? "project" : "projects"} shown`;
  }

  function openVideo(project, trigger) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(project.videoId)) {
      projectCount.textContent = `The video for ${project.title} has an invalid ID.`;
      return;
    }

    returnFocusTo = trigger;
    videoDialogTitle.textContent = project.title;
    projectVideo.title = `${project.title} video player`;
    projectVideo.src = `https://www.youtube-nocookie.com/embed/${project.videoId}?autoplay=1&rel=0&playsinline=1`;
    videoExternalLink.href = project.videoUrl;
    videoDialog.showModal();
  }
}
