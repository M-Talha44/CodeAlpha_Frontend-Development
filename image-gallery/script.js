(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "aperture_theme",
    favorites: "aperture_favorites",
    layout: "aperture_layout",
    tone: "aperture_tone",
  };

  const SLIDESHOW_MS = 4500;

  /* Curated Local Image Archive */
  const INITIAL_IMAGES = [
    {
      id: "alpine-mist-lake",
      src: "images/alpine-mist-lake.jpg",
      width: 1152,
      height: 864,
      title: "Alpenglow Reflection",
      category: "Nature",
      location: "Dolomites, Italy",
      year: "2026",
      camera: "Hasselblad X2D · 55mm",
      description:
        "First light brushes limestone spires as thin ribbons of morning mist linger above a mirror-still glacial basin.",
      tags: ["mountains", "lake", "sunrise", "mist", "reflection", "italy", "alps"],
      wide: false,
      tabletWide: false,
      portrait: false,
    },
    {
      id: "forest-sunbeams",
      src: "images/forest-sunbeams.jpg",
      width: 864,
      height: 1152,
      title: "Cedar Light Shafts",
      category: "Nature",
      location: "Kyoto, Japan",
      year: "2026",
      camera: "Fujifilm GFX 100S · 63mm",
      description:
        "Diagonal beams of post-rain sun pierce an ancient moss-draped cedar canopy along a hushed mountain path.",
      tags: ["forest", "trees", "sunbeams", "japan", "kyoto", "moss", "path"],
      wide: false,
      tabletWide: false,
      portrait: true,
    },
    {
      id: "concrete-atrium",
      src: "images/concrete-atrium.jpg",
      width: 864,
      height: 1152,
      title: "Ocular Atrium",
      category: "Architecture",
      location: "Basel, Switzerland",
      year: "2025",
      camera: "Leica SL3 · 28mm",
      description:
        "A sweeping cantilevered staircase draws the eye upward toward daylight pouring cleanly through a circular concrete oculus.",
      tags: ["concrete", "museum", "staircase", "minimal", "shadow", "interior", "switzerland"],
      wide: false,
      tabletWide: false,
      portrait: true,
    },
    {
      id: "desert-sand-dunes",
      src: "images/desert-sand-dunes.jpg",
      width: 1344,
      height: 756,
      title: "Meridian Ridge",
      category: "Nature",
      location: "Sossusvlei, Namibia",
      year: "2026",
      camera: "DJI Mavic 3 Pro · 70mm",
      description:
        "Late-afternoon sun divides a wind-sculpted dune crest into warm apricot light and deep indigo shadow.",
      tags: ["desert", "sand", "dunes", "aerial", "minimal", "golden hour", "namibia"],
      wide: true,
      tabletWide: true,
      portrait: false,
    },
    {
      id: "terracotta-arches",
      src: "images/terracotta-arches.jpg",
      width: 1024,
      height: 1024,
      title: "Terracotta Portals",
      category: "Architecture",
      location: "Alentejo, Portugal",
      year: "2025",
      camera: "Mamiya 7II · 80mm",
      description:
        "Nested plastered arches frame a solitary slab of cobalt sky, turning afternoon heat into crisp geometric silence.",
      tags: ["arches", "terracotta", "courtyard", "sky", "geometry", "portugal", "minimal"],
      wide: false,
      tabletWide: false,
      portrait: false,
    },
    {
      id: "tokyo-alley",
      src: "images/tokyo-alley.jpg",
      width: 864,
      height: 1152,
      title: "After the Downpour",
      category: "Urban",
      location: "Tokyo, Japan",
      year: "2026",
      camera: "Leica M11 · 35mm",
      description:
        "Warm paper lanterns and muted teal reflections shimmer across wet backstreet asphalt as a lone traveler passes beneath the dusk.",
      tags: ["tokyo", "rain", "night", "alley", "lanterns", "street", "japan"],
      wide: false,
      tabletWide: false,
      portrait: true,
    },
    {
      id: "nordic-pavilion",
      src: "images/nordic-pavilion.jpg",
      width: 1152,
      height: 864,
      title: "Fjord Blue Hour",
      category: "Architecture",
      location: "Aurland, Norway",
      year: "2025",
      camera: "Phase One IQ4 · 40mm",
      description:
        "Amber timber interiors glow quietly against cool Scandinavian twilight, mirrored across glass-calm northern waters.",
      tags: ["pavilion", "glass", "twilight", "norway", "fjord", "modern", "scandinavian"],
      wide: true,
      tabletWide: false,
      portrait: false,
    },
  ];

  /* Application State */
  const state = {
    images: [...INITIAL_IMAGES],
    category: "All",
    search: "",
    layout: loadStorage(STORAGE_KEYS.layout, "editorial"),
    tone: loadStorage(STORAGE_KEYS.tone, "original"),
    theme: loadStorage(STORAGE_KEYS.theme, "dark"),
    favorites: new Set(loadJsonStorage(STORAGE_KEYS.favorites, [])),
    filteredImages: [],
    lightboxIndex: -1,
    isOpen: false,
    isPlaying: false,
    isZoomed: false,
    showCaption: true,
    slideshowTimer: null,
    lastFocusedEl: null,
    touchStartX: 0,
    touchStartY: 0,
    toastTimer: null,
  };

  /* DOM References */
  const dom = {
    html: document.documentElement,
    body: document.body,
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    uploadInput: document.getElementById("upload-input"),
    uploadBtn: document.getElementById("upload-btn"),
    themeToggle: document.getElementById("theme-toggle"),
    categoryList: document.getElementById("category-list"),
    toneSelect: document.getElementById("tone-select"),
    layoutButtons: Array.from(document.querySelectorAll(".layout-btn")),
    resultsSummary: document.getElementById("results-summary"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    galleryGrid: document.getElementById("gallery-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyCopy: document.getElementById("empty-copy"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    lightbox: document.getElementById("lightbox"),
    slideshowBar: document.getElementById("slideshow-bar"),
    lbCounter: document.getElementById("lb-counter"),
    lbCategory: document.getElementById("lb-category"),
    lbToneSelect: document.getElementById("lb-tone-select"),
    lbPlay: document.getElementById("lb-play"),
    lbZoom: document.getElementById("lb-zoom"),
    lbFavorite: document.getElementById("lb-favorite"),
    lbInfo: document.getElementById("lb-info"),
    lbClose: document.getElementById("lb-close"),
    lbStage: document.getElementById("lightbox-stage"),
    lbPrev: document.getElementById("lb-prev"),
    lbNext: document.getElementById("lb-next"),
    lbImageFrame: document.getElementById("lb-image-frame"),
    lbImage: document.getElementById("lb-image"),
    lbCaption: document.getElementById("lb-caption"),
    lbTitle: document.getElementById("lb-title"),
    lbDesc: document.getElementById("lb-desc"),
    lbLocation: document.getElementById("lb-location"),
    lbYear: document.getElementById("lb-year"),
    lbCamera: document.getElementById("lb-camera"),
    lbFilmstrip: document.getElementById("lb-filmstrip"),
    toast: document.getElementById("toast"),
  };

  /* Storage Helpers */
  function loadStorage(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore storage errors */
    }
  }

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  /* Initialization */
  function init() {
    applyTheme(state.theme, false);
    applyLayout(state.layout, false);
    applyTone(state.tone, false);
    bindEvents();
    renderAll();
  }

  /* Theme / Layout / Tone */
  function applyTheme(theme, persist = true) {
    state.theme = theme === "light" ? "light" : "dark";
    dom.html.setAttribute("data-theme", state.theme);
    const label =
      state.theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    dom.themeToggle.setAttribute("aria-label", label);
    if (persist) saveStorage(STORAGE_KEYS.theme, state.theme);
  }

  function applyLayout(layout, persist = true) {
    const valid = ["editorial", "uniform", "masonry"];
    state.layout = valid.includes(layout) ? layout : "editorial";
    dom.galleryGrid.setAttribute("data-layout", state.layout);

    dom.layoutButtons.forEach((btn) => {
      const active = btn.dataset.layout === state.layout;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (persist) saveStorage(STORAGE_KEYS.layout, state.layout);
  }

  function applyTone(tone, persist = true) {
    const valid = ["original", "noir", "warm", "cool", "matte", "vivid"];
    state.tone = valid.includes(tone) ? tone : "original";
    dom.galleryGrid.setAttribute("data-tone", state.tone);
    dom.lightbox.setAttribute("data-tone", state.tone);
    dom.toneSelect.value = state.tone;
    dom.lbToneSelect.value = state.tone;
    if (persist) saveStorage(STORAGE_KEYS.tone, state.tone);
  }

  /* Data Filtering */
  function getCategoryList() {
    const counts = new Map();
    counts.set("All", state.images.length);

    state.images.forEach((img) => {
      counts.set(img.category, (counts.get(img.category) || 0) + 1);
    });

    if (state.favorites.size > 0 || state.category === "Saved") {
      const savedCount = state.images.filter((i) => state.favorites.has(i.id)).length;
      counts.set("Saved", savedCount);
    }

    return Array.from(counts.entries());
  }

  function computeFilteredImages() {
    const query = state.search.trim().toLowerCase();

    return state.images.filter((img) => {
      if (state.category === "Saved" && !state.favorites.has(img.id)) {
        return false;
      }
      if (
        state.category !== "All" &&
        state.category !== "Saved" &&
        img.category !== state.category
      ) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        img.title,
        img.category,
        img.location,
        img.camera,
        img.description,
        img.year,
        ...(img.tags || []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }

  /* Render Functions */
  function renderAll() {
    state.filteredImages = computeFilteredImages();
    renderCategories();
    renderGallery();
    updateSummary();
  }

  function renderCategories() {
    const categories = getCategoryList();
    dom.categoryList.innerHTML = "";

    categories.forEach(([name, count]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-pill";
      btn.setAttribute("role", "tab");
      const active = state.category === name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));

      const labelSpan = document.createElement("span");
      labelSpan.textContent = name;

      const countSpan = document.createElement("span");
      countSpan.className = "category-count";
      countSpan.textContent = String(count);

      btn.append(labelSpan, countSpan);
      btn.addEventListener("click", () => {
        if (state.category === name) return;
        state.category = name;
        renderAll();
      });

      dom.categoryList.appendChild(btn);
    });
  }

  function renderGallery() {
    const items = state.filteredImages;
    const isDefaultFeatured =
      state.category === "All" &&
      state.search.trim() === "" &&
      items.length === INITIAL_IMAGES.length &&
      items.every((item, i) => item.id === INITIAL_IMAGES[i].id);

    dom.galleryGrid.classList.toggle("is-featured-view", isDefaultFeatured);
    dom.galleryGrid.classList.toggle("is-single-item", items.length === 1);
    dom.galleryGrid.innerHTML = "";

    if (items.length === 0) {
      dom.emptyState.hidden = false;
      dom.galleryGrid.hidden = true;
      dom.emptyCopy.textContent =
        state.category === "Saved"
          ? "Click the heart icon on any photograph to build your saved collection."
          : "Try clearing your search or choosing a different category.";
      return;
    }

    dom.emptyState.hidden = true;
    dom.galleryGrid.hidden = false;

    const fragment = document.createDocumentFragment();

    items.forEach((item, index) => {
      const card = document.createElement("figure");
      card.className = "gallery-card";
      if (item.wide) card.classList.add("is-wide");
      if (item.tabletWide) card.classList.add("is-tablet-wide");
      if (item.portrait) card.classList.add("is-portrait");
      card.style.animationDelay = `${Math.min(index * 45, 360)}ms`;

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "card-trigger";
      trigger.setAttribute(
        "aria-label",
        `Open ${item.title} (${item.category}) in lightbox`
      );
      trigger.dataset.index = String(index);

      const img = document.createElement("img");
      img.className = "card-image";
      img.src = item.src;
      img.alt = `${item.title} — ${item.location}`;
      img.loading = index < 4 ? "eager" : "lazy";
      if (item.width && item.height) {
        img.width = item.width;
        img.height = item.height;
      }

      const overlay = document.createElement("figcaption");
      overlay.className = "card-overlay";
      overlay.innerHTML = `
        <p class="card-category">${escapeHtml(item.category)}</p>
        <h2 class="card-title">${escapeHtml(item.title)}</h2>
        <div class="card-sub">
          <span>${escapeHtml(item.location)}</span>
          <span>${escapeHtml(item.year)}</span>
        </div>
      `;

      const badge = document.createElement("span");
      badge.className = "card-expand-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = `${String(index + 1).padStart(2, "0")} / ${String(
        items.length
      ).padStart(2, "0")}`;

      trigger.append(img, overlay, badge);
      trigger.addEventListener("click", () => openLightbox(index, trigger));

      /* Floating Corner Action Buttons */
      const topActions = document.createElement("div");
      topActions.className = "card-top-actions";

      if (item.isUpload) {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "card-action-btn card-remove-btn";
        removeBtn.setAttribute("aria-label", `Remove ${item.title}`);
        removeBtn.title = "Remove uploaded photo";
        removeBtn.innerHTML = `
          <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        `;
        removeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          removeUploadedImage(item.id);
        });
        topActions.appendChild(removeBtn);
      }

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      const isFav = state.favorites.has(item.id);
      favBtn.className = `card-action-btn${isFav ? " is-favorited" : ""}`;
      favBtn.setAttribute(
        "aria-label",
        isFav ? `Remove ${item.title} from saved` : `Save ${item.title}`
      );
      favBtn.setAttribute("aria-pressed", String(isFav));
      favBtn.title = isFav ? "Saved" : "Save photo";
      favBtn.innerHTML = `
        <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 20.5s-7-4.5-9-9.1A5.2 5.2 0 0 1 12 6.6a5.2 5.2 0 0 1 9 4.8c-2 4.6-9 9.1-9 9.1Z" />
        </svg>
      `;
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(item.id);
      });

      topActions.appendChild(favBtn);
      card.append(trigger, topActions);
      fragment.appendChild(card);
    });

    dom.galleryGrid.appendChild(fragment);
  }

  function updateSummary() {
    const count = state.filteredImages.length;
    const noun = count === 1 ? "photograph" : "photographs";
    const parts = [`Showing ${count} ${noun}`];
    if (state.category !== "All") {
      parts.push(`in ${state.category}`);
    }
    if (state.search.trim()) {
      parts.push(`for “${state.search.trim()}”`);
    }
    if (state.tone !== "original") {
      const toneLabel =
        dom.toneSelect.options[dom.toneSelect.selectedIndex]?.text || state.tone;
      parts.push(`· ${toneLabel}`);
    }
    dom.resultsSummary.textContent = parts.join(" ");

    const hasFilters =
      state.category !== "All" ||
      state.search.trim() !== "" ||
      state.tone !== "original";
    dom.resetFiltersBtn.hidden = !hasFilters;
    dom.searchClear.hidden = state.search.length === 0;
  }

  /* Favorites */
  function toggleFavorite(id) {
    const adding = !state.favorites.has(id);
    if (adding) {
      state.favorites.add(id);
      showToast("Saved to your collection");
    } else {
      state.favorites.delete(id);
      showToast("Removed from saved");
    }
    saveStorage(STORAGE_KEYS.favorites, JSON.stringify(Array.from(state.favorites)));

    /* Sync open lightbox button */
    if (state.isOpen) {
      const active = state.filteredImages[state.lightboxIndex];
      if (active && active.id === id) {
        updateLightboxFavoriteButton(id);
      }
    }

    renderAll();

    /* If we removed the last item inside Saved view while lightbox is open */
    if (state.isOpen && state.category === "Saved") {
      if (state.filteredImages.length === 0) {
        closeLightbox();
      } else {
        state.lightboxIndex = Math.min(
          state.lightboxIndex,
          state.filteredImages.length - 1
        );
        renderLightboxContent(false);
        renderFilmstrip();
      }
    }
  }

  function updateLightboxFavoriteButton(id) {
    const isFav = state.favorites.has(id);
    dom.lbFavorite.classList.toggle("is-favorited", isFav);
    dom.lbFavorite.setAttribute("aria-pressed", String(isFav));
    dom.lbFavorite.setAttribute(
      "aria-label",
      isFav ? "Remove from favorites" : "Save to favorites"
    );
  }

  /* Local Upload Support */
  function handleUpload(files) {
    if (!files || files.length === 0) return;

    const added = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      const cleanName = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim();
      const title = cleanName
        ? cleanName.charAt(0).toUpperCase() + cleanName.slice(1)
        : "Untitled Photo";

      const targetCategory =
        state.category !== "All" && state.category !== "Saved"
          ? state.category
          : "Uploads";

      added.push({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        src: url,
        title,
        category: targetCategory,
        location: "Local Upload",
        year: String(new Date().getFullYear()),
        camera: "Added from device",
        description: "Locally added photograph stored for this browser session.",
        tags: ["upload", "local", targetCategory.toLowerCase()],
        isUpload: true,
        wide: false,
        tabletWide: false,
        portrait: false,
      });
    });

    if (added.length > 0) {
      state.images.unshift(...added);
      renderAll();
      showToast(
        added.length === 1
          ? `Added “${added[0].title}”`
          : `Added ${added.length} photographs`
      );
    }

    dom.uploadInput.value = "";
  }

  function removeUploadedImage(id) {
    const target = state.images.find((i) => i.id === id);
    if (!target || !target.isUpload) return;
    URL.revokeObjectURL(target.src);
    state.images = state.images.filter((i) => i.id !== id);
    state.favorites.delete(id);
    saveStorage(STORAGE_KEYS.favorites, JSON.stringify(Array.from(state.favorites)));
    renderAll();
    showToast("Removed uploaded photo");
  }

  /* Lightbox Controls */
  function openLightbox(index, triggerEl) {
    if (state.filteredImages.length === 0) return;

    state.lastFocusedEl = triggerEl || document.activeElement;
    state.lightboxIndex = index;
    state.isOpen = true;
    setZoom(false);

    renderFilmstrip();
    renderLightboxContent(false);

    dom.lightbox.classList.add("is-open");
    dom.lightbox.setAttribute("aria-hidden", "false");
    dom.body.classList.add("no-scroll");

    /* Focus close button cleanly for keyboard users */
    requestAnimationFrame(() => dom.lbClose.focus({ preventScroll: true }));
  }

  function closeLightbox() {
    if (!state.isOpen) return;
    stopSlideshow();
    setZoom(false);
    state.isOpen = false;
    dom.lightbox.classList.remove("is-open");
    dom.lightbox.setAttribute("aria-hidden", "true");
    dom.body.classList.remove("no-scroll");

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus({ preventScroll: true });
    }
  }

  function navigateLightbox(step) {
    const total = state.filteredImages.length;
    if (total <= 1) return;
    setZoom(false);
    state.lightboxIndex = (state.lightboxIndex + step + total) % total;
    renderLightboxContent(true);

    if (state.isPlaying) {
      restartSlideshowTimer();
    }
  }

  function jumpToLightboxIndex(index) {
    if (index === state.lightboxIndex) return;
    setZoom(false);
    state.lightboxIndex = index;
    renderLightboxContent(true);

    if (state.isPlaying) {
      restartSlideshowTimer();
    }
  }

  function renderLightboxContent(animate = true) {
    const item = state.filteredImages[state.lightboxIndex];
    if (!item) return;

    const total = state.filteredImages.length;
    const update = () => {
      dom.lbImage.src = item.src;
      dom.lbImage.alt = `${item.title} — ${item.location}`;
      dom.lbTitle.textContent = item.title;
      dom.lbDesc.textContent = item.description;
      dom.lbCategory.textContent = item.category;
      dom.lbLocation.textContent = item.location;
      dom.lbYear.textContent = item.year;
      dom.lbCamera.textContent = item.camera;
      dom.lbCounter.textContent = `${String(state.lightboxIndex + 1).padStart(
        2,
        "0"
      )} / ${String(total).padStart(2, "0")}`;

      updateLightboxFavoriteButton(item.id);
      syncActiveFilmstripThumb();

      /* Preload adjacent images for silky navigation */
      if (total > 1) {
        const nextImg = new Image();
        nextImg.src = state.filteredImages[(state.lightboxIndex + 1) % total].src;
        const prevImg = new Image();
        prevImg.src =
          state.filteredImages[(state.lightboxIndex - 1 + total) % total].src;
      }

      /* Disable arrows visually if only 1 image */
      const single = total <= 1;
      dom.lbPrev.hidden = single;
      dom.lbNext.hidden = single;
    };

    if (!animate) {
      update();
      return;
    }

    dom.lightbox.classList.add("is-transitioning");
    window.setTimeout(() => {
      update();
      const finish = () => dom.lightbox.classList.remove("is-transitioning");
      if (dom.lbImage.complete) {
        requestAnimationFrame(finish);
      } else {
        dom.lbImage.addEventListener("load", finish, { once: true });
        dom.lbImage.addEventListener("error", finish, { once: true });
      }
    }, 150);
  }

  function renderFilmstrip() {
    dom.lbFilmstrip.innerHTML = "";
    if (state.filteredImages.length <= 1) {
      dom.lbFilmstrip.hidden = true;
      return;
    }
    dom.lbFilmstrip.hidden = false;

    state.filteredImages.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb-thumb";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-label", `View ${item.title}`);
      btn.dataset.index = String(index);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = "";
      img.loading = "lazy";

      btn.appendChild(img);
      btn.addEventListener("click", () => jumpToLightboxIndex(index));
      dom.lbFilmstrip.appendChild(btn);
    });

    syncActiveFilmstripThumb();
  }

  function syncActiveFilmstripThumb() {
    const thumbs = dom.lbFilmstrip.querySelectorAll(".lb-thumb");
    thumbs.forEach((thumb, i) => {
      const active = i === state.lightboxIndex;
      thumb.classList.toggle("is-active", active);
      thumb.setAttribute("aria-selected", String(active));
      if (active) {
        thumb.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    });
  }

  /* Zoom Pan */
  function setZoom(zoomed) {
    state.isZoomed = zoomed;
    dom.lbImageFrame.classList.toggle("is-zoomed", zoomed);
    dom.lbZoom.classList.toggle("is-zoomed", zoomed);
    dom.lbZoom.setAttribute("aria-pressed", String(zoomed));
    if (!zoomed) {
      dom.lbImage.style.transformOrigin = "center center";
    }
  }

  function toggleZoom() {
    if (state.isPlaying && !state.isZoomed) stopSlideshow();
    setZoom(!state.isZoomed);
  }

  /* Slideshow */
  function toggleSlideshow() {
    if (state.filteredImages.length <= 1) return;
    if (state.isPlaying) {
      stopSlideshow();
    } else {
      startSlideshow();
    }
  }

  function startSlideshow() {
    setZoom(false);
    state.isPlaying = true;
    dom.lbPlay.classList.add("is-playing");
    dom.lbPlay.setAttribute("aria-label", "Pause slideshow");
    restartSlideshowTimer();
  }

  function stopSlideshow() {
    state.isPlaying = false;
    dom.lbPlay.classList.remove("is-playing");
    dom.lbPlay.setAttribute("aria-label", "Start slideshow");
    clearTimeout(state.slideshowTimer);
    dom.slideshowBar.classList.remove("is-running");
  }

  function restartSlideshowTimer() {
    clearTimeout(state.slideshowTimer);
    dom.slideshowBar.classList.remove("is-running");
    /* Force reflow to restart CSS keyframe animation */
    void dom.slideshowBar.offsetWidth;
    dom.slideshowBar.classList.add("is-running");
    state.slideshowTimer = window.setTimeout(() => {
      if (state.isOpen && state.isPlaying) {
        navigateLightbox(1);
      }
    }, SLIDESHOW_MS);
  }

  /* Info Drawer Toggle */
  function toggleCaption() {
    state.showCaption = !state.showCaption;
    dom.lbCaption.classList.toggle("is-hidden", !state.showCaption);
    dom.lbInfo.classList.toggle("is-active", state.showCaption);
    dom.lbInfo.setAttribute("aria-pressed", String(state.showCaption));
  }

  /* Reset Filters */
  function resetAllFilters() {
    state.category = "All";
    state.search = "";
    dom.searchInput.value = "";
    applyTone("original");
    renderAll();
  }

  /* Toast */
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove("is-visible");
    }, 2200);
  }

  /* Safe HTML Escape */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Event Bindings */
  function bindEvents() {
    /* Search */
    dom.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderAll();
    });

    dom.searchClear.addEventListener("click", () => {
      state.search = "";
      dom.searchInput.value = "";
      dom.searchInput.focus();
      renderAll();
    });

    /* Upload */
    dom.uploadBtn.addEventListener("click", () => dom.uploadInput.click());
    dom.uploadInput.addEventListener("change", (e) => handleUpload(e.target.files));

    /* Theme Toggle */
    dom.themeToggle.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    /* Tone Selects (Synced) */
    dom.toneSelect.addEventListener("change", (e) => {
      applyTone(e.target.value);
      updateSummary();
    });

    dom.lbToneSelect.addEventListener("change", (e) => {
      applyTone(e.target.value);
      updateSummary();
    });

    /* Layout Switcher */
    dom.layoutButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyLayout(btn.dataset.layout));
    });

    /* Reset Filters */
    dom.resetFiltersBtn.addEventListener("click", resetAllFilters);
    dom.emptyResetBtn.addEventListener("click", resetAllFilters);

    /* Lightbox Close */
    dom.lbClose.addEventListener("click", closeLightbox);
    dom.lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });

    /* Clicking empty stage area outside image closes lightbox */
    dom.lbStage.addEventListener("click", (e) => {
      if (e.target === dom.lbStage || e.target.id === "lb-figure") {
        closeLightbox();
      }
    });

    /* Lightbox Navigation */
    dom.lbPrev.addEventListener("click", () => navigateLightbox(-1));
    dom.lbNext.addEventListener("click", () => navigateLightbox(1));

    /* Lightbox Controls */
    dom.lbPlay.addEventListener("click", toggleSlideshow);
    dom.lbZoom.addEventListener("click", toggleZoom);
    dom.lbInfo.addEventListener("click", toggleCaption);
    dom.lbFavorite.addEventListener("click", () => {
      const current = state.filteredImages[state.lightboxIndex];
      if (current) toggleFavorite(current.id);
    });

    /* Click-to-zoom & pointer pan */
    dom.lbImageFrame.addEventListener("click", toggleZoom);
    dom.lbImageFrame.addEventListener("pointermove", (e) => {
      if (!state.isZoomed) return;
      const rect = dom.lbImageFrame.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      dom.lbImage.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
    });

    /* Touch Swipe Gestures inside Lightbox */
    dom.lbStage.addEventListener(
      "touchstart",
      (e) => {
        if (state.isZoomed || e.touches.length !== 1) return;
        state.touchStartX = e.touches[0].clientX;
        state.touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    dom.lbStage.addEventListener(
      "touchend",
      (e) => {
        if (state.isZoomed || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - state.touchStartX;
        const dy = e.changedTouches[0].clientY - state.touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          navigateLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    /* Global Keyboard Shortcuts */
    document.addEventListener("keydown", (e) => {
      if (!state.isOpen) {
        if (e.key === "/" && document.activeElement !== dom.searchInput) {
          e.preventDefault();
          dom.searchInput.focus();
        }
        return;
      }

      if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") {
        if (e.key === "Escape") closeLightbox();
        return;
      }

      switch (e.key) {
        case "Escape":
          e.preventDefault();
          closeLightbox();
          break;
        case "ArrowLeft":
          e.preventDefault();
          navigateLightbox(-1);
          break;
        case "ArrowRight":
          e.preventDefault();
          navigateLightbox(1);
          break;
        case " ":
          e.preventDefault();
          toggleSlideshow();
          break;
        case "z":
        case "Z":
          e.preventDefault();
          toggleZoom();
          break;
        case "i":
        case "I":
          e.preventDefault();
          toggleCaption();
          break;
        case "f":
        case "F": {
          e.preventDefault();
          const active = state.filteredImages[state.lightboxIndex];
          if (active) toggleFavorite(active.id);
          break;
        }
        default:
          break;
      }
    });
  }

  init();
})();
