(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sessionGet(key) {
    try { return window.sessionStorage.getItem(key); } catch { return null; }
  }
  function sessionSet(key, value) {
    try { window.sessionStorage.setItem(key, value); return true; } catch { return false; }
  }
  const state = {
    works: [],
    filter: "all",
    ageAccepted: false,
    lightboxItems: [],
    lightboxIndex: 0,
    lightboxOrigin: null,
    sessionStarted: Date.now()
  };

  const fixedTitles = {
    "01.jpg": "City dream", "02.jpg": "Blue hour", "03.jpg": "The long way home",
    "04.jpg": "Character study", "05.jpg": "Night thoughts", "06.jpg": "Wolf portrait",
    "07.jpg": "After the last train", "08.jpg": "Bara study",
    "wip01.jpg": "Figure sketch", "wip02.jpg": "Portrait sketch"
  };

  function escapeUrlFile(name) {
    return name.split("/").map(encodeURIComponent).join("/");
  }

  function filenameTitle(name) {
    const key = name.toLowerCase();
    if (fixedTitles[key]) return fixedTitles[key];
    return name.replace(/\.[^.]+$/, "")
      .replace(/^(adult|nsfw)[-_ ]+/i, "")
      .replace(/^wip[-_ ]*/i, "Sketch ")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Untitled";
  }

  function normalizedName(name) {
    return name.replace(/\s\(\d+\)(?=\.[^.]+$)/, "");
  }

  function classify(name, relativePath) {
    const stem = normalizedName(name).replace(/\.[^.]+$/, "").toLowerCase();
    const numeric = stem.match(/^0*(\d+)$/);
    const id = numeric ? String(Number(numeric[1])).padStart(2, "0") : stem;
    const folders = relativePath.split("/").slice(0, -1).map((part) => part.toLowerCase());
    const adult = folders.some((part) => ["adult", "nsfw", "18-plus"].includes(part)) ||
      /^(adult|nsfw)[-_ ]/i.test(name) ||
      (folders.length === 0 && ["02", "03", "07", "wip01"].includes(id));
    let category = "drawing";
    if (folders.some((part) => ["ui-ux", "uiux", "ui", "ux", "interface"].includes(part))) category = "ui-ux";
    else if (folders.some((part) => ["graphics", "graphic", "graphic-design", "branding"].includes(part))) category = "graphics";
    else if (folders.some((part) => ["mockups", "mockup"].includes(part))) category = "mockups";
    return { adult, category, id };
  }

  async function discoverWorks() {
    const commit = location.pathname.match(/^\/[^/]+\/[^/]+\/([a-f0-9]{40})\//i);
    const ref = commit ? commit[1] : "main";
    const endpoint = "https://api.github.com/repos/nanherhew/nanherhew.github.io/git/trees/" + encodeURIComponent(ref) + "?recursive=1";
    try {
      const response = await fetch(endpoint, { headers: { Accept: "application/vnd.github+json" } });
      if (!response.ok) throw new Error("Artwork index unavailable");
      const tree = await response.json();
      const allImages = (tree.tree || []).filter((file) =>
        file && file.type === "blob" && /^arts\//i.test(file.path || "") &&
        /\.(jpe?g|png|webp|gif|avif)$/i.test(file.path)
      );
      const availablePaths = new Set(allImages.map((file) => file.path));
      const byFile = new Map();
      for (const file of allImages) {
        const relative = file.path.slice("arts/".length);
        const parts = relative.split("/");
        if (parts.some((part) => part.toLowerCase() === "thumbs")) continue;
        const name = parts[parts.length - 1];
        if (/^(?:hero|age-banner|(?:archive|practice|room)-divider|corner-tape(?:-blur-\d+)?|retro-desk-collage)(?:\s\(\d+\))?\./i.test(name)) continue;
        const parent = parts.slice(0, -1).join("/");
        const base = normalizedName(name);
        const key = (parent ? parent + "/" : "") + base.toLowerCase();
        const previous = byFile.get(key);
        if (!previous || Number(file.size || 0) > Number(previous.size || 0)) {
          byFile.set(key, { name, path: file.path, size: file.size || 0 });
        }
      }
      return [...byFile.values()].map((file) => {
        const relative = file.path.slice("arts/".length);
        const parts = relative.split("/");
        const name = parts[parts.length - 1];
        const parent = parts.slice(0, -1).join("/");
        const thumbPath = parent
          ? "arts/" + parent + "/thumbs/" + name
          : "arts/thumbs/" + normalizedName(name);
        return {
          ...file,
          thumbPath: availablePaths.has(thumbPath) ? thumbPath : file.path
        };
      });
    } catch {
      return [];
    }
  }

  function mapFiles(files) {
    return files.map((file, index) => {
      const name = file.name;
      const base = normalizedName(name);
      const tags = classify(name, file.path.slice("arts/".length));
      return {
        name, base, path: file.path,
        src: "./" + escapeUrlFile(file.path),
        thumb: "./" + escapeUrlFile(file.thumbPath || file.path),
        title: filenameTitle(base),
        category: tags.category,
        adult: tags.adult,
        number: tags.id === "wip01" || tags.id === "wip02" ? "SK" : (/^\d+$/.test(tags.id) ? tags.id : String(index + 1).padStart(2, "0")),
        index: String(index + 1).padStart(2, "0")
      };
    }).sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: "base" }));
  }

  function categoryLabel(category) {
    return category === "ui-ux" ? "UI / UX" :
      category === "graphics" ? "Graphic design" :
      category === "mockups" ? "Mockup" : "Drawing";
  }

  function categoryDescription(category) {
    return category === "ui-ux" ? "Interface design / user experience" :
      category === "graphics" ? "Graphic design / visual identity" :
      category === "mockups" ? "Mockup / presentation" :
      "Character illustration / original artwork";
  }

  function renderProfileWorks() {
    const container = $("profileGallery");
    if (!container) return;
    container.replaceChildren();
    state.works.filter((work) => !work.adult).slice(0, 3).forEach((work, index) => {
      const figure = document.createElement("figure");
      figure.className = "profile-gallery__item";
      figure.style.setProperty("--tilt", (index === 1 ? 1.2 : -1.1) + "deg");
      const image = document.createElement("img");
      image.src = work.thumb;
      image.alt = work.title + " — selected public illustration";
      image.loading = "lazy";
      image.decoding = "async";
      const caption = document.createElement("figcaption");
      caption.textContent = work.title;
      figure.append(image, caption);
      container.append(figure);
    });
  }

  function makeCard(work, index, adult) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "art-card" + (adult ? " art-card--adult" : "");
    button.setAttribute("aria-label", "Open " + work.title);
    button.style.setProperty("--delay", Math.min(index * 55, 440) + "ms");

    const visual = document.createElement("span");
    visual.className = "art-card__visual";
    const image = document.createElement("img");
    image.alt = work.title + " — illustration by Nanher Hew";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = work.thumb;
    let retriedFullSize = false;
    image.addEventListener("error", () => {
      if (!retriedFullSize && work.thumb !== work.src) {
        retriedFullSize = true;
        image.src = work.src;
        return;
      }
      button.remove();
      const grid = button.closest(".art-grid");
      const remaining = grid ? grid.querySelectorAll(".art-card").length : 0;
      if (grid && grid.id === "artGrid") $("workCount").textContent = remaining + (remaining === 1 ? " piece" : " pieces");
      if (grid && grid.id === "adultArtGrid") $("adultCount").textContent = remaining + (remaining === 1 ? " RECORD" : " RECORDS");
    });
    const number = document.createElement("span");
    number.className = "art-card__index";
    number.textContent = work.number;
    visual.append(image, number);

    const caption = document.createElement("span");
    caption.className = "art-card__caption";
    const title = document.createElement("strong");
    title.textContent = work.title;
    const category = document.createElement("span");
    category.textContent = categoryLabel(work.category);
    caption.append(title, category);
    button.append(visual, caption);
    button.addEventListener("click", () => openLightbox(adult ? adultWorks() : visibleWorks(), work, button));
    return button;
  }

  function adultWorks() {
    return state.works.filter((work) => work.adult);
  }

  function visibleWorks() {
    return state.works.filter((work) => !work.adult && (state.filter === "all" || work.category === state.filter));
  }

  function renderGrid(container, works, adult) {
    container.replaceChildren();
    if (works.length === 0) {
      const empty = document.createElement("p");
      empty.className = "archive-empty";
      empty.textContent = "Nothing saved here yet.";
      container.append(empty);
      return;
    }
    works.forEach((work, index) => container.append(makeCard(work, index, adult)));
  }

  function updateGallery() {
    const works = visibleWorks();
    renderGrid($("artGrid"), works, false);
    const count = works.length;
    $("workCount").textContent = count + (count === 1 ? " piece" : " pieces");
  }

  function setupFilters() {
    $("workFilters").addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      state.filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      updateGallery();
    });
    $("surpriseButton").addEventListener("click", () => {
      const works = visibleWorks();
      if (!works.length) return;
      const pick = works[Math.floor(Math.random() * works.length)];
      const card = [...$("artGrid").querySelectorAll(".art-card")].find((item) => item.getAttribute("aria-label") === "Open " + pick.title);
      if (card) openLightbox(works, pick, card);
    });
  }

  function renderAdultGallery() {
    const works = adultWorks();
    renderGrid($("adultArtGrid"), works, true);
    $("adultCount").textContent = works.length + (works.length === 1 ? " RECORD" : " RECORDS");
    $("adultGallery").hidden = false;
    $("openAdultGate").innerHTML = "Close 18+ gallery <span aria-hidden='true'>↗</span>";
  }

  function setupAgeGate() {
    const dialog = $("ageGate");
    state.ageAccepted = sessionGet("nh-adult-age-declared-v3") === "yes";
    $("openAdultGate").addEventListener("click", () => {
      if (state.ageAccepted) {
        if ($("adultGallery").hidden) renderAdultGallery();
        else {
          $("adultGallery").hidden = true;
          $("openAdultGate").innerHTML = "Enter 18+ gallery <span aria-hidden='true'>↗</span>";
        }
        return;
      }
      if (!dialog.open) dialog.showModal();
    });
    const close = () => { if (dialog.open) dialog.close(); };
    $("ageLeave").addEventListener("click", close);
    $("ageClose").addEventListener("click", close);
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); close(); });
    $("ageEnter").addEventListener("click", () => {
      state.ageAccepted = true;
      sessionSet("nh-adult-age-declared-v3", "yes");
      close();
      renderAdultGallery();
      window.setTimeout(() => $("adultGallery").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }), 80);
    });
  }

  function openLightbox(items, work, origin) {
    const dialog = $("lightbox");
    state.lightboxItems = items;
    state.lightboxIndex = items.indexOf(work);
    state.lightboxOrigin = origin;
    updateLightbox();
    if (!dialog.open) dialog.showModal();
  }

  function updateLightbox() {
    const work = state.lightboxItems[state.lightboxIndex];
    if (!work) return;
    $("lightboxImage").src = work.src;
    $("lightboxImage").alt = work.title + " — illustration by Nanher Hew";
    $("lightboxTitle").textContent = work.title;
    $("lightboxKicker").textContent = categoryLabel(work.category).toUpperCase() + " / PROJECT";
    $("lightboxDescription").textContent = categoryDescription(work.category);
    $("lightboxMeta").textContent = work.path.replace(/^arts\//, "") + " / " + work.number;
    $("lightboxCounter").textContent = String(state.lightboxIndex + 1).padStart(2, "0") + " / " + String(state.lightboxItems.length).padStart(2, "0");
  }

  function changeLightbox(direction) {
    if (!state.lightboxItems.length) return;
    state.lightboxIndex = (state.lightboxIndex + direction + state.lightboxItems.length) % state.lightboxItems.length;
    updateLightbox();
  }

  function setupLightbox() {
    const dialog = $("lightbox");
    $("lightboxClose").addEventListener("click", () => dialog.close());
    $("lightboxPrev").addEventListener("click", () => changeLightbox(-1));
    $("lightboxNext").addEventListener("click", () => changeLightbox(1));
    dialog.addEventListener("close", () => {
      if (state.lightboxOrigin && state.lightboxOrigin.isConnected) state.lightboxOrigin.focus({ preventScroll: true });
      state.lightboxOrigin = null;
    });
    document.addEventListener("keydown", (event) => {
      if (!dialog.open) return;
      if (event.key === "ArrowLeft") changeLightbox(-1);
      if (event.key === "ArrowRight") changeLightbox(1);
    });
  }

  function setupAccessSequence() {
    const gate = $("accessSequence");
    const transition = $("systemTransition");
    const phrases = [
      "YOUR THOUGHTS ARRIVED BEFORE YOU DID.",
      "THE SIGNAL KNOWS WHICH MEMORY YOU WILL KEEP.",
      "DON'T TRUST A THOUGHT THAT SAYS IT'S YOURS.",
      "STAY STILL. THE ARCHIVE IS LEARNING YOUR SHAPE.",
      "THE EXIT WAS ONLY AN IDEA.",
      "YOU NEVER SAW THIS MESSAGE."
    ];
    const lastPhrase = sessionGet("nh-control-phrase-v1");
    const choices = phrases.filter((phrase) => phrase !== lastPhrase);
    const phrase = choices[Math.floor(Math.random() * choices.length)] || phrases[0];
    sessionSet("nh-control-phrase-v1", phrase);
    $("accessWhisper").textContent = phrase;

    let loadTimer = 0;
    let authTimer = 0;
    const startLoading = () => {
      if (gate.dataset.stage !== "wake") return;
      gate.dataset.stage = "loading";
      $("accessWake").hidden = true;
      $("accessOpening").hidden = false;
      $("accessProgressFill").style.transform = "scaleX(0)";
      $("accessPercent").textContent = "00%";
      $("accessOpening").querySelector('[role="progressbar"]').setAttribute("aria-valuenow", "0");

      const startedAt = performance.now();
      const progress = $("accessOpening").querySelector('[role="progressbar"]');
      let lastAnnouncedProgress = -5;
      loadTimer = window.setInterval(() => {
        const amount = Math.min(100, Math.floor(((performance.now() - startedAt) / 3000) * 100));
        $("accessProgressFill").style.transform = "scaleX(" + amount / 100 + ")";
        $("accessPercent").textContent = String(amount).padStart(2, "0") + "%";
        if (amount >= lastAnnouncedProgress + 5 || amount === 100) {
          progress.setAttribute("aria-valuenow", String(amount));
          lastAnnouncedProgress = amount;
        }
        if (amount >= 100) {
          window.clearInterval(loadTimer);
          gate.dataset.stage = "granted";
          $("accessOpening").hidden = true;
          $("accessGranted").hidden = false;
          authTimer = window.setTimeout(() => {
            $("accessGranted").hidden = true;
            $("accessAuthorize").hidden = false;
            gate.dataset.stage = "authorization";
            $("authorizeAccess").focus({ preventScroll: true });
          }, reducedMotion ? 180 : 760);
        }
      }, 50);
    };

    $("beginAccess").addEventListener("click", startLoading);
    document.addEventListener("keydown", (event) => {
      if (gate.dataset.stage !== "wake") return;
      event.preventDefault();
      startLoading();
    });

    $("authorizeAccess").addEventListener("click", () => {
      if (gate.dataset.stage !== "authorization") return;
      window.clearTimeout(authTimer);
      gate.dataset.stage = "departing";
      transition.classList.add("is-active");
      const timing = reducedMotion ? { reveal: 80, end: 220 } : { reveal: 650, end: 1400 };
      window.setTimeout(() => {
        gate.hidden = true;
        document.body.classList.remove("state-locked");
        document.body.classList.add("archive-awake");
        window.setTimeout(() => document.body.classList.remove("archive-awake"), 1100);
      }, timing.reveal);
      window.setTimeout(() => transition.classList.remove("is-active"), timing.end);
    });
  }

  function setupMonitor() {
    const panel = $("studioMonitor");
    $("monitorToggle").addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      $("monitorToggle").setAttribute("aria-expanded", String(!panel.hidden));
    });
    $("monitorClose").addEventListener("click", () => {
      panel.hidden = true;
      $("monitorToggle").setAttribute("aria-expanded", "false");
      $("monitorToggle").focus({ preventScroll: true });
    });
    const update = () => {
      const elapsed = Math.max(0, Math.floor((Date.now() - state.sessionStarted) / 1000));
      const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const secs = String(elapsed % 60).padStart(2, "0");
      $("sessionTime").textContent = mins + ":" + secs;
      const activity = Math.max(1, 84 - Math.floor(elapsed / 22));
      $("brainValue").textContent = String(activity);
      $("brainMeterFill").style.width = activity + "%";
      document.querySelector(".brain-meter").setAttribute("aria-valuenow", String(activity));
    };
    update();
    window.setInterval(update, 1000);
  }

  function setupVisualEffects() {
    $("motionToggle").addEventListener("click", () => {
      const activeFx = $("motionToggle").getAttribute("aria-pressed") === "true";
      $("motionToggle").setAttribute("aria-pressed", String(!activeFx));
      $("motionLabel").textContent = activeFx ? "OFF" : "ON";
      document.body.classList.toggle("fx-off", activeFx);
    });
  }

  function setupParallax() {
    const layers = [...document.querySelectorAll("[data-parallax]")];
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches || !layers.length) return;
    let lastPointer = null;
    let frame = 0;
    const reset = () => {
      layers.forEach((layer) => {
        layer.style.setProperty("--parallax-x", "0px");
        layer.style.setProperty("--parallax-y", "0px");
      });
    };
    const paint = () => {
      frame = 0;
      if (document.body.classList.contains("fx-off") || !lastPointer) {
        reset();
        return;
      }
      const x = (lastPointer.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const y = (lastPointer.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.parallax) || 0;
        layer.style.setProperty("--parallax-x", (-x * depth).toFixed(1) + "px");
        layer.style.setProperty("--parallax-y", (-y * depth).toFixed(1) + "px");
      });
    };
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      lastPointer = event;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      lastPointer = null;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }, { passive: true });
    $("motionToggle").addEventListener("click", () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    });
  }

  function setupAboutThoughts() {
    const notes = [
      "The detail I nearly remove is often the one that makes the character.",
      "I like a drawing best when it leaves one thing unanswered.",
      "Colour can be loud. A character still needs a pulse."
    ];
    const thought = $("aboutThought");
    const next = $("nextThought");
    if (!thought || !next) return;
    let current = 0;
    next.addEventListener("click", () => {
      current = (current + 1) % notes.length;
      thought.textContent = notes[current];
    });
  }

  function setupScrollDecode() {
    const target = $("artistIntroDecode");
    if (!target || reducedMotion || !("IntersectionObserver" in window)) return;
    const finalText = target.textContent;
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      target.classList.add("is-decoding");
      const startedAt = performance.now();
      const duration = 1250;
      const render = (now) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const resolvedCount = Math.floor(progress * finalText.length);
        let frame = "";
        for (let index = 0; index < finalText.length; index += 1) {
          const character = finalText[index];
          if (!/[a-z0-9]/i.test(character) || index < resolvedCount) {
            frame += character;
          } else {
            frame += alphabet[Math.floor(Math.random() * alphabet.length)];
          }
        }
        target.textContent = frame;
        if (progress < 1) {
          window.requestAnimationFrame(render);
        } else {
          target.textContent = finalText;
          target.classList.remove("is-decoding");
        }
      };
      window.requestAnimationFrame(render);
    }, { threshold: 0.35 });
    observer.observe(target);
  }

  function setupRevealsAndNav() {
    if (!("IntersectionObserver" in window)) return;
    if (!reducedMotion) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll(".page-section").forEach((section) => {
        section.classList.add("js-reveal");
        revealObserver.observe(section);
      });
    }
    const targets = [...document.querySelectorAll("main section[id], #association-index")];
    const links = [...document.querySelectorAll(".site-nav a")];
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    targets.forEach((target) => navObserver.observe(target));
  }

  function init() {
    setupAccessSequence();
    setupFilters();
    setupAgeGate();
    setupLightbox();
    setupMonitor();
    setupVisualEffects();
    setupRevealsAndNav();
    setupScrollDecode();
    setupParallax();
    setupAboutThoughts();
    discoverWorks().then((files) => {
      state.works = mapFiles(files);
      updateGallery();
      renderProfileWorks();
      $("announcer").textContent = state.works.length + " artworks found.";
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();