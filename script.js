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

  function classify(name) {
    const stem = normalizedName(name).replace(/\.[^.]+$/, "").toLowerCase();
    const numeric = stem.match(/^0*(\d+)$/);
    const id = numeric ? String(Number(numeric[1])).padStart(2, "0") : stem;
    const adult = /^(adult|nsfw)[-_ ]/i.test(name) || ["02", "03", "07", "wip01"].includes(id);
    let category = "characters";
    if (/^wip[-_ ]?/i.test(stem)) category = "sketches";
    if (id === "08" || id === "03" || id === "07" || /\bbara\b/i.test(stem)) category = "bara";
    if (adult && /^wip[-_ ]?/i.test(stem)) category = "sketches";
    return { adult, category, id };
  }

  async function discoverWorks() {
    const commit = location.pathname.match(/^\/[^/]+\/[^/]+\/([a-f0-9]{40})\//i);
    const ref = commit ? commit[1] : "main";
    const endpoint = "https://api.github.com/repos/nanherhew/nanherhew.github.io/contents/arts?ref=" + encodeURIComponent(ref);
    try {
      const response = await fetch(endpoint, { headers: { Accept: "application/vnd.github+json" } });
      if (!response.ok) throw new Error("Artwork index unavailable");
      const files = await response.json();
      const byBase = new Map();
      for (const file of files) {
        if (!file || file.type !== "file" || !/\.(jpe?g|png|webp|gif|avif)$/i.test(file.name)) continue;
        if (/^(hero|age-banner)(?:\s\(\d+\))?\./i.test(file.name)) continue;
        const base = normalizedName(file.name);
        const key = base.toLowerCase();
        const previous = byBase.get(key);
        if (!previous || Number(file.size || 0) > Number(previous.size || 0)) byBase.set(key, file);
      }
      return [...byBase.values()];
    } catch {
      return [];
    }
  }

  function mapFiles(files) {
    return files.map((file, index) => {
      const name = file.name;
      const base = normalizedName(name);
      const tags = classify(base);
      const safeUrl = "./arts/" + escapeUrlFile(name);
      const thumbMatch = base.match(/^(?:0[1-8]|wip0[12])\.(?:jpe?g|png)$/i);
      const thumb = thumbMatch ? "./arts/thumbs/" + escapeUrlFile(base) : safeUrl;
      return {
        name, base, src: safeUrl, thumb,
        title: filenameTitle(base),
        category: tags.category,
        adult: tags.adult,
        number: tags.id,
        index: String(index + 1).padStart(2, "0")
      };
    }).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
  }

  function categoryLabel(category) {
    return category === "sketches" ? "Sketch" : category === "bara" ? "Bara" : "Character";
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
    number.textContent = work.number === "wip01" || work.number === "wip02" ? "SK" : work.number;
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
    $("lightboxMeta").textContent = categoryLabel(work.category) + " / " + work.number;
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

    const playEntrySound = (audio, volume) => {
      audio.currentTime = 0;
      audio.volume = volume;
      const playback = audio.play();
      if (playback && typeof playback.catch === "function") playback.catch(() => {});
    };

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
      playEntrySound($("entryTerminal"), 0.5);

      const startedAt = performance.now();
      const progress = $("accessOpening").querySelector('[role="progressbar"]');
      let lastAnnouncedProgress = -5;
      loadTimer = window.setInterval(() => {
        const amount = Math.min(100, Math.floor(((performance.now() - startedAt) / 5000) * 100));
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
      playEntrySound($("entryPortal"), 0.68);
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

  function setupAudioAndEffects() {
    const player = $("ambientMusic");
    const toggle = $("soundToggle");
    const slider = $("musicVolume");
    const label = $("soundLabel");
    player.volume = Number(slider.value) / 100;
    $("musicVolumeValue").value = slider.value + "%";
    $("musicVolumeValue").textContent = slider.value + "%";
    slider.addEventListener("input", () => {
      player.volume = Number(slider.value) / 100;
      $("musicVolumeValue").value = slider.value + "%";
      $("musicVolumeValue").textContent = slider.value + "%";
    });
    toggle.addEventListener("click", async () => {
      if (player.paused) {
        try {
          await player.play();
          toggle.setAttribute("aria-pressed", "true");
          label.textContent = "Sound on";
        } catch {
          label.textContent = "Unavailable";
        }
      } else {
        player.pause();
        toggle.setAttribute("aria-pressed", "false");
        label.textContent = "Sound off";
      }
    });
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

  function setupHorizontalScroll() {
    const toggle = $("horizontalScrollToggle");
    const label = $("horizontalScrollLabel");
    const main = $("main");
    const footer = document.querySelector("body > .site-footer:not(.legal-footer)");
    const footerAnchor = $("ageGate") || document.querySelector(".screen-overlay");
    let enabled = false;

    const panels = () => [...main.children].filter((node) => node.tagName === "SECTION" || node.classList.contains("site-footer"));
    const setPressed = (value) => {
      toggle.setAttribute("aria-pressed", String(value));
      label.textContent = value ? "ON" : "OFF";
    };
    const closestVerticalSection = () => {
      const items = panels();
      let bestIndex = 0;
      let bestDistance = Infinity;
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.bottom) / 2 - window.innerHeight / 2);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      return bestIndex;
    };
    const enable = () => {
      const items = panels();
      if (!items.length) return;
      const index = closestVerticalSection();
      enabled = true;
      if (footer && footer.parentElement !== main) main.appendChild(footer);
      document.body.classList.add("horizontal-mode");
      window.scrollTo(0, 0);
      setPressed(true);
      window.requestAnimationFrame(() => {
        main.scrollLeft = index * main.clientWidth;
      });
    };
    const disable = () => {
      const items = panels();
      const index = Math.max(0, Math.min(items.length - 1, Math.round(main.scrollLeft / Math.max(1, main.clientWidth))));
      const current = items[index];
      const innerScroll = current ? current.scrollTop : 0;
      enabled = false;
      if (footer && footer.parentElement === main) {
        footer.parentElement.removeChild(footer);
        document.body.insertBefore(footer, footerAnchor);
      }
      document.body.classList.remove("horizontal-mode");
      main.scrollLeft = 0;
      setPressed(false);
      window.requestAnimationFrame(() => {
        if (current) window.scrollTo({ top: current.getBoundingClientRect().top + window.scrollY + innerScroll, behavior: reducedMotion ? "auto" : "smooth" });
      });
    };

    toggle.addEventListener("click", () => {
      if (enabled) disable();
      else enable();
    });

    main.addEventListener("wheel", (event) => {
      if (!enabled) return;
      const panel = event.target instanceof Element ? event.target.closest("main > section, main > footer") : null;
      if (event.shiftKey && panel && panel.scrollHeight > panel.clientHeight + 1) {
        const before = panel.scrollTop;
        panel.scrollTop += event.deltaY;
        if (panel.scrollTop !== before) {
          event.preventDefault();
          return;
        }
      }
      const rawDelta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (!rawDelta) return;
      event.preventDefault();
      const multiplier = event.deltaMode === 1 ? 28 : event.deltaMode === 2 ? main.clientWidth : 1;
      main.scrollLeft += rawDelta * multiplier;
    }, { passive: false });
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
    setupHorizontalScroll();
    setupAudioAndEffects();
    setupRevealsAndNav();
    setupParallax();
    setupAboutThoughts();
    discoverWorks().then((files) => {
      state.works = mapFiles(files);
      updateGallery();
      $("announcer").textContent = state.works.length + " artworks found.";
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();