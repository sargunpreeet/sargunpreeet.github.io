const home = byId("home"),
  header = byId("header"),
  menu = byId("menu");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sections = Array.from(document.querySelectorAll("main > section"));
const links = Array.from(document.querySelectorAll("nav a,.tools a"));
const sky = home.querySelector(".sky");
const art = Array.from(sky.children);
let scene = 0;
function setScene(next) {
  scene = (next + art.length) % art.length;
  home.dataset.scene = scene;
  header.classList.toggle("shade", scene === 1);
  art.forEach((el, i) => el.classList.toggle("active", i === scene));
  byId("scene-no").textContent = "0" + (scene + 1);
  byId("scene-title").textContent = ["Saturn", "Earthrise", "Eclipse"][scene];
}
byId("prev").onclick = () => setScene(scene - 1);
byId("next").onclick = () => setScene(scene + 1);
let start = null;
home.addEventListener(
  "touchstart",
  (event) => {
    start = event.touches.length === 1 && !event.target.closest("a,button") ? event.touches[0] : null;
  },
  { passive: true },
);
home.addEventListener(
  "touchend",
  (event) => {
    if (!start) return;
    const stop = event.changedTouches[0],
      dx = stop.clientX - start.clientX;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(stop.clientY - start.clientY))
      setScene(scene - Math.sign(dx));
    start = null;
  },
  { passive: true },
);
function toggleNav(show) {
  header.classList.toggle("open", show);
  menu.setAttribute("aria-expanded", show);
}
menu.onclick = () => toggleNav(!header.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener("keydown", (e) => {
  if (modal.open) return;
  if (e.key === "Escape" && header.classList.contains("open")) {
    toggleNav(false);
    menu.focus();
  }
  if (
    scrollY < home.offsetHeight * 0.55 &&
    !e.altKey &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.target.closest("input,select,textarea")
  ) {
    if (e.key === "ArrowLeft") setScene(scene - 1);
    if (e.key === "ArrowRight") setScene(scene + 1);
  }
});
header.addEventListener("focusout", (e) => {
  if (!header.contains(e.relatedTarget)) toggleNav(false);
});
const progress = header.querySelector(".progress");
let updating = false;
function onScroll() {
  updating = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
  const active =
    ratio > 0.995
      ? "contact"
      : sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.38).pop()?.id;
  links.forEach((a) => {
    if (a.hash === "#" + active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  header.classList.toggle("scrolled", scrollY > 30);
  progress.style.transform = "scaleX(" + ratio + ")";
  sky.style.transform =
    reduceMotion.matches || innerWidth < 761
      ? "none"
      : "translate3d(0," + Math.min(scrollY * 0.19, home.offsetHeight * 0.2) + "px,0)";
}
function scheduleScroll() {
  if (!updating) {
    updating = true;
    requestAnimationFrame(onScroll);
  }
}
window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
onScroll();
byId("year").textContent = new Date().getFullYear();

const sound = byId("sound"),
  audio = byId("ambience");
audio.volume = 0.75;
function soundState(playing) {
  sound.setAttribute("aria-pressed", playing);
  sound.querySelector(".sound-label").textContent = playing ? "Sound on" : "Sound off";
  sound.title = playing ? "Mute ambient sound" : "Play ambient sound";
}
sound.onclick = async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  try {
    await audio.play();
  } catch {
    sound.querySelector(".sound-label").textContent = "Retry sound";
    sound.title = "Could not load sound. Click to retry.";
  }
};
audio.onplaying = () => soundState(true);
audio.onpause = () => soundState(false);

const guess = byId("guess"),
  chart = byId("constellation"),
  answer = byId("answer");
chart.innerHTML = "<i></i>".repeat(100);
const dots = Array.from(chart.children);
function drawEstimate(value) {
  byId("pct").textContent = value + "%";
  dots.forEach((dot, i) => dot.classList.toggle("lit", i < value));
}
drawEstimate(+guess.value);
guess.oninput = () => drawEstimate(+guess.value);
answer.onclick = () => {
  const show = !guess.disabled;
  guess.disabled = show;
  guess.style.visibility = show ? "hidden" : "visible";
  byId("guess-label").textContent = show ? "Reported feeling refreshed" : "Your estimate";
  drawEstimate(show ? 17 : +guess.value);
  answer.innerHTML = (show ? "Try again" : "Reveal result") + icon("arrow");
  byId("response").textContent = show
    ? "You guessed " + guess.value + "%. In my survey, 17% said they felt refreshed."
    : "Drag to guess the percentage.";
};

const skills = [
  [
    "Python",
    49,
    8,
    "I’m building my Python skills for data analysis. I earned Python Essentials 1 from Cisco Networking Academy in April 2025.",
  ],
  [
    "SQL",
    80,
    22,
    "I used joins and grouped sums to calculate a total for each order across five related MySQL tables.",
    2,
  ],
  [
    "React",
    90,
    52,
    "I built interactive dashboards in React so users can explore findings and switch between devices in SitePulse AI.",
    1,
  ],
  [
    "C++",
    78,
    82,
    "I used classes to keep billing, quantity discounts and stock checks tied to the same food items.",
    3,
  ],
  [
    "R",
    42,
    92,
    "I used R to clean the responses from my survey of 82 students, then used ggplot2 to visualise their sleep habits.",
  ],
  [
    "TypeScript",
    13,
    70,
    "QueryCanvas validates a proposed calculation and computes the answer in TypeScript, using the original spreadsheet rows.",
    0,
  ],
  [
    "Gemini",
    12,
    32,
    "In the full version of QueryCanvas, Gemini translates plain English into a calculation plan that my code checks before running.",
    0,
  ],
  [
    "UX design",
    52,
    70,
    "I lead design at Cravewalk. We’re exploring how students can compare dishes by price and find stops along their walk to class.",
  ],
];
const orbits = byId("orbits");
const skillButtons = skills.map(([name, x, y], i) => {
  const el = document.createElement("button");
  el.textContent = name;
  el.style.left = x + "%";
  el.style.top = y + "%";
  el.onclick = () => selectSkill(i);
  orbits.appendChild(el);
  return el;
});
function selectSkill(i) {
  skillButtons.forEach((el, j) => el.setAttribute("aria-pressed", i === j));
  const [name, , , description, id] = skills[i];
  const other =
    i === 7
      ? ["Cravewalk", "https://www.linkedin.com/company/cravewalk/"]
      : ["My LinkedIn profile", "https://www.linkedin.com/in/sargunpreetsingh/"];
  const action =
    id !== undefined
      ? '<button class="link" data-open="' +
        id +
        '">Explore ' +
        projects[id].title +
        icon("arrow") +
        "</button>"
      : '<a class="link" target="_blank" rel="noopener" href="' +
        other[1] +
        '">' +
        other[0] +
        icon("up-right") +
        "</a>";
  byId("skill-info").innerHTML = "<h3>" + name + "</h3><p>" + description + "</p>" + action;
}
selectSkill(5);

const reveal = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("arrived");
      reveal.unobserve(entry.target);
    });
  },
  { threshold: 0.07 },
);
document
  .querySelectorAll(".project,.bio,.study,.skills-layout,#contact .wrap:not(footer)")
  .forEach((el) => reveal.observe(el));
