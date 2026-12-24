// Each pair holds the order count and revenue in cents for one month of
// QueryCanvas's 2025 synthetic dataset, grouped by category.
const sales = {
  "Home & living": [
    [107, 1724680],
    [133, 2247883],
    [125, 2205389],
    [159, 2311736],
    [171, 2832301],
    [193, 3142108],
    [163, 2620590],
    [175, 2740151],
    [224, 3739049],
    [194, 3287259],
    [255, 4150386],
    [250, 3937893],
  ],
  Sports: [
    [67, 856067],
    [92, 1220509],
    [68, 740595],
    [113, 1395436],
    [104, 1176178],
    [117, 1463477],
    [101, 1223639],
    [107, 1356043],
    [129, 1699771],
    [122, 1462600],
    [170, 2029785],
    [143, 1670515],
  ],
  Electronics: [
    [147, 3200273],
    [175, 3783886],
    [161, 3552112],
    [230, 4759251],
    [178, 4021826],
    [213, 4700535],
    [168, 3735182],
    [204, 4427920],
    [237, 5323704],
    [224, 5188646],
    [301, 6981353],
    [294, 6505764],
  ],
  Beauty: [
    [54, 594439],
    [56, 516004],
    [52, 555956],
    [80, 917626],
    [49, 527434],
    [82, 874032],
    [62, 633569],
    [79, 889119],
    [98, 1048235],
    [78, 785352],
    [80, 766881],
    [91, 890651],
  ],
  Fashion: [
    [90, 1291677],
    [120, 1707290],
    [108, 1423751],
    [144, 2013080],
    [141, 2060627],
    [168, 2400906],
    [129, 1864737],
    [178, 2571441],
    [190, 2531980],
    [168, 2456534],
    [227, 3141222],
    [202, 2973903],
  ],
};
const months =
  "January February March April May June July August September October November December".split(" ");
