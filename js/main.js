(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  /* ---------------- Année dynamique ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Mode lumière « éclair » ---------------- */
  const themeToggle = document.getElementById("themeToggle");
  const THEME_KEY = "caj-theme";

  const applyTheme = (theme) => {
    const light = theme === "light";
    body.classList.toggle("theme-light", light);
    if (themeToggle) {
      themeToggle.textContent = light ? "☾" : "☀";
      themeToggle.setAttribute("aria-pressed", String(light));
      themeToggle.setAttribute("aria-label", light ? "Revenir au thème sombre" : "Activer le mode lumière éclair");
    }
  };

  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  const systemLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(savedTheme || (systemLight ? "light" : "dark"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = body.classList.contains("theme-light") ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------------- Header au scroll + progression + lien actif ---------------- */
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".site-header__link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : "0%";
    }

    let currentId = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        currentId = section.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", currentId === link.getAttribute("href").slice(1));
    });
  };
  let scrollRaf = null;
  const scheduleScroll = () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      onScroll();
    });
  };
  onScroll();
  window.addEventListener("scroll", scheduleScroll, { passive: true });
  window.addEventListener("resize", scheduleScroll, { passive: true });

  /* ---------------- Menu mobile ---------------- */
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");

  const setMenu = (open) => {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation");
    mobileNav.hidden = !open;
  };

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => setMenu(mobileNav.hidden));
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
  }

  /* ---------------- Hint hero adapté au tactile ---------------- */
  const heroHint = document.getElementById("heroHint");
  if (heroHint && window.matchMedia("(hover: none)").matches) {
    heroHint.textContent = "Touchez une accolade pour ouvrir l'univers.";
  }

  /* ---------------- Particules + lignes de code ---------------- */
  const canvas = document.getElementById("particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots = [];
    let codeLines = [];
    let accent = "none";
    let raf = null;

    const CODE_SNIPPETS = [
      "{ }", "</>", "const", "let", "=>", "fn()", "if ()", "async",
      "0110", "data", "render()", "import", "class", "#00A2FF", "#B300FF",
      "for(;;)", "return", "new Scene()", "await", "++i"
    ];

    const accentColor = () => {
      if (accent === "blue") return [0, 162, 255];
      if (accent === "violet") return [179, 0, 255];
      return null;
    };

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };

    const build = () => {
      const dotCount = Math.min(90, Math.floor((w * h) / 16000));
      dots = Array.from({ length: dotCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        hue: Math.random() < 0.45 ? "blue" : Math.random() < 0.8 ? "violet" : "white",
        alpha: Math.random() * 0.5 + 0.2
      }));
      const lineCount = Math.min(18, Math.floor(w / 90));
      codeLines = Array.from({ length: lineCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        text: CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)],
        vy: -(Math.random() * 0.3 + 0.08),
        size: Math.random() * 5 + 9,
        hue: Math.random() < 0.5 ? "blue" : "violet",
        alpha: Math.random() * 0.22 + 0.06
      }));
    };

    const rgba = (hue, a) => {
      const c = accentColor();
      if (c && hue !== "white") return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      if (hue === "blue") return `rgba(0,162,255,${a})`;
      if (hue === "violet") return `rgba(179,0,255,${a})`;
      return `rgba(255,255,255,${a})`;
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        if (d.y > h + 10) d.y = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = rgba(d.hue, d.alpha);
        ctx.fill();
      }

      const linkDist = 120;
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const a = dots[i], b = dots[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = rgba(a.hue, 0.08 * (1 - dist / linkDist));
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      ctx.font = `500 12px "JetBrains Mono", monospace`;
      for (const l of codeLines) {
        l.y += l.vy;
        if (l.y < -30) {
          l.y = h + 30;
          l.x = Math.random() * w;
          l.text = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
        }
        ctx.font = `500 ${l.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = rgba(l.hue, l.alpha);
        ctx.fillText(l.text, l.x, l.y);
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    };

    window.__setHeroAccent = (value) => {
      accent = value;
      start();
    };

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    }, { passive: true });
    resize();
    start();

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 });
      heroObserver.observe(canvas);
    }

    document.addEventListener("visibilitychange", () => {
      document.hidden ? stop() : start();
    });
  }

  /* ---------------- Système d'accent des accolades ---------------- */
  const setAccent = (value) => {
    body.dataset.accent = value;
    if (typeof window.__setHeroAccent === "function") window.__setHeroAccent(value);
  };

  const bindBrace = (brace, accentValue, panelId) => {
    if (!brace) return;
    const panel = document.getElementById(panelId);
    const label = brace.querySelector(".brace__label");

    const activate = () => {
      setAccent(accentValue);
      brace.classList.add("is-active");
      if (label) label.classList.add("is-visible");
      if (panel) {
        panel.classList.add("is-open");
        brace.setAttribute("aria-expanded", "true");
      }
    };

    const deactivate = () => {
      setAccent("none");
      brace.classList.remove("is-active");
      if (label) label.classList.remove("is-visible");
      if (panel) {
        panel.classList.remove("is-open");
        brace.setAttribute("aria-expanded", "false");
      }
    };

    brace.addEventListener("mouseenter", activate);
    brace.addEventListener("mouseleave", deactivate);
    brace.addEventListener("focus", activate);
    brace.addEventListener("blur", deactivate);

    brace.addEventListener("click", (e) => {
      const targetId = "#expertises";
      const isOpen = panel && panel.classList.contains("is-open");
      const isTouch = window.matchMedia("(hover: none)").matches;

      if (isTouch && panel && !isOpen) {
        e.preventDefault();
        activate();
        const siblings = document.querySelectorAll(".sig-panel.is-open, .brace.is-active, .sig-brace.is-active");
        siblings.forEach((el) => {
          if (el !== brace && el !== panel) {
            el.classList.remove("is-open", "is-active");
            if (el.classList.contains("brace") || el.classList.contains("sig-brace")) {
              el.setAttribute("aria-expanded", "false");
              const lbl = el.querySelector(".brace__label");
              if (lbl) lbl.classList.remove("is-visible");
            }
          }
        });
        return;
      }
      deactivate();
      document.querySelector(targetId).scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    });
  };

  bindBrace(document.getElementById("braceLeft"), "blue", null);
  bindBrace(document.getElementById("braceRight"), "violet", null);
  bindBrace(document.getElementById("sigLeft"), "blue", "panelWebIa");
  bindBrace(document.getElementById("sigRight"), "violet", "panel3dData");

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (navToggle && mobileNav && !mobileNav.hidden) {
        setMenu(false);
        navToggle.focus();
        return;
      }
      const lastBrace = document.querySelector(".brace.is-active, .sig-brace.is-active");
      document.querySelectorAll(".sig-panel.is-open").forEach((p) => p.classList.remove("is-open"));
      document.querySelectorAll(".brace.is-active, .sig-brace.is-active").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-expanded", "false");
        const lbl = b.querySelector(".brace__label");
        if (lbl) lbl.classList.remove("is-visible");
      });
      setAccent("none");
      if (lastBrace) lastBrace.focus();
    }
  });

  /* ---------------- Révélation au scroll ---------------- */
  const revealables = document.querySelectorAll(".reveal, .section-head, .sig-brace");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (entry.target.classList.contains("sig-brace")) {
            entry.target.classList.add("is-drawn");
          }
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-visible", "is-drawn"));
  }

  /* ---------------- Terminal interactif (mode réel) ---------------- */
  const outputEl = document.getElementById("terminalOutput");
  const inputEl = document.getElementById("terminalInput");
  const formEl = document.getElementById("terminalForm");
  const demoLineEl = document.getElementById("demoLine");
  const terminalBox = document.querySelector(".terminal");

  if (outputEl && inputEl && formEl) {
    const history = [];
    let historyIndex = 0;
    let welcomed = false;

    const print = (text, variant) => {
      const p = document.createElement("p");
      p.className = "terminal__out" + (variant ? ` terminal__out--${variant}` : "");
      p.textContent = text;
      outputEl.appendChild(p);
      while (outputEl.children.length > 40) outputEl.removeChild(outputEl.firstChild);
      outputEl.scrollTop = outputEl.scrollHeight;
    };

    const COMMANDS = {
      help: () => {
        print("Commandes disponibles :");
        print("web      → expertise WEB", "cmd");
        print("ia       → expertise IA", "cmd");
        print("3d       → expertise 3D", "cmd");
        print("contact  → coordonnées", "cmd");
        print("theme    → bascule clair / sombre", "cmd");
        print("whoami   → qui êtes-vous ?", "cmd");
        print("clear    → efface la console", "cmd");
      },
      web: () => {
        print("WEB — Sites et applications modernes, rapides et accessibles.");
        print("Interfaces sur mesure, animations maîtrisées, UX soignée.", "ok");
      },
      ia: () => {
        print("IA — Assistants, agents, automatisation, modèles génératifs.", "ok");
      },
      "3d": () => {
        print("3D — WebGL, scènes interactives, univers immersifs temps réel.", "ok");
      },
      contact: () => {
        print("Email : jgproductions_inc@hotmail.com", "ok");
        print("(le bouton « Copier » se trouve sous le terminal)");
      },
      whoami: () => print("visiteur curieux — bienvenue dans l'univers de Jason { }", "ok"),
      jason: () => print("Jason dit : l'accolade est toujours ouverte { }", "ok"),
      clear: () => { outputEl.innerHTML = ""; },
      theme: () => {
        const next = body.classList.contains("theme-light") ? "dark" : "light";
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
        print(next === "light" ? "Thème appliqué : lumière éclair ☀" : "Thème appliqué : noir profond ☾", "ok");
      }
    };

    const run = (raw) => {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      print("PS C:\\Users\\Jason\\projets> " + raw, "echo");
      if (COMMANDS[cmd]) {
        COMMANDS[cmd]();
      } else {
        print(`Commande inconnue : "${cmd}" — tapez "help".`, "err");
      }
    };

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = inputEl.value;
      if (value.trim()) {
        history.push(value);
        historyIndex = history.length;
      }
      run(value);
      inputEl.value = "";
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (history.length && historyIndex > 0) {
          historyIndex--;
          inputEl.value = history[historyIndex];
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (historyIndex < history.length - 1) {
          historyIndex++;
          inputEl.value = history[historyIndex];
        } else {
          historyIndex = history.length;
          inputEl.value = "";
        }
      }
    });

    const startSession = () => {
      demoActive = false;
      if (demoLineEl) demoLineEl.style.display = "none";
      if (!welcomed) {
        welcomed = true;
        print("Bienvenue dans le terminal CODE AVEC JASON.", "ok");
        print('Tapez "help" pour la liste des commandes.');
      }
    };

    inputEl.addEventListener("focus", startSession);
    if (terminalBox) terminalBox.addEventListener("click", () => inputEl.focus());
  }

  /* ---------------- Spotlight suiveur des cartes expertises ---------------- */
  if (!window.matchMedia("(hover: none)").matches) {
    document.querySelectorAll(".xp-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---------------- Terminal : frappe animée ---------------- */
  let demoActive = true;
  const typedEl = document.getElementById("typedLine");
  if (typedEl) {
    const LINES = [
      '$projet = [Collaboration]::new("vous", "jason")',
      '$projet | Open-Accolades -Domaines WEB, IA, 3D, DATA',
      'Send-Idee -Vers "jgproductions_inc@hotmail.com" -Statut Ouvert'
    ];
    let lineIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const colorize = (line) => {
      const re = /("[^"]*")|(\[[^\]]+\])|(\$[A-Za-z\u00C0-\u00FF]+)|([A-Za-z\u00C0-\u00FF]+-[A-Za-z\u00C0-\u00FF]+)|(-[A-Za-z\u00C0-\u00FF]+)|(.)/g;
      let out = "";
      let m;
      while ((m = re.exec(line)) !== null) {
        if (m[1]) out += `<span class="terminal__tok-str">${escapeHtml(m[1])}</span>`;
        else if (m[2]) out += `<span class="terminal__tok-type">${escapeHtml(m[2])}</span>`;
        else if (m[3]) out += `<span class="terminal__tok-var">${escapeHtml(m[3])}</span>`;
        else if (m[4]) out += `<span class="terminal__tok-cmd">${escapeHtml(m[4])}</span>`;
        else if (m[5]) out += `<span class="terminal__tok-param">${escapeHtml(m[5])}</span>`;
        else out += escapeHtml(m[6]);
      }
      return out;
    };

    const renderLine = () => {
      if (charIndex >= LINES[lineIndex].length) {
        typedEl.innerHTML = colorize(LINES[lineIndex]);
      } else {
        typedEl.textContent = LINES[lineIndex].slice(0, charIndex);
      }
    };

    const typeLoop = () => {
      if (!demoActive) return;
      const current = LINES[lineIndex];
      if (!deleting) {
        charIndex++;
        renderLine();
        if (charIndex >= current.length) {
          deleting = true;
          setTimeout(typeLoop, 2600);
          return;
        }
        setTimeout(typeLoop, 38 + Math.random() * 40);
      } else {
        charIndex -= 3;
        if (charIndex <= 0) {
          charIndex = 0;
          deleting = false;
          lineIndex = (lineIndex + 1) % LINES.length;
        }
        renderLine();
        setTimeout(typeLoop, charIndex === 0 ? 350 : 16);
      }
    };

    if (prefersReduced) {
      typedEl.textContent = LINES[0];
    } else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect();
          setTimeout(typeLoop, 500);
        }
      }, { threshold: 0.4 });
      io.observe(typedEl);
    } else {
      typedEl.textContent = LINES[0];
    }
  }

  /* ---------------- Copie de l'email ---------------- */
  const copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = "jgproductions_inc@hotmail.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const tmp = document.createElement("textarea");
          tmp.value = email;
          tmp.style.position = "fixed";
          tmp.style.opacity = "0";
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand("copy");
          tmp.remove();
        }
        copyBtn.textContent = "Copié ✓";
        copyBtn.classList.add("is-copied");
      } catch (err) {
        copyBtn.textContent = "Erreur";
      }
      setTimeout(() => {
        copyBtn.textContent = "Copier";
        copyBtn.classList.remove("is-copied");
      }, 2200);
    });
  }

  /* ---------------- Curseur personnalisé + effet magnétique ---------------- */
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (!prefersReduced && finePointer) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");

    if (dot && ring) {
      let mouseX = -100;
      let mouseY = -100;
      let ringX = -100;
      let ringY = -100;
      let cursorStarted = false;

      const placeRing = () => {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      };

      document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        if (!cursorStarted) {
          cursorStarted = true;
          ringX = mouseX;
          ringY = mouseY;
          placeRing();
          document.documentElement.classList.add("custom-cursor-ready");
        }
        startCursorLoop();
      }, { passive: true });

      let cursorRaf = null;
      let idleFrames = 0;

      const animateCursor = () => {
        ringX += (mouseX - ringX) * 0.12;
        ringY += (mouseY - ringY) * 0.12;
        if (Math.abs(mouseX - ringX) > 0.05 || Math.abs(mouseY - ringY) > 0.05) {
          placeRing();
          idleFrames = 0;
        } else {
          idleFrames++;
        }
        cursorRaf = idleFrames < 60 ? requestAnimationFrame(animateCursor) : null;
      };

      const startCursorLoop = () => {
        if (!cursorRaf) {
          idleFrames = 0;
          cursorRaf = requestAnimationFrame(animateCursor);
        }
      };

      document.documentElement.addEventListener("mouseleave", () => {
        document.documentElement.classList.remove("custom-cursor-ready");
      });
      document.documentElement.addEventListener("mouseenter", () => {
        if (cursorStarted) document.documentElement.classList.add("custom-cursor-ready");
      });

      const hoverElements = document.querySelectorAll(
        "a, button, .btn, .card, .project-card, .xp-card, .sig-card"
      );
      hoverElements.forEach((el) => {
        el.addEventListener("mouseenter", () => ring.classList.add("hover"));
        el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
      });

      document.querySelectorAll(".brace, .sig-brace").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          ring.classList.remove("hover");
          ring.classList.add("brace-hover");
        });
        el.addEventListener("mouseleave", () => ring.classList.remove("brace-hover"));
      });

      document.addEventListener("mousedown", () => ring.classList.add("active"));
      document.addEventListener("mouseup", () => ring.classList.remove("active"));

      document.querySelectorAll(".magnetic-btn").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "translate(0, 0)";
        });
      });
    }
  }

  /* ---------------- Parallaxe légère du hero ---------------- */
  const composition = document.getElementById("heroComposition");
  if (composition && !prefersReduced && !window.matchMedia("(hover: none)").matches) {
    const logo = document.getElementById("heroLogo");
    window.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      composition.style.transform = `translate(${nx * 8}px, ${ny * 6}px)`;
      if (logo) logo.style.rotate = `${nx * 1.2}deg`;
    }, { passive: true });
  }
})();