document.querySelectorAll(".preview").forEach((el) => {
  el.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches || event.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", event.clientX - r.left + "px");
    el.style.setProperty("--y", event.clientY - r.top + "px");
  });
});
document.querySelectorAll(".band").forEach((section) => {
  const dust = document.createElement("div");
  dust.className = "dust";
  dust.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 65; i++) {
    const star = document.createElement("i");
    star.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;top:" +
      Math.random() * 100 +
      "%;animation-delay:-" +
      Math.random() * 8 +
      "s;transform:scale(" +
      (0.3 + Math.random() * 0.64) +
      ")";
    dust.appendChild(star);
  }
  section.prepend(dust);
});

// A lightweight, independent star field. It stops rendering off screen.
(() => {
  const canvas = byId("stars"),
    ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w = 0,
    h = 0,
    stars = [],
    trails = [],
    visible = false,
    frame = 0,
    last = 0,
    meteor = 0;
  let cursor = null,
    offset = { x: 0, y: 0 };
  function size() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const density = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * density;
    canvas.height = h * density;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    stars = Array.from({ length: Math.min(350, Math.ceil((w * h) / 4800)) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.8,
      r: 0.25 + Math.random() ** 3 * 1.12,
      t: Math.random() * Math.PI * 2,
    }));
    draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const nearby = [];
    offset.x += ((cursor ? cursor.x / w - 0.5 : 0) - offset.x) * 0.05;
    offset.y += ((cursor ? cursor.y / h - 0.5 : 0) - offset.y) * 0.05;
    ctx.fillStyle = "#fff8e9";
    for (const s of stars) {
      const x = s.x + offset.x * s.r * 19,
        y = s.y + offset.y * s.r * 15;
      const near = cursor ? Math.hypot(cursor.x - x, cursor.y - y) : Infinity;
      const alpha = Math.max(0, 1 - near / 125);
      if (alpha > 0) nearby.push({ x, y, alpha });
      ctx.globalAlpha = Math.min(1, 0.51 + 0.33 * Math.sin(t * 0.0014 + s.t) + alpha);
      ctx.beginPath();
      ctx.arc(x, y, s.r + alpha, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = "#ffdfb5";
    ctx.lineWidth = 0.7;
    nearby.forEach((s, i) => {
      for (const n of nearby.slice(i + 1)) {
        if (Math.hypot(n.x - s.x, n.y - s.y) > 95) continue;
        ctx.globalAlpha = 0.58 * Math.min(s.alpha, n.alpha);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }
    });
    if (t > meteor && !reduceMotion.matches) {
      meteor = t + 5200 + Math.random() * 4300;
      trails.push({
        x: w * (0.33 + Math.random() * 0.65),
        y: 15 + h * Math.random() * 0.22,
        dx: -0.54,
        dy: 0.24,
        life: 900,
        length: 160,
        time: t,
      });
    }
    trails = trails.filter((tr) => t - tr.time < tr.life);
    for (const tr of trails) {
      const age = t - tr.time;
      const x = tr.x + tr.dx * age,
        y = tr.y + tr.dy * age;
      const endX = x - tr.dx * tr.length,
        endY = y - tr.dy * tr.length;
      const g = ctx.createLinearGradient(x, y, endX, endY);
      g.addColorStop(0, "#fff5da");
      g.addColorStop(1, "#ffd8a200");
      ctx.globalAlpha = Math.max(0, Math.sin((Math.PI * age) / tr.life));
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) {
    if (t - last > 1000 / 35) {
      draw(t);
      last = t;
    }
    frame = requestAnimationFrame(loop);
  }
  function motion() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduceMotion.matches) frame = requestAnimationFrame(loop);
    else if (reduceMotion.matches) {
      trails = [];
      cursor = null;
      draw(0);
    }
  }
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    motion();
  }).observe(home);
  document.addEventListener("visibilitychange", motion);
  reduceMotion.addEventListener("change", motion);
  home.addEventListener("pointermove", (e) => {
    if (reduceMotion.matches || e.pointerType !== "mouse") return;
    cursor = { x: e.clientX, y: e.clientY + scrollY };
  });
  home.addEventListener("pointerleave", () => (cursor = null));
  home.addEventListener("click", (e) => {
    if (reduceMotion.matches || e.target.closest("button,a") || trails.length > 60) return;
    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2,
        speed = 0.06 + Math.random() * 0.17;
      trails.push({
        x: e.clientX,
        y: e.clientY + scrollY,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        time: performance.now(),
        life: 540,
        length: 92,
      });
    }
  });
  size();
  new ResizeObserver(size).observe(canvas);
})();