const money = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const digits = (n) => n.toLocaleString("en-US");
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const byId = (id) => document.getElementById(id);
const sumRows = (rows) => rows.reduce(([count, cents], [n, c]) => [count + n, cents + c], [0, 0]);
const fullYear = months.map((_, i) => sumRows(Object.values(sales).map((values) => values[i])));
const scores = [
  [
    68, 71, 70, 76, 74, 77, 73, 72, 75, 78, 77, 80, 78, 76, 77, 80, 83, 81, 78, 80, 84, 83, 82, 85, 83,
    86, 84, 82, 80, 86,
  ],
  [
    86, 88, 87, 87, 90, 89, 88, 86, 88, 90, 91, 89, 89, 91, 93, 92, 91, 90, 92, 91, 93, 94, 92, 91, 92,
    94, 93, 91, 92, 94,
  ],
  [
    79, 80, 82, 81, 83, 82, 80, 82, 84, 82, 84, 86, 85, 83, 82, 85, 87, 86, 84, 86, 88, 87, 85, 88, 89,
    90, 87, 89, 91, 90,
  ],
  [
    93, 94, 94, 93, 94, 95, 94, 95, 94, 96, 96, 95, 97, 96, 96, 97, 96, 95, 96, 97, 98, 97, 96, 97, 97,
    96, 97, 96, 98, 98,
  ],
];
const projects = [
  {
    title: "QueryCanvas",
    repo: "QueryCanvas",
    demo: true,
    category: "Spreadsheet analytics",
    stack: "React · TypeScript · Gemini",
    accent: "#9fcaff",
    hue: "#36599f",
    summary: "Ask a spreadsheet a question, then trace the answer back to the rows it counted.",
    intro:
      "I wanted to know exactly where a dashboard total came from. QueryCanvas lets you ask a question in plain English, check the filters and calculations, and pin the resulting chart to a dashboard.",
    build:
      "In the full app, Gemini proposes a calculation. My TypeScript engine checks that plan and runs it on the rows. The public demo uses local rules to plan queries. Both versions use the same calculation engine for the charts and PDF exports.",
    artwork:
      '<div class="mock"><small>Revenue <span class="tag">2025 · USD</span></small><b>$1,428,509</b><span class="minibars">' +
      fullYear.map(([, c]) => '<i style="height:' + c / 170000 + '%"></i>').join("") +
      "</span></div>",
    widget:
      '<div class="demo-top"><span class="mono">2025 · Sample revenue</span><select id="category" aria-label="Product category"><option value="">All categories</option>' +
      ["Electronics", "Home & living", "Fashion", "Sports", "Beauty"]
        .map((name) => "<option>" + name + "</option>")
        .join("") +
      '</select></div><div id="revenue" aria-live="polite"></div><div class="barchart" id="sales-bars" role="group" aria-label="Select a month"></div><div class="demo-bottom"><span>Choose a bar to inspect a month.</span><button id="annual" class="link">Full year</button></div>',
    setup() {
      let selected = -1;
      const bars = byId("sales-bars");
      bars.innerHTML = months
        .map((m) => '<button aria-label="' + m + '"><i></i>' + m[0] + "</button>")
        .join("");
      function draw() {
        const values = sales[byId("category").value] || fullYear;
        const [n, c] = selected === -1 ? sumRows(values) : values[selected];
        byId("revenue").innerHTML =
          '<div class="metric">' +
          money(c / 100) +
          "</div><span>" +
          (months[selected] || "Full year") +
          " · " +
          digits(n) +
          " orders</span>";
        const top = Math.max(...values.map((r) => r[1]));
        Array.from(bars.children).forEach((b, i) => {
          b.style.setProperty("--height", (values[i][1] / top) * 80 + "%");
          b.setAttribute("aria-pressed", i === selected);
          b.title = months[i] + " · " + money(values[i][1] / 100);
        });
      }
      Array.from(bars.children).forEach(
        (b, i) =>
          (b.onclick = () => {
            selected = selected === i ? -1 : i;
            draw();
          }),
      );
      byId("annual").onclick = () => {
        selected = -1;
        draw();
      };
      byId("category").onchange = draw;
      draw();
    },
  },
  {
    title: "SitePulse AI",
    repo: "sitepulse-ai",
    demo: true,
    category: "Website performance",
    stack: "TypeScript · Recharts · Cloudflare",
    accent: "#76e4d2",
    hue: "#15695f",
    summary: "Compare website audits across releases and decide which issues to fix first.",
    intro:
      "A performance score alone can’t tell you what changed. I built SitePulse to compare audits, explore specific findings and track fixes in an action plan.",
    build:
      "SitePulse separates quick HTML checks from Lighthouse measurements. It compares the same device and audit type across runs. A built-in analyst handles common questions, and the full app can use Gemini for follow-ups.",
    artwork:
      '<div class="mock"><small>Site health <span class="tag">Mobile</span></small><span class="rings">' +
      ["#80e7ce", "#89baff", "#f7c573", "#bca4fd"]
        .map(
          (color, i) =>
            '<span style="--c:' +
            color +
            ";--a:" +
            scores[i][29] +
            '%"><b>' +
            scores[i][29] +
            "</b></span>",
        )
        .join("") +
      '</span><small class="axis">30-DAY AUDIT</small></div>',
    widget:
      '<div class="demo-top"><span class="mono">Sample audit · <span id="day-no"></span></span><select id="device" aria-label="Audit device"><option>Mobile</option><option>Desktop</option></select></div><div class="stats" id="stats" aria-live="polite"></div><input id="day" type="range" min="1" max="30" value="30" aria-label="Audit day"><div class="demo-bottom"><span>Day 1</span><span>Day 30</span></div>',
    setup() {
      const update = () => {
        const day = +byId("day").value;
        byId("day-no").textContent = "Day " + day;
        byId("stats").innerHTML = ["Performance", "Accessibility", "Best practices", "SEO"]
          .map(
            (s, i) =>
              "<div><strong>" +
              (scores[i][day - 1] + (byId("device").value === "Desktop" ? [7, 2, 4, 0][i] : 0)) +
              "</strong><small>" +
              s +
              "</small></div>",
          )
          .join("");
      };
      byId("device").onchange = byId("day").oninput = update;
      update();
    },
  },
  {
    title: "Online Food Ordering System",
    repo: "Online-Food-Ordering-System",
    category: "Relational databases",
    stack: "MySQL · Joins · Stored procedures",
    accent: "#ffc587",
    hue: "#9f5935",
    summary: "Follow an order from a restaurant menu to an itemised receipt across five tables.",
    intro:
      "One order can include multiple dishes, and the same dish can appear on many orders. I modelled that relationship in MySQL and wrote a query to turn the individual rows into one receipt.",
    build:
      "OrderDetail records the quantity and connects each menu item to its order. The query multiplies quantity by price and sums the lines by order ID. I’d store the unit price at checkout in a production version so later menu changes couldn’t alter old receipts.",
    artwork:
      '<div class="mock receipt"><small>ORDER #001 <span>SQL</span></small><span>2 × Coffee <span>5.00</span></span><span>1 × Burger <span>5.00</span></span><span class="total">TOTAL <span>10.00</span></span></div>',
    widget:
      '<div class="demo-top"><span class="mono">Sample receipts</span><select id="order" aria-label="Customer order"><option>Order 001</option><option>Order 002</option></select></div><div id="rows" aria-live="polite"></div><button class="link" id="deliver">Mark pending orders as delivered</button>',
    setup() {
      let delivered = false;
      const update = () => {
        const order = byId("order").selectedIndex;
        const items = order
          ? [["Pizza", 2, 8]]
          : [
              ["Coffee", 2, 2.5],
              ["Burger", 1, 5],
            ];
        byId("rows").innerHTML =
          items
            .map(
              ([name, n, price]) =>
                '<div class="receipt-line"><span>' +
                n +
                " × " +
                name +
                " @ " +
                price.toFixed(2) +
                "</span><span>" +
                (n * price).toFixed(2) +
                "</span></div>",
            )
            .join("") +
          '<div class="receipt-line"><b>' +
          (delivered ? "Delivered" : "Pending") +
          "</b><strong>Total " +
          items.reduce((a, [, n, p]) => a + n * p, 0).toFixed(2) +
          "</strong></div>";
        byId("deliver").textContent = delivered
          ? "Reset both orders"
          : "Mark pending orders as delivered";
      };
      byId("order").onchange = update;
      byId("deliver").onclick = () => {
        delivered = !delivered;
        update();
      };
      update();
    },
  },
  {
    title: "Food Management System",
    repo: "Food-Management-System",
    category: "Inventory & billing",
    stack: "C++ · Classes · Command line",
    accent: "#d2b0ff",
    hue: "#604895",
    summary: "Calculate quantity discounts and flag low stock from the same sale.",
    intro:
      "I built a command-line tool for managing food inventory and generating bills. Try changing the quantity below to see how a sale affects both the customer’s bill and the stock count.",
    build:
      "Each food item holds its price, category and remaining quantity in memory. A line of five or more items gets a 10% discount. The stock check flags items with fewer than five left. Both checks use the same inventory record.",
    artwork:
      '<div class="mock code"><small><i></i><i></i><i></i></small><strong>&gt; sell</strong> 5 × Veg Wrap<br>10% discount applied<br>Total bill &nbsp; ₹360<br><strong>Low stock &nbsp;&nbsp; 3 left</strong></div>',
    widget:
      '<div class="demo-top"><span class="mono">Sample bill · 8 in stock</span><span>₹80 / wrap</span></div><label for="qty">Wraps sold &nbsp; <b id="units"></b></label><input type="range" min="1" max="8" value="5" id="qty"><div id="bill" aria-live="polite"></div>',
    setup() {
      const update = () => {
        const n = +byId("qty").value,
          discount = n >= 5 ? n * 8 : 0;
        byId("units").textContent = n;
        byId("bill").innerHTML =
          '<div class="receipt-line">Discount <span>₹' +
          discount +
          '</span></div><div class="receipt-line">Bill total <strong>₹' +
          (n * 80 - discount) +
          '</strong></div><div class="receipt-line">' +
          (8 - n < 5 ? "<b>Low stock</b>" : "In stock") +
          "<span>" +
          (8 - n) +
          " left</span></div>";
      };
      byId("qty").oninput = update;
      update();
    },
  },
];
byId("cards").innerHTML = projects
  .map(
    (p, i) =>
      '<button class="project" data-open="' +
      i +
      '" style="--accent:' +
      p.accent +
      ";--hue:" +
      p.hue +
      '" aria-haspopup="dialog" aria-label="Explore ' +
      p.title +
      '">' +
      '<div class="preview" aria-hidden="true">' +
      p.artwork +
      '<span class="circle">' +
      icon("up-right") +
      "</span></div>" +
      "<h3>" +
      p.title +
      "</h3><p>" +
      p.summary +
      '</p><span class="mono">' +
      p.stack +
      "</span></button>",
  )
  .join("");

const modal = byId("case");
function showProject(i) {
  const p = projects[i],
    next = (i + 1) % projects.length;
  byId("case-type").textContent = "0" + (i + 1) + " / " + p.category;
  byId("inside").innerHTML =
    '<h2 id="case-title">' +
    p.title +
    "</h2><p>" +
    p.intro +
    '</p><div class="actions">' +
    (p.demo
      ? '<a class="pill" href="https://sargunpreeet.github.io/' +
        p.repo +
        '/" target="_blank" rel="noopener">Live demo ' +
        icon("up-right") +
        "</a>"
      : "") +
    '<a class="connect" target="_blank" rel="noopener" href="https://github.com/sargunpreeet/' +
    p.repo +
    '">' +
    icon("github") +
    " Source code</a></div>" +
    '<div class="demo">' +
    p.widget +
    "</div><h3>How it works</h3><p>" +
    p.build +
    "</p>" +
    '<button id="next-project" class="link" data-open="' +
    next +
    '">Next project · ' +
    projects[next].title +
    icon("arrow") +
    "</button>";
  p.setup();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  byId("dismiss").focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-open]");
  if (opener) showProject(+opener.dataset.open);
});
byId("dismiss").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
