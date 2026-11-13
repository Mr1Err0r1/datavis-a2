// DataVis Assignment 2 - interactive scatterplot (D3 v5)
//
// Encoding (4 attributes):
//   x      = Horsepower          (quantitative, position)
//   y      = City MPG            (quantitative, position)
//   colour = Type                (nominal, hue)
//   size   = Retail Price        (quantitative, area)
//
// Sources: margin/scale/axis conventions follow the D3 documentation (https://d3js.org) and the
// Observable scatterplot example (https://observablehq.com/@d3/scatterplot).
// The legend, selection logic and the starplot (d3.lineRadial) are own code.

// Waiting until document has loaded
window.onload = () => {

  const TYPE_COLORS = {            // colour-blind friendly palette (Okabe & Ito)
    "Sedan": "#56B4E9", "SUV": "#E69F00", "Sports Car": "#D55E00",
    "Wagon": "#009E73", "Minivan": "#CC79A7"
  };

  // The six attributes shown in the detail table and as axes of the starplot
  const STAR = [
    { key: "price",  label: "Retail Price", fmt: v => "$" + d3.format(",")(v) },
    { key: "engine", label: "Engine Size",  fmt: v => v.toFixed(1) + " l" },
    { key: "cyl",    label: "Cylinders",    fmt: d3.format("d") },
    { key: "hp",     label: "Horsepower",   fmt: v => v + " HP" },
    { key: "city",   label: "City MPG",     fmt: d3.format("d") },
    { key: "hwy",    label: "Highway MPG",  fmt: d3.format("d") }
  ];

  // cars.csv contains errors (e.g. 1000 city MPG, -1100 highway MPG, 0 cylinders).
  // Values failing these plausibility checks are treated as missing (null).
  const VALID = {
    price: v => v > 0, engine: v => v > 0, hp: v => v > 0,
    cyl: v => [3, 4, 5, 6, 8, 10, 12].includes(v),
    city: v => v > 0 && v <= 100, hwy: v => v > 0 && v <= 100
  };

  // Load the data set from the assets folder:
  d3.csv("cars.csv", r => ({
    name: r["Name"], type: r["Type"], price: +r["Retail Price"], engine: +r["Engine Size (l)"],
    cyl: +r["Cyl"], hp: +r["Horsepower(HP)"], city: +r["City Miles Per Gallon"],
    hwy: +r["Highway Miles Per Gallon"]
  })).then(cars => {

    // ---- cleaning ---------------------------------------------------------
    cars.forEach(c => {
      c.bad = Object.keys(VALID).filter(k => !VALID[k](c[k]));
      c.bad.forEach(k => { c[k] = null; });
    });
    const shown = cars.filter(c => c.hp !== null && c.city !== null && c.price !== null);
    const fixed = cars.filter(c => c.bad.length > 0);
    d3.select("#note").text(
      `${fixed.length} of ${cars.length} models have implausible values in cars.csv (${fixed.map(c => c.name).join(", ")}). ` +
      `Those values are treated as missing; ${cars.length - shown.length} model(s) lack a value needed for the plot and are not drawn.`);

    // ---- scatterplot ------------------------------------------------------
    const W = 880, H = 540, M = { top: 20, right: 190, bottom: 56, left: 64 };
    const iw = W - M.left - M.right, ih = H - M.top - M.bottom;

    const svg = d3.select("#plot").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
      .on("click", () => select(null));                       // click on background = deselect
    const g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);

    const x = d3.scaleLinear().domain([d3.min(shown, c => c.hp) - 15, d3.max(shown, c => c.hp) + 15]).nice().range([0, iw]);
    const y = d3.scaleLinear().domain([0, d3.max(shown, c => c.city) + 3]).nice().range([ih, 0]);
    const r = d3.scaleSqrt().domain(d3.extent(shown, c => c.price)).range([3, 14]);   // area ~ price
    const color = d3.scaleOrdinal().domain(Object.keys(TYPE_COLORS)).range(Object.values(TYPE_COLORS));

    g.append("g").attr("class", "grid").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(8).tickSize(-ih));
    g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(8).tickSize(-iw));
    g.append("text").attr("x", iw / 2).attr("y", ih + 44).attr("text-anchor", "middle").text("Horsepower (HP)");
    g.append("text").attr("transform", "rotate(-90)").attr("x", -ih / 2).attr("y", -44)
      .attr("text-anchor", "middle").text("City fuel economy (miles per gallon)");

    // expensive (big) dots are drawn first so that small ones stay visible on top
    const dots = g.selectAll(".dot").data(shown.slice().sort((a, b) => b.price - a.price)).enter().append("circle")
      .attr("class", "dot").attr("cx", c => x(c.hp)).attr("cy", c => y(c.city))
      .attr("r", c => r(c.price)).attr("fill", c => color(c.type))
      .on("click", c => { d3.event.stopPropagation(); select(c); });
    dots.append("title").text(c => `${c.name}\n${c.hp} HP, ${c.city} mpg, $${d3.format(",")(c.price)}`);

    // ---- legend (colour = type, filterable; size = price) ------------------
    const lg = svg.append("g").attr("transform", `translate(${W - M.right + 36},${M.top})`);
    const hiddenTypes = new Set();
    lg.append("text").attr("font-weight", 600).text("Type (click to filter)");
    color.domain().forEach((t, i) => {
      const item = lg.append("g").attr("class", "legend-item").attr("transform", `translate(0,${24 + i * 22})`)
        .on("click", () => {
          d3.event.stopPropagation();
          hiddenTypes.has(t) ? hiddenTypes.delete(t) : hiddenTypes.add(t);
          item.classed("off", hiddenTypes.has(t));
          dots.style("display", c => hiddenTypes.has(c.type) ? "none" : null);
        });
      item.append("circle").attr("r", 6).attr("cx", 6).attr("fill", color(t)).attr("fill-opacity", 0.8);
      item.append("text").attr("x", 20).attr("y", 4).text(t);
    });
    const sy = 24 + color.domain().length * 22 + 26;
    lg.append("text").attr("y", sy).attr("font-weight", 600).text("Retail price");
    [15000, 40000, 100000, 190000].forEach((p, i) => {
      const row = lg.append("g").attr("transform", `translate(0,${sy + 30 + i * 34})`);
      row.append("circle").attr("cx", 14).attr("r", r(p)).attr("fill", "#98a2b3").attr("fill-opacity", 0.6);
      row.append("text").attr("x", 36).attr("y", 4).text("$" + d3.format(",")(p));
    });

    // ---- starplot (bonus) -------------------------------------------------
    STAR.forEach(a => {                                       // per-axis min/max/mean over all valid values
      const vals = cars.map(c => c[a.key]).filter(v => v !== null);
      a.min = d3.min(vals); a.max = d3.max(vals); a.mean = d3.mean(vals);
    });
    const norm = (a, v) => v === null ? 0 : (v - a.min) / (a.max - a.min);

    const SW = 400, SH = 290, R = 100;                        // wide viewBox: room for the axis labels
    const sg = d3.select("#star").append("svg").attr("viewBox", `0 0 ${SW} ${SH}`)
      .append("g").attr("transform", `translate(${SW / 2},${SH / 2 + 4})`);
    const ang = i => i * 2 * Math.PI / STAR.length;           // axis 0 points up, then clockwise
    const shape = d3.lineRadial().angle((d, i) => ang(i)).curve(d3.curveLinearClosed);

    [0.25, 0.5, 0.75, 1].forEach(t => sg.append("path").attr("class", "ring")
      .attr("d", shape.radius(() => R * t)(STAR)));
    STAR.forEach((a, i) => {
      const sx = Math.sin(ang(i)), sy2 = -Math.cos(ang(i));
      sg.append("line").attr("class", "spoke").attr("x2", R * sx).attr("y2", R * sy2);
      sg.append("text").attr("x", 1.17 * R * sx).attr("y", 1.17 * R * sy2)
        .attr("text-anchor", Math.abs(sx) < 0.2 ? "middle" : sx > 0 ? "start" : "end")
        .attr("dominant-baseline", "middle").text(a.label);
    });
    sg.append("path").attr("class", "avg").attr("d", shape.radius((a) => R * norm(a, a.mean))(STAR));
    const starShape = sg.append("path").attr("class", "star-shape").style("display", "none");

    // ---- selection: dot highlight, detail table, starplot -----------------
    function select(c) {
      dots.classed("selected", d => d === c);
      if (c) dots.filter(d => d === c).raise();

      d3.select("#d-name").text(c ? c.name : "No car selected");
      d3.select("#d-type").text(c ? c.type : "Click a dot in the scatterplot.");

      const rows = d3.select("#d-table").selectAll("tr").data(c ? STAR : []);
      rows.exit().remove();
      const entered = rows.enter().append("tr");
      entered.append("td"); entered.append("td");
      const all = entered.merge(rows);
      all.select("td:first-child").text(a => a.label);
      all.select("td:last-child").text(a => c[a.key] === null ? "invalid in csv" : a.fmt(c[a.key]));

      if (!c) { starShape.style("display", "none"); return; }
      starShape.style("display", null).attr("fill", color(c.type)).attr("stroke", color(c.type))
        .attr("d", shape.radius(a => R * norm(a, c[a.key]))(STAR));
    }
    select(null);
  });
};
