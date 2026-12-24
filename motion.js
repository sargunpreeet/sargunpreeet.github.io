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
    startX = 0,
    railX = 0,
    opacity = 1,
    lastY = 0;
  const limit = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  const weather = byId("weather");
  const started = performance.now();
  let arrival = paused || location.hash ? 1 : 0;
  const petals = Array.from({ length: 22 }, () => ({
    x: Math.random(),
    y: Math.random(),
    v: 0.5 + Math.random(),
    p: Math.random() * 6.28,
  }));
  let layer = [],
    carriage = 0;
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
    const bg = images.map(() => 0);
    bg[current.bg] = 1 - a - b;
    if (previous) bg[previous.bg] += a;
    if (next) bg[next.bg] += b;
    const first = bg.findIndex((n) => n > 0.0001);
    images.forEach((el, n) => {
      el.style.opacity = String(n === first ? 1 : bg[n]);
    });
    layer = bg;
    const night = bg[5] + bg[6];
    carriage = bg[2] + bg[3];
    haze.style.opacity = String(limit((bg[1] + bg[4]) * (small.matches ? 0.9 : 0.48)));
    weather.style.opacity = bg[0] + bg[1];
    images.forEach((img, n) => {
      if (!bg[n]) return;
      const offset = limit((y - sections[n].top) / h, -1, 1);
      img.style.transform = paused
        ? "none"
        : "translate3d(" + -1.75 * offset + "%, " + -0.9 * offset + "%, 0) scale(1.04)";
    });
    document.body.style.setProperty("--market", bg[3]);

    bar.classList.toggle("moving", y > 65);
    bar.classList.toggle("dark", night > 0.5);
    rail.classList.toggle("under", y > 100);
    guide.classList.toggle("dark", night > 0.5);
    const fadeOut = smooth((night + carriage - 0.08) * 1.32);
    opacity = 1 - fadeOut;
    rail.style.opacity = String(opacity);
    rail.style.visibility = opacity < 0.1 ? "hidden" : "visible";
    const run =
      y < sections[3].top
        ? y / sections[2].top
        : (y - sections[3].top) / (sections[5].top - sections[3].top);
    startX = w * (small.matches ? 0.51 : 0.54) - tw / 2;
    if (!paused) startX += (w - tw) * (0.64 * smooth(run) - 0.23) + tw * 0.47 * smooth((run - 0.53) * 3);
    if (y > 30 || paused) arrival = 1;
    positionTrain();
    train.style.pointerEvents = opacity < 0.2 ? "none" : "";
    rail.style.setProperty("--distance", (paused ? 0 : -y * 0.7) + "px");
    rail.style.setProperty("--wind", paused ? "0px" : -w * 0.11 * Math.sin(y / (h * 1.45)) + "px");
    if (!paused) travel = Math.min(22, travel + Math.abs(y - lastY) * 0.04);
    lastY = y;
    if (paused) draw(0);
  }
  function positionTrain() {
    railX = startX - (1 - arrival) * (tw * 0.86 + startX);
    train.style.setProperty("--distanceTrain", railX + "px");
  }
  function drawAtmosphere(t) {
    if (layer[0] + layer[1] + layer[4] > 0.25) {
      ctx.fillStyle = "#ffd555";
      for (const petal of petals) {
        const x =
          ((((petal.x * (w + 160) - t * 0.025 * petal.v - scrollY * 0.29) % (w + 160)) + w + 160) %
            (w + 160)) -
          55;
        const y = h * (0.71 + petal.y * 0.26) + 18 * Math.cos(t * 0.0011 * petal.v + petal.p);
        ctx.globalAlpha = 0.68 * opacity;
        ctx.beginPath();
        ctx.ellipse(x, y, 3.3 * petal.v, 1.3, t * 0.002 + petal.p, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (layer[2] > 0.05 || layer[3] > 0.05) {
      const cabin = layer[2] > layer[3],
        x = w * (cabin ? 0.145 : 0.103),
        y = h * (cabin ? 0.83 : 0.63);
      if (!small.matches) {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(x + 8 * k, y);
          for (let q = 1; q <= 50; q++) {
            const dx = Math.sin(t * 0.0017 + k + q * 0.15) * q * 0.34;
            ctx.lineTo(x + 8 * k + dx, y - q * 1.7);
          }
          ctx.globalAlpha = carriage * (0.23 + Math.sin(t * 0.002 + k) * 0.08);
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = "#fff3d5";
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    if (scene >= 5) {
      const p = ((t + 1960) % 9600) / 1550;
      if (p < 1 && p > 0) {
        const x = w * (0.78 - p * 0.35),
          y = h * (0.12 + p * 0.23);
        const g = ctx.createLinearGradient(x, y, x + 100, y - 43);
        g.addColorStop(0, "#fff9c8");
        g.addColorStop(1, "#fff9c800");
        ctx.globalAlpha = Math.sin(p * Math.PI);
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 100, y - 43);
        ctx.lineWidth = 1.9;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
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
    const night = scene >= 5;
    if (arrival < 1) {
      arrival = 1 - (1 - limit((t - started) / 2400)) ** 3;
      positionTrain();
    }
    drawAtmosphere(speed);
    if (!night && !small.matches && carriage < 0.2) {
      const xx = ((speed * 0.018 + w * 0.47) % (w + 260)) - 100;
      birds.forEach((bird, j) =>
        drawBird(
          xx + bird.x,
          h * (scene === 0 ? 0.15 : 0.135) + bird.y + Math.sin(speed * 0.00065 + j * 0.5) * 7,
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
