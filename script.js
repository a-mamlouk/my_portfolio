// ========================================
// Footer year
// ========================================
document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========================================
// Mobile navigation
// ========================================
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-header nav");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Close the menu when clicking/tapping outside of it
document.addEventListener("click", (e) => {
  if (!nav.classList.contains("open")) return;
  if (nav.contains(e.target) || toggle.contains(e.target)) return;
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
});

// ========================================
// Typing effect
// ========================================
const typed = document.querySelector(".typed");
const typedWords = typed
  ? { fr: typed.dataset.words.split("|"), en: typed.dataset.wordsEn.split("|") }
  : null;
let words = typedWords ? typedWords.fr : [];
let wordIndex = 0;
let charIndex = 0;
let deleting = false;
let typingTimer = null;

function tick() {
  const word = words[wordIndex];
  charIndex += deleting ? -1 : 1;
  typed.textContent = word.slice(0, charIndex);

  let delay = deleting ? 35 : 75;
  if (!deleting && charIndex === word.length) {
    deleting = true;
    delay = 1800;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    delay = 400;
  }
  typingTimer = setTimeout(tick, delay);
}

function startTyping(lang) {
  if (!typed) return;
  words = typedWords[lang];
  clearTimeout(typingTimer);
  if (reduceMotion) {
    typed.textContent = words[0];
    return;
  }
  wordIndex = 0;
  charIndex = 0;
  deleting = false;
  tick();
}

// ========================================
// Language switch (FR / EN)
// ========================================
const i18nElements = document.querySelectorAll("[data-i18n]");
const metaDescription = document.querySelector('meta[name="description"]');
const FR = {
  "meta.title": document.title,
  "meta.description": metaDescription.content,
};
i18nElements.forEach((el) => {
  FR[el.dataset.i18n] = el.innerHTML;
});
const dictionaries = { fr: FR, en: window.I18N_EN || {} };

function setLanguage(lang) {
  if (!dictionaries[lang]) lang = "fr";
  const dict = dictionaries[lang];

  i18nElements.forEach((el) => {
    const text = dict[el.dataset.i18n] ?? FR[el.dataset.i18n];
    el.innerHTML = text;
  });
  document.title = dict["meta.title"];
  metaDescription.content = dict["meta.description"];
  document.documentElement.lang = lang;

  document.querySelectorAll(".lang-switch button").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  });

  try {
    localStorage.setItem("lang", lang);
  } catch (e) {
    /* storage unavailable (private mode / file://): ignore */
  }
  startTyping(lang);
}

document.querySelectorAll(".lang-switch button").forEach((btn) =>
  btn.addEventListener("click", () => setLanguage(btn.dataset.lang))
);

let initialLang = "fr";
try {
  initialLang = localStorage.getItem("lang") || "fr";
} catch (e) {
  /* ignore */
}
setLanguage(initialLang);

// ========================================
// Reveal on scroll + active nav link
// ========================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const navLinks = [...nav.querySelectorAll("a")];
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => navObserver.observe(s));

// ========================================
// Particle network background
// ========================================
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let width = 0;
let height = 0;
const mouse = { x: -9999, y: -9999 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(90, Math.floor((width * height) / 16000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.6 + 0.4,
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
    ctx.fill();
  }

  const maxDist = 130;
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < maxDist) {
        ctx.strokeStyle = `rgba(123, 92, 255, ${0.25 * (1 - d / maxDist)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
    if (dm < 160) {
      ctx.strokeStyle = `rgba(255, 43, 214, ${0.45 * (1 - dm / 160)})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(mouse.x, mouse.y);
      ctx.stroke();
    }
  }

  if (!reduceMotion) requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
window.addEventListener("mouseleave", () => {
  mouse.x = mouse.y = -9999;
});

resize();
draw();
