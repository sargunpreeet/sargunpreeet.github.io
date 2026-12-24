const guess = byId("guess"),
  chart = byId("constellation"),
  answer = byId("answer");
chart.innerHTML = "<i></i>".repeat(100);
const dots = Array.from(chart.children);
dots.forEach((s, i) => s.style.setProperty("--n", i));
function drawEstimate(value) {
  byId("pct").textContent = value + "%";
  dots.forEach((dot, i) => dot.classList.toggle("lit", i < value));
}
drawEstimate(+guess.value);
guess.oninput = () => drawEstimate(+guess.value);
answer.onclick = () => {
  const show = !guess.disabled;
  guess.disabled = show;
  chart.classList.toggle("solved", show);
  guess.style.visibility = show ? "hidden" : "visible";
  byId("guess-label").textContent = show ? "Reported feeling refreshed" : "Your estimate";
  drawEstimate(show ? 17 : +guess.value);
  answer.innerHTML = (show ? "Try again" : "Reveal result") + icon("arrow");
  byId("response").textContent = show
    ? "You guessed " + guess.value + "%. 17% reported feeling refreshed."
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
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const stops = $$("main section");
const bar = byId("bar"),
  menu = byId("menu"),
  ticket = byId("ticket"),
  guide = byId("guide");
const visited = new Set();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches;
let active = -1;
const stampLinks = stops.map((stop, i) => {
  const { time, name } = stop.dataset;
  const no = String(i + 1).padStart(2, "0");
  const label = stop.querySelector(".stop");
  if (label) label.textContent = "Stop " + no + "  /  " + time + "  ·  " + name;
  const link = document.createElement("a");
  link.href = "#" + stop.id;
  link.innerHTML = "<i></i><span>" + name + "</span>";
  link.setAttribute("aria-label", name);
  guide.appendChild(link);
  const stamp = document.createElement("a");
  stamp.href = link.href;
  stamp.innerHTML = "<b>" + no + "</b>" + name + "<small>" + time + "</small>";
  stamp.onclick = () => ticket.close();
  byId("stamps").appendChild(stamp);
  return stamp;
});
const navigation = $$("#guide a,nav a");
function visit(index) {
  if (index === active) return;
  active = index;
  const firstVisit = !visited.has(index);
  visited.add(index);
  stampLinks[index].classList.add("stamped");
  stops.forEach((s, i) => s.classList.toggle("here", i === index));
  byId("count").textContent = visited.size;
  if (firstVisit && !paused)
    byId("count").animate([{ scale: "1" }, { scale: "1.38", rotate: "-14deg" }, { scale: "1" }], {
      duration: 460,
    });
  byId("ticket-text").textContent =
    visited.size === 7
      ? "All seven stops stamped. Thanks for coming along!"
      : "You’ve visited " + visited.size + " of 7 stops. Pick any stop to jump there.";
  for (const link of navigation) {
    if (link.hash === "#" + stops[index].id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
function toggleMenu(open) {
  bar.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.innerHTML = icon(open ? "close" : "lines");
}
menu.onclick = (e) => {
  const opening = !bar.classList.contains("open");
  toggleMenu(opening);
  if (opening && e.detail === 0) byId("nav").firstElementChild.focus();
};
document.addEventListener("click", (e) => {
  if (bar.classList.contains("open") && !e.composedPath().includes(menu)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && bar.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (bar.classList.contains("open") && !bar.contains(e.target)) toggleMenu(false);
});
$$("[data-ticket]").forEach((b) => (b.onclick = () => ticket.showModal()));
byId("close-ticket").onclick = () => ticket.close();
ticket.onclick = (e) => {
  if (e.target === ticket) ticket.close();
};
function pauseMotion(value) {
  paused = value;
  document.documentElement.classList.toggle("paused", paused);
  const control = byId("motion");
  control.setAttribute("aria-pressed", paused);
  control.textContent = paused ? "Resume motion" : "Pause motion";
  window.dispatchEvent(new Event("motionchange"));
}
byId("motion").onclick = () => pauseMotion(!paused);
reduced.addEventListener("change", (e) => pauseMotion(e.matches));
pauseMotion(paused);
byId("download").onclick = async () => {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = 1500;
  c.height = 830;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff7e3";
  ctx.fillRect(0, 0, 1500, 830);
  const scene = $(".backdrop img");
  const engine = $("#train img");
  if (location.protocol !== "file:") await Promise.allSettled([scene.decode(), engine.decode()]);
  if (location.protocol !== "file:" && scene.naturalWidth) {
    ctx.drawImage(scene, 0, 515, 1672, 426, 0, 497, 1500, 333);
    ctx.fillStyle = "#1d392e";
    ctx.fillRect(0, 755, 1500, 43);
    ctx.fillStyle = "#52482f";
    for (let x = 0; x < 1500; x += 18) ctx.fillRect(x, 750, 13, 6);
    ctx.fillStyle = "#241f17";
    ctx.fillRect(0, 747, 1500, 4);
    if (engine.naturalWidth) ctx.drawImage(engine, 154, 594, 675, 225);
    ctx.fillStyle = "#fff3c6";
    ctx.font = "bold 21px monospace";
    ctx.fillText("SARGUNPREEET.GITHUB.IO", 1123, 784);
  } else {
    ctx.fillStyle = "#173632";
    ctx.fillRect(0, 544, 1500, 286);
    ctx.fillStyle = "#ffda99";
    ctx.font = "400 68px Damion";
    ctx.fillText("Thanks for travelling with me!", 85, 710);
    ctx.font = "700 27px monospace";
    ctx.fillText("SARGUNPREEET.GITHUB.IO", 1000, 711);
  }
  const g = ctx.createLinearGradient(0, 497, 0, 630);
  g.addColorStop(0, "#fff7e3");
  g.addColorStop(1, "#fff7e300");
  ctx.fillStyle = g;
  ctx.fillRect(0, 497, 1500, 134);
  ctx.strokeStyle = "#173632";
  ctx.lineWidth = 5;
  ctx.strokeRect(23, 23, 1454, 784);
  ctx.lineWidth = 2;
  ctx.strokeRect(33, 33, 1434, 764);
  ctx.fillStyle = "#173632";
  ctx.font = "750 80px Fraunces";
  ctx.fillText("Punjab Express", 75, 146);
  ctx.font = "400 60px Damion";
  ctx.fillStyle = "#b63a21";
  ctx.fillText("Sargunpreet Singh", 982, 139);
  ctx.font = "bold 25px monospace";
  ctx.fillStyle = "#173632";
  ctx.fillText("JALANDHAR    /    PUNJAB    /    INDIA", 80, 211);
  ctx.fillText("SS 2027    •    " + visited.size + " OF 7 STOPS", 995, 211);
  ctx.setLineDash([10, 11]);
  ctx.beginPath();
  ctx.moveTo(65, 250);
  ctx.lineTo(1435, 250);
  ctx.stroke();
  ctx.setLineDash([]);
  stops.forEach(({ dataset: { time, name } }, i) => {
    ctx.save();
    ctx.translate(166 + i * 194, 392);
    ctx.rotate(i % 2 ? 0.11 : -0.11);
    ctx.strokeStyle = ctx.fillStyle = visited.has(i) ? (i % 2 ? "#19645e" : "#ad341b") : "#b4ab96";
    ctx.lineWidth = 4;
    ctx.textAlign = "center";
    if (!visited.has(i)) ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, 7);
    ctx.stroke();
    if (visited.has(i)) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 79, 0, 7);
      ctx.stroke();
    }
    ctx.font = "760 32px Fraunces";
    ctx.fillText("0" + (i + 1), 0, -27);
    ctx.font = "700 24px DM";
    ctx.fillText(name, 0, 9);
    ctx.font = "bold 20px monospace";
    ctx.fillText(time, 0, 44);
    ctx.restore();
  });
  const anchor = document.createElement("a");
  anchor.download = "Punjab-Express-ticket.png";
  anchor.href = c.toDataURL();
  anchor.click();
};
const sound = byId("sound"),
  amb = byId("railway");
amb.volume = 0.56;
function updateAudio(on) {
  sound.setAttribute("aria-pressed", on);
  sound.lastElementChild.textContent = on ? "Sound on" : "Sound off";
  sound.title = on ? "Mute countryside ambience" : "Play countryside ambience";
}
sound.onclick = async () => {
  if (!amb.paused) return amb.pause();
  try {
    await amb.play();
  } catch {
    sound.title = "Unable to play. Tap to retry.";
  }
};
amb.onplaying = () => updateAudio(true);
amb.onpause = () => updateAudio(false);
byId("portrait").onclick = function () {
  this.setAttribute("aria-pressed", this.getAttribute("aria-pressed") !== "true");
};

let featured = 0;
const preview = byId("project-view"),
  desk = byId("desk-app");
const options = projects.map((p, i) => {
  const btn = document.createElement("button");
  btn.innerHTML = "<small>0" + (i + 1) + "</small>" + p.title + icon("arrow");
  btn.onclick = () => {
    selectProject(i);
    const rect = $(".feature").getBoundingClientRect();
    if (rect.bottom > innerHeight && rect.top > innerHeight * 0.35) {
      $(".feature").scrollIntoView({ block: "center", behavior: paused ? "instant" : "smooth" });
    }
  };
  $(".project-list").appendChild(btn);
  return btn;
});
function selectProject(i) {
  featured = (i + projects.length) % projects.length;
  const project = projects[featured];
  options.forEach((button, i) => button.setAttribute("aria-pressed", featured === i));
  byId("feature-name").textContent = project.title;
  byId("number").textContent = "0" + (featured + 1) + " / 04";
  byId("feature-summary").textContent = project.summary;
  desk.innerHTML = project.widget.replace(/(id|for)="([^"]+)"/g, '$1="desk-$2"');
  project.setup((id) => byId("desk-" + id));
  byId("full-app").hidden = !project.demo;
  if (project.demo) byId("full-app").href = "https://sargunpreeet.github.io/" + project.repo + "/";
  preview.setAttribute("aria-label", "Explore " + project.title);
  byId("open-repo").href = "https://github.com/sargunpreeet/" + project.repo;
  byId("try").dataset.open = preview.dataset.open = featured;
  if (!paused)
    desk.animate(
      [
        { opacity: 0.2, translate: "0 6px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 300 },
    );
}
selectProject(0);
byId("next").onclick = () => selectProject(featured + 1);
byId("prev").onclick = () => selectProject(featured - 1);
$(".work").addEventListener("keydown", (e) => {
  if (e.target.closest("select,input,#desk-app")) return;
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  e.preventDefault();
  selectProject(featured + (e.key === "ArrowRight" ? 1 : -1));
  options[featured].focus({ preventScroll: true });
});
const meals = [
  ["Veg sandwich", 50, 10],
  ["Aloo paratha", 70, 15],
  ["Masala dosa", 95, 20],
  ["Chole rice", 110, 25],
  ["Paneer roll", 130, 15],
];
let chosen = -1;
function lunch() {
  const budget = +byId("price").value,
    time = +byId("minutes").value;
  byId("moneyOut").textContent = "₹" + budget;
  byId("timeOut").textContent = time + " min";
  let total = 0;
  byId("meals").innerHTML = meals
    .map(([dish, cost, mins], index) => {
      const fits = budget >= cost && time >= mins;
      total += Number(fits);
      return (
        '<button type="button" data-item="' +
        index +
        '" class="' +
        (fits ? "fit" : "over") +
        '" aria-pressed="' +
        (chosen === index) +
        '"' +
        (fits ? "" : " disabled") +
        "><span>" +
        dish +
        "</span><span>₹" +
        cost +
        "</span><span>" +
        mins +
        " min</span><b>" +
        (fits ? "✓" : "×") +
        "</b></button>"
      );
    })
    .join("");
  updateReceipt();
  byId("food-result").textContent =
    total + (total === 1 ? " option fits" : " options fit") + " your break and budget";
}
function updateReceipt() {
  const dish = meals[chosen],
    cash = +byId("price").value,
    mins = +byId("minutes").value;
  if (dish && (cash < dish[1] || mins < dish[2])) chosen = -1;
  $$("#meals button").forEach((b, i) => b.setAttribute("aria-pressed", i === chosen));
  byId("lunch-note").textContent =
    chosen < 0
      ? "Choose a meal above"
      : "Left after lunch  ·  ₹" + (cash - dish[1]) + "  /  " + (mins - dish[2]) + " min";
}
byId("meals").onclick = (e) => {
  const row = e.target.closest("button");
  if (!row || row.disabled) return;
  chosen = chosen === +row.dataset.item ? -1 : +row.dataset.item;
  updateReceipt();
};
byId("price").oninput = byId("minutes").oninput = lunch;
lunch();
const decals = [
  [17, 35, -15, "#235a87"],
  [47, 32, 8, "#a72a1b"],
  [79, 35, -7, "#0a524b"],
  [29, 58, 10, "#212f4b"],
  [61, 57, -3, "#854229"],
  [79, 78, 5, "#1e416c"],
  [18, 81, -7, "#9b3726"],
  [45, 80, 6, "#19463e"],
];
const skillButtons = skills.map(([name], i) => {
  const b = document.createElement("button");
  b.textContent = name;
  const [x, y, a, c] = decals[i];
  b.style.cssText = "--x:" + x + "%;--y:" + y + "%;--a:" + a + "deg;--c:" + c;
  $(".bag").appendChild(b);
  b.onclick = () => chooseSkill(i);
  return b;
});
function chooseSkill(i) {
  skillButtons.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  const [name, , , info, id] = skills[i];
  let action =
    id !== undefined
      ? '<button class="link" data-open="' +
        id +
        '">Try ' +
        projects[id].title +
        icon("arrow") +
        "</button>"
      : i === 7
        ? '<a class="link" href="#campus">Plan a lunch break ' + icon("arrow") + "</a>"
        : i === 4
          ? '<a class="link" href="#research">Explore the survey ' + icon("arrow") + "</a>"
          : '<a class="link" href="https://www.linkedin.com/in/sargunpreetsingh/" target="_blank" rel="noopener">LinkedIn profile ' +
            icon("up-right") +
            "</a>";
  byId("skill-info").innerHTML = "<h3>" + name + "</h3><p>" + info + "</p>" + action;
}
chooseSkill(1);
let unpacked = false;
function setBag(on) {
  unpacked = true;
  $(".valise").classList.toggle("opened", on);
  byId("tools-inside").inert = !on;
  byId("unpack").setAttribute("aria-expanded", on);
  byId("unpack").textContent = on ? "Close suitcase" : "Open suitcase";
}
byId("tools-inside").inert = true;
byId("unpack").onclick = () => setBag(!$(".valise").classList.contains("opened"));
const bagWatcher = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      if (!unpacked) setBag(true);
      bagWatcher.disconnect();
    }
  },
  { threshold: 0.28 },
);
bagWatcher.observe($(".valise"));
byId("lantern").onclick = function () {
  this.setAttribute("aria-pressed", this.getAttribute("aria-pressed") !== "true");
};
