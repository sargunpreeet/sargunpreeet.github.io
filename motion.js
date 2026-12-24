(() => {
  const air = byId("air"),
    ctx = air.getContext("2d"),
    train = byId("train"),
    rail = byId("rail");
  const images = $$(".backdrop img"),
    haze = byId("haze"),
    home = byId("home");
  const kite = byId("kite"),
    string = byId("string"),
    tail = byId("ribbon"),
    hint = byId("kite-hint");
  const small = matchMedia("(max-width:760px),(max-aspect-ratio:4/5)");
  let w,
    h,
    sections,
    tw,
    baseline,
    offset,
    progress = 0,
    railX = 0,
    opacity = 1,
    lastY = 0;
  const limit = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  function smooth(n) {
    n = limit(n);
    return n * n * (3 - 2 * n);
  }
  let tx = 0,
    ty = 0,
    kx = 0,
    ky = 0,
    grab = false,
    adjusted = false;
  let frame = 0,
    last = 0,
    scene = 0,
    timer = 0,
    smoke = [],
    travel = 0;
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.55 + Math.random() * 1.75,
    phase: Math.random() * Math.PI * 2,
  }));
  const birds = Array.from({ length: 6 }, (_, i) => ({
    x: [0, 33, 75, 109, 140, 170][i],
    y: [6, 20, 2, 14, 1, 21][i],
    size: [6, 9, 7, 10, 7, 5][i],
  }));
  function resize() {
    w = document.documentElement.clientWidth;
    h = innerHeight;
    const scale = Math.min(1.6, devicePixelRatio || 1);
    air.width = w * scale;
    air.height = h * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    sections = stops.map((el) => ({ top: el.offsetTop, height: el.offsetHeight, bg: +el.dataset.bg }));
    const rect = train.getBoundingClientRect();
    tw = rect.width;
    baseline = rect.bottom - rect.height * 0.68;
    if (!adjusted) {
      kx = tx = w * (small.matches ? 0.8 : 0.68);
      const cta = home.querySelector(".actions").getBoundingClientRect();
      ky = ty = small.matches
        ? Math.min(h * 0.68, cta.bottom + scrollY + Math.min(h * 0.08, 68))
        : home.offsetHeight * 0.28;
    } else {
      tx = limit(tx, 34, w - 34);
      ty = limit(ty, 90, h * 0.64);
    }
    smoke = [];
    scroll();
    renderKite(0);
    draw(0);
  }
  function scroll() {
    const y = Math.max(0, scrollY);
    const center = y + h * 0.5;
    let i = 0;
    while (i < sections.length - 1 && sections[i + 1].top <= center) i++;
    if (y + h >= document.documentElement.scrollHeight - 5) i = sections.length - 1;
    visit(i);
    scene = i;
    const previous = sections[i - 1],
      current = sections[i],
      next = sections[i + 1];
    const range = h * 0.38;
    const a = previous ? smooth((current.top + range - center) / (2 * range)) : 0;
    const b = next ? smooth((center - next.top + range) / (2 * range)) : 0;
    const bg = [0, 0, 0, 0, 0];
    bg[current.bg] = 1 - a - b;
    if (previous) bg[previous.bg] += a;
    if (next) bg[next.bg] += b;
    const first = bg.findIndex((n) => n > 0.0001);
    images.forEach((el, n) => {
      el.style.opacity = String(n === first ? 1 : bg[n]);
    });
    const night = bg[4];
    haze.style.opacity = String(limit((1 - bg[0] - night) * (small.matches ? 0.9 : 0.48)));
    bar.classList.toggle("moving", y > 65);
    bar.classList.toggle("dark", night > 0.5);
    rail.classList.toggle("under", y > 100);
    guide.classList.toggle("dark", night > 0.5);
    const p = (progress = limit(y / Math.max(1, document.documentElement.scrollHeight - h)));
    const onJourney = smooth(y / (h * 0.55));
    const fadeOut = smooth((night - 0.18) * 1.4);
    opacity = 1 - fadeOut;
    rail.style.opacity = String(opacity);
    rail.style.visibility = opacity < 0.1 ? "hidden" : "visible";
    railX = w * (small.matches ? 0.51 : 0.54) - tw / 2;
    if (!paused) railX += (w - tw) * 0.41 * Math.sin(p * 17) + w * 0.04 * (1 - onJourney);
    train.style.setProperty("--distanceTrain", railX + "px");
    train.style.pointerEvents = opacity < 0.2 ? "none" : "";
    rail.style.setProperty("--distance", -y * 0.7 + "px");
    rail.style.setProperty("--wind", paused ? "0px" : Math.sin(y / 350) * w * 0.021 + "px");
    if (!paused) travel = Math.min(22, travel + Math.abs(y - lastY) * 0.04);
    lastY = y;
    if (paused) draw(0);
  }
  function setPosition(x, y) {
    adjusted = true;
    hint.style.opacity = 0;
    tx = limit(x, kite.offsetWidth * 0.58, w - kite.offsetWidth * 0.58);
    ty = limit(y, 90, h * 0.69);
    if (paused) {
      kx = tx;
      ky = ty;
      renderKite(0);
    }
  }
  kite.addEventListener("pointerdown", (e) => {
    grab = true;
    kite.setPointerCapture(e.pointerId);
    setPosition(e.clientX, e.clientY + scrollY);
  });
  kite.addEventListener("pointermove", (e) => {
    if (grab) setPosition(e.clientX, e.clientY + scrollY);
  });
  kite.onlostpointercapture = () => (grab = false);
  kite.onpointerup = () => (grab = false);
  kite.onkeydown = (e) => {
    const dir = { ArrowUp: [0, -24], ArrowDown: [0, 24], ArrowLeft: [-24, 0], ArrowRight: [24, 0] }[
      e.key
    ];
    if (!dir) return;
    e.preventDefault();
    setPosition(tx + dir[0], ty + dir[1]);
  };
  kite.addEventListener("click", (e) => {
    if (e.detail === 0 || Math.abs(e.clientX - tx) < 1)
      setPosition(tx + Math.random() * 44 - 22, ty - 26);
  });
  function renderKite(t) {
    const sway = paused || grab ? 0 : 1;
    kx += (tx - kx) * (grab ? 0.48 : 0.085);
    ky += (ty - ky) * (grab ? 0.48 : 0.095);
    const x = kx + sway * Math.sin(t * 0.00105) * 13,
      y = ky + Math.sin(t * 0.0019) * 6 * sway;
    const width = kite.offsetWidth;
    kite.style.left = x + "px";
    kite.style.top = y + "px";
    const angle = limit(18 + sway * Math.sin(t * 0.0018) * 8 + (tx - kx) * 0.3, -28, 45);
    kite.style.setProperty("--lean", angle + "deg");
    const s = width / 90;
    const cx = x - Math.sin(angle / 57.3) * width * 0.49,
      cy = y + Math.cos(angle / 57.3) * width * 0.49;
    const tx2 = cx - 63 * s + Math.sin(t * 0.004) * 10 * s;
    tail.setAttribute(
      "d",
      "M" +
        cx +
        "," +
        cy +
        " q" +
        -4 * s +
        "," +
        31 * s +
        " " +
        -35 * s +
        "," +
        40 * s +
        " T" +
        tx2 +
        "," +
        (cy + 88 * s),
    );
    string.setAttribute(
      "d",
      "M" +
        x +
        "," +
        y +
        " Q" +
        (x + 18 * s) +
        "," +
        (y + h * (small.matches ? 0.17 : 0.28)) +
        " " +
        w * (small.matches ? 0.58 : 0.87) +
        "," +
        h * 0.79,
    );
    hint.style.left = x - (small.matches ? 99 : 166) + "px";
    hint.style.top = y + (small.matches ? 10 : 27) + "px";
  }
  function drawBird(x, y, s, t) {
    const v = (0.34 + Math.sin(t * 0.006 + x * 0.05) * 0.37) * s;
    ctx.beginPath();
    ctx.moveTo(x - s, y - v);
    ctx.quadraticCurveTo(x - s * 0.48, y - v * 1.4, x, y + s * 0.18);
    ctx.quadraticCurveTo(x + s * 0.36, y - v * 1.25, x + s, y - v * 0.82);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#17383be0";
    ctx.stroke();
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const speed = paused ? 0 : t;
    if (scrollY < h) renderKite(speed);
    const night = scene === 6;
    if (!night && !small.matches) {
      const xx = ((speed * 0.018 + w * 0.47) % (w + 260)) - 100;
      birds.forEach((bird, j) =>
        drawBird(
          xx + bird.x,
          h * 0.17 + bird.y + Math.sin(speed * 0.00065 + j * 0.5) * 7,
          bird.size,
          speed,
        ),
      );
    }
    motes.forEach((dot, i) => {
      let x = dot.x * w + 18 * Math.cos(dot.phase + speed * 0.00036),
        y =
          (night ? 0.36 + 0.6 * dot.y : 0.64 + 0.35 * dot.y) * h +
          10 * Math.sin(dot.phase + speed * 0.0008);
      ctx.globalAlpha = (night ? 0.6 : 0.46) + Math.sin(dot.phase + speed * 0.002) * 0.35;
      if (night) {
        ctx.shadowColor = "#ffbe26";
        ctx.shadowBlur = 9;
      }
      ctx.fillStyle = night ? "#fff4ae" : "#fffce2";
      ctx.beginPath();
      ctx.arc(x, y, dot.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    if (!paused && opacity > 0.05) {
      const delta = limit(t - last, 0, 65);
      if (t > timer) {
        timer = t + 100;
        smoke.push({
          x: railX + tw * 0.934,
          y: baseline,
          r: tw * 0.007,
          a: 0.62,
          dx: Math.random() * 0.015,
        });
      }
      for (const p of smoke) {
        p.x -= (0.021 + p.dx + travel * 0.002) * delta;
        p.y -= tw * 0.000068 * delta;
        p.a -= delta * 0.00025;
        p.r += tw * 0.000023 * delta;
        ctx.globalAlpha = Math.max(0, p.a * opacity);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, "#fffcec");
        g.addColorStop(0.55, "#fff7e5aa");
        g.addColorStop(1, "#fffaeb00");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      ctx.globalAlpha = 1;
      smoke = smoke.filter((p) => p.a > 0);
      travel *= 0.95;
    }
  }
  function tick(t) {
    if (t - last >= 30) {
      draw(t);
      last = t;
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    else {
      smoke = [];
      scroll();
      draw(0);
    }
  }
  let scheduled = false;
  addEventListener(
    "scroll",
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          scroll();
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", run);
  addEventListener("motionchange", run);
  new ResizeObserver(resize).observe(document.querySelector("main"));
  document.fonts.ready.then(resize);
  resize();
  run();
})();
