(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const hideLoadingScreen = () => document.querySelector(".loading-screen")?.classList.add("is-hidden");
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hideLoadingScreen, { once: true });
  } else {
    hideLoadingScreen();
  }
  window.addEventListener("load", hideLoadingScreen, { once: true });
  window.setTimeout(hideLoadingScreen, 700);
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress span");
  const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
  let scrollFrame = 0;
  let previousScrollY = window.scrollY;
  let scrollDirection = "down";
  const updateScrollEffects = () => {
    scrollDirection = window.scrollY >= previousScrollY ? "down" : "up";
    previousScrollY = window.scrollY;
    header?.classList.toggle("scrolled", window.scrollY > 24);
    const scrollRange = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, scrollY / scrollRange)})`;
    if (!reduceMotion) {
      parallaxItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        const speed = Number(item.dataset.parallax || 0.04);
        const offset = (rect.top + rect.height / 2 - innerHeight / 2) * speed;
        item.style.setProperty("--parallax-y", `${Math.max(-42, Math.min(42, offset))}px`);
      });
    }
    scrollFrame = 0;
  };
  const requestScrollEffects = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
  };
  updateScrollEffects();
  window.addEventListener("scroll", requestScrollEffects, { passive: true });
  window.addEventListener("resize", requestScrollEffects, { passive: true });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const closeMenu = () => {
    menuButton?.setAttribute("aria-expanded", "false");
    nav?.classList.remove("open");
    document.body.classList.remove("menu-open");
  };
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    nav?.classList.toggle("open", !open);
    document.body.classList.toggle("menu-open", !open);
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  window.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

  const revealItems = [...document.querySelectorAll(".reveal")];
  revealItems.forEach((item, index) => item.style.setProperty("--delay", `${Math.min(index % 4, 3) * 0.08}s`));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("in-view"));
  }

  const dustTargets = [...document.querySelectorAll([
    ".section-heading",
    ".about-grid",
    ".about-stats",
    ".background-intro",
    ".education-grid",
    ".principles-grid",
    ".focus-intro",
    ".engineering-visual",
    ".track-label",
    ".skill-card",
    ".toolkit-cloud",
    ".roadmap-head",
    ".project-explorer",
    ".github-panel",
    ".contact-main",
    ".contact-details"
  ].join(","))];
  dustTargets.forEach(target => target.classList.add("dust-reactive"));

  let activeDust = 0;
  const dustColors = ["#c79262", "#a7663e", "#e3ad7c", "#68f9c9", "#f4d2b4"];
  const spawnDust = (target, returning = false, centered = false) => {
    if (reduceMotion || activeDust > 120) return;
    const rect = target.getBoundingClientRect();
    const left = Math.max(18, rect.left);
    const right = Math.min(window.innerWidth - 18, rect.right);
    if (right <= left) return;
    const escapedTop = rect.bottom < window.innerHeight * 0.22;
    const edgeY = escapedTop ? 54 : window.innerHeight - 54;
    const count = window.innerWidth < 760 ? 13 : Math.min(28, Math.max(17, Math.round((right - left) / 42)));
    for (let index = 0; index < count; index += 1) {
      const fragment = document.createElement("i");
      const atom = index % 5 === 0;
      fragment.className = `dust-fragment${atom ? " atom" : ""}${returning ? " returning" : ""}`;
      const x = left + Math.random() * (right - left);
      const y = centered
        ? Math.max(50, Math.min(window.innerHeight - 50, rect.top + rect.height * (0.18 + Math.random() * 0.64)))
        : edgeY + (Math.random() - 0.5) * 46;
      const verticalDirection = escapedTop ? -1 : 1;
      fragment.style.setProperty("--dust-x", `${x}px`);
      fragment.style.setProperty("--dust-y", `${y}px`);
      fragment.style.setProperty("--dust-dx", `${(Math.random() - 0.5) * (centered ? 150 : 210)}px`);
      fragment.style.setProperty("--dust-dy", `${verticalDirection * (35 + Math.random() * 115)}px`);
      fragment.style.setProperty("--dust-rot", `${(Math.random() - 0.5) * 680}deg`);
      fragment.style.setProperty("--dust-size", `${atom ? 7 + Math.random() * 5 : 2 + Math.random() * 4}px`);
      fragment.style.setProperty("--dust-life", `${650 + Math.random() * 520}ms`);
      fragment.style.setProperty("--dust-color", dustColors[Math.floor(Math.random() * dustColors.length)]);
      document.body.append(fragment);
      activeDust += 1;
      fragment.addEventListener("animationend", () => {
        fragment.remove();
        activeDust = Math.max(0, activeDust - 1);
      }, { once: true });
    }
  };

  if ("IntersectionObserver" in window && !reduceMotion) {
    const seenDustTargets = new WeakSet();
    const leftViewport = new WeakSet();
    const dustObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const target = entry.target;
        if (entry.isIntersecting) {
          if (leftViewport.has(target)) {
            target.classList.remove("dust-faded");
            target.classList.add("dust-reforming");
            target.style.setProperty("--dust-shift", scrollDirection === "down" ? "18px" : "-18px");
            spawnDust(target, true);
            window.setTimeout(() => target.classList.remove("dust-reforming"), 780);
          }
          seenDustTargets.add(target);
          return;
        }
        if (!seenDustTargets.has(target)) return;
        target.style.setProperty("--dust-shift", scrollDirection === "down" ? "-16px" : "16px");
        target.classList.add("dust-faded");
        leftViewport.add(target);
        spawnDust(target);
      });
    }, { threshold: 0.08, rootMargin: "-5% 0px -5%" });
    dustTargets.forEach(target => dustObserver.observe(target));
  }

  const projectTabs = [...document.querySelectorAll(".project-tab")];
  const projectPanels = [...document.querySelectorAll(".project-detail")];
  const activateProject = projectKey => {
    const nextTab = projectTabs.find(tab => tab.dataset.project === projectKey);
    const nextPanel = projectPanels.find(panel => panel.dataset.projectPanel === projectKey);
    if (!nextTab || !nextPanel || nextTab.classList.contains("active")) return;
    projectTabs.forEach(tab => {
      const active = tab === nextTab;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    projectPanels.forEach(panel => {
      panel.classList.remove("active");
      panel.hidden = panel !== nextPanel;
    });
    nextPanel.classList.add("active");
    spawnDust(nextPanel, true, true);
  };
  projectTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateProject(tab.dataset.project));
    if (finePointer && !reduceMotion) tab.addEventListener("pointerenter", () => activateProject(tab.dataset.project));
    tab.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (["ArrowDown", "ArrowRight"].includes(event.key)) nextIndex = (index + 1) % projectTabs.length;
      if (["ArrowUp", "ArrowLeft"].includes(event.key)) nextIndex = (index - 1 + projectTabs.length) % projectTabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = projectTabs.length - 1;
      activateProject(projectTabs[nextIndex].dataset.project);
      projectTabs[nextIndex].focus();
    });
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-35% 0px -55%", threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  const timeElement = document.getElementById("india-time");
  const updateTime = () => {
    if (!timeElement) return;
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());
    timeElement.textContent = `${time} IST`;
  };
  updateTime();
  window.setInterval(updateTime, 1000);
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const consoleLines = [...document.querySelectorAll(".console-line")];
  const consoleStatus = document.getElementById("console-status");
  const statusMessages = ["FOUNDATIONS ACTIVE", "BUILD PIPELINE READY", "TEST LOOP RUNNING", "HARDWARE NEXT"];
  let activeConsoleLine = 0;
  if (consoleLines.length && !reduceMotion) {
    window.setInterval(() => {
      consoleLines[activeConsoleLine].classList.remove("active");
      activeConsoleLine = (activeConsoleLine + 1) % consoleLines.length;
      consoleLines[activeConsoleLine].classList.add("active");
      if (consoleStatus) consoleStatus.textContent = statusMessages[activeConsoleLine];
    }, 1800);
  }

  const counters = [...document.querySelectorAll("[data-count]")];
  const renderCounter = (element, value) => {
    const padding = Number(element.dataset.pad || 0);
    const suffix = element.dataset.suffix || "";
    element.textContent = String(Math.round(value)).padStart(padding, "0") + suffix;
  };
  const animateCounter = element => {
    const target = Number(element.dataset.count || 0);
    if (reduceMotion) {
      renderCounter(element, target);
      return;
    }
    const startedAt = performance.now();
    const duration = 1050;
    const tick = now => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      renderCounter(element, target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.65 });
    counters.forEach(counter => {
      renderCounter(counter, 0);
      counterObserver.observe(counter);
    });
  } else {
    counters.forEach(counter => renderCounter(counter, Number(counter.dataset.count || 0)));
  }

  const toast = document.querySelector(".toast");
  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1900);
  };
  document.getElementById("copy-email")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("saideepakchoudhary@gmail.com");
      showToast("Email copied to clipboard");
    } catch {
      showToast("Email: saideepakchoudhary@gmail.com");
    }
  });

  if (finePointer && !reduceMotion) {
    const glow = document.querySelector(".pointer-glow");
    const cursorRing = document.querySelector(".cursor-ring");
    let pointerX = innerWidth / 2;
    let pointerY = innerHeight / 2;
    let glowX = pointerX;
    let glowY = pointerY;
    let ringX = pointerX;
    let ringY = pointerY;
    let lastSparkAt = 0;
    window.addEventListener("pointermove", event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursorRing?.classList.add("visible");
      const now = performance.now();
      if (now - lastSparkAt > 45 && event.target.closest(".hero, .engineering-visual, .contact")) {
        lastSparkAt = now;
        const spark = document.createElement("i");
        spark.className = "cursor-spark";
        spark.style.left = `${event.clientX}px`;
        spark.style.top = `${event.clientY}px`;
        spark.style.setProperty("--spark-x", `${(Math.random() - 0.5) * 24}px`);
        spark.style.setProperty("--spark-y", `${12 + Math.random() * 22}px`);
        document.body.append(spark);
        spark.addEventListener("animationend", () => spark.remove(), { once: true });
      }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => cursorRing?.classList.remove("visible"));
    document.querySelectorAll("a, button, .tilt-card, .project-detail").forEach(element => {
      element.addEventListener("pointerenter", () => cursorRing?.classList.add("interactive"));
      element.addEventListener("pointerleave", () => cursorRing?.classList.remove("interactive"));
    });
    const animateGlow = () => {
      glowX += (pointerX - glowX) * 0.11;
      glowY += (pointerY - glowY) * 0.11;
      ringX += (pointerX - ringX) * 0.2;
      ringY += (pointerY - ringY) * 0.2;
      if (glow) glow.style.transform = `translate(${glowX - 260}px, ${glowY - 260}px)`;
      if (cursorRing) {
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
      }
      requestAnimationFrame(animateGlow);
    };
    animateGlow();

    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 4;
        const rotateX = ((y / rect.height) - 0.5) * -4;
        card.style.setProperty("--card-x", `${x}px`);
        card.style.setProperty("--card-y", `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });

    document.querySelectorAll(".magnetic").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        element.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
      });
      element.addEventListener("pointerleave", () => { element.style.transform = ""; });
    });
  }

  const canvas = document.getElementById("circuit-canvas");
  const context = canvas?.getContext("2d");
  if (canvas && context && !reduceMotion) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    const pointer = { x: -9999, y: -9999 };

    class Node {
      constructor() { this.reset(true); }
      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 30;
        this.vx = (Math.random() - 0.5) * 0.12;
        this.vy = -(0.08 + Math.random() * 0.16);
        this.size = Math.random() * 1.2 + 0.45;
        this.alpha = Math.random() * 0.35 + 0.1;
        this.pulse = Math.random() * Math.PI * 2;
        this.warm = Math.random() < 0.72;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.pulse += 0.018;
        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 150 && distance > 0) {
          const force = (150 - distance) / 150;
          this.x += (dx / distance) * force * 0.45;
          this.y += (dy / distance) * force * 0.45;
        }
        if (this.y < -30 || this.x < -30 || this.x > width + 30) this.reset();
      }
      draw() {
        const pulseAlpha = this.alpha * (0.65 + Math.sin(this.pulse) * 0.35);
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fillStyle = this.warm
          ? `rgba(199, 146, 98, ${pulseAlpha})`
          : `rgba(104, 249, 201, ${pulseAlpha * 0.8})`;
        context.fill();
      }
    }

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.max(34, Math.floor((width * height) / 19000)));
      nodes = Array.from({ length: count }, () => new Node());
    };

    const drawConnections = () => {
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 105) continue;
          const alpha = (1 - distance / 105) * 0.075;
          context.beginPath();
          context.moveTo(a.x, a.y);
          if (Math.abs(dx) > Math.abs(dy)) {
            context.lineTo(b.x, a.y);
            context.lineTo(b.x, b.y);
          } else {
            context.lineTo(a.x, b.y);
            context.lineTo(b.x, b.y);
          }
          context.strokeStyle = `rgba(167, 102, 62, ${alpha * 1.15})`;
          context.lineWidth = 0.65;
          context.stroke();
        }
      }
    };

    const animateCanvas = () => {
      context.clearRect(0, 0, width, height);
      nodes.forEach(node => { node.update(); node.draw(); });
      drawConnections();
      requestAnimationFrame(animateCanvas);
    };
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", event => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
    window.addEventListener("pointerleave", () => { pointer.x = -9999; pointer.y = -9999; });
    resizeCanvas();
    animateCanvas();
  }
})();
