/* County map for the Texas turnout case study (CS-03).
   The page hands over one SVG path per county and its numbers as JSON (the
   #tx-data block, written by the R code). The visitor picks a year and a view
   (turnout, k-means group, or the tree's call), and taps a county for its card. */
(function () {
  var root = document.getElementById("tx-map");
  var dataEl = document.getElementById("tx-data");
  if (!root || !dataEl) return;
  var G;
  try { G = JSON.parse(dataEl.textContent); } catch (e) { return; }
  root.hidden = false;

  var NS = "http://www.w3.org/2000/svg";
  var YEARS = [2018, 2022, 2026];
  var BINS = [40, 50, 60];                       // turnout bands: under 40, 40 to 50, 50 to 60, 60 and up
  var svg = document.getElementById("tx-svg"), key = document.getElementById("tx-key"), card = document.getElementById("tx-card");
  var find = document.getElementById("tx-find"), names = document.getElementById("tx-names");
  var state = { year: 2026, view: "turnout", sel: null };
  var byName = {}, shapes = [];

  function el(tag, attrs, parent, text) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function yi() { return YEARS.indexOf(state.year); }
  function band(t) { return t < BINS[0] ? 0 : t < BINS[1] ? 1 : t < BINS[2] ? 2 : 3; }
  function num(v) { return Math.round(v).toLocaleString("en-US"); }

  // Draw every county once; views only change classes
  svg.setAttribute("viewBox", "64 31 526 500");
  var g = el("g", { "class": "tx-counties" }, svg);
  G.counties.forEach(function (c, i) {
    var p = el("path", { d: c.d, "class": "tx-c", tabindex: "-1", "data-i": i }, g);
    el("title", {}, p, c.n);
    shapes.push(p);
    byName[c.n.toLowerCase()] = i;
    var o = document.createElement("option"); o.value = c.n; names.appendChild(o);
    p.addEventListener("click", function () { select(i); });
  });
  var hi = el("path", { "class": "tx-sel", d: "" }, svg);   // outline of the chosen county, drawn on top

  function classFor(c) {
    if (state.view === "group") return "tx-g" + c.g;
    if (state.view === "tree") {
      if (state.year !== 2026) return "tx-na";
      return c.call === c.hi ? (c.hi ? "tx-right-hi" : "tx-right-lo") : "tx-wrong";
    }
    return "tx-q" + band(c.t[yi()]);
  }

  function paint() {
    G.counties.forEach(function (c, i) { shapes[i].setAttribute("class", "tx-c " + classFor(c)); });
    drawKey();
    if (state.sel != null) showCard(state.sel);
  }

  function drawKey() {
    var items;
    if (state.view === "group") items = G.groups.map(function (n, i) { return ["tx-g" + i, n]; });
    else if (state.view === "tree") {
      items = state.year === 2026
        ? [["tx-right-hi", "Called High, was High"], ["tx-right-lo", "Called Low, was Low"], ["tx-wrong", "Called wrong"]]
        : [["tx-na", "The tree was tested on 2026 only. Switch to 2026."]];
    } else items = [["tx-q0", "Under 40%"], ["tx-q1", "40 to 50%"], ["tx-q2", "50 to 60%"], ["tx-q3", "60% and up"]];
    key.innerHTML = "";
    items.forEach(function (it) {
      var s = document.createElement("span");
      s.className = "tx-k";
      s.innerHTML = '<i class="' + it[0] + '"></i>' + it[1];
      key.appendChild(s);
    });
    if (state.view === "turnout") {
      var m = document.createElement("span"); m.className = "tx-k tx-k-note";
      m.textContent = "Middle county " + G.medians[state.year] + "%";
      key.appendChild(m);
    }
  }

  function select(i) {
    state.sel = i;
    hi.setAttribute("d", G.counties[i].d);
    showCard(i);
  }

  function showCard(i) {
    var c = G.counties[i], y = yi();
    var rows = YEARS.map(function (yr, j) {
      var t = c.t[j], over = t > G.medians[yr];
      return '<tr' + (yr === state.year ? ' class="on"' : '') + '><th>' + yr + '</th><td>' + t.toFixed(1) + '%</td><td>' + num(c.rv[j]) +
        '</td><td class="mono">' + (over ? "High" : "Low") + '</td></tr>';
    }).join("");
    var call = c.call ? "High" : "Low", was = c.hi ? "High" : "Low";
    var why = c.age > G.split ? "median age " + c.age + " is over " + G.split
      : "median age " + c.age + " is under " + G.split + ", and " + c.col + "% have a college degree";
    card.innerHTML =
      '<span class="label">County</span><h4>' + c.n + '</h4>' +
      '<p class="tx-grp mono"><i class="tx-g' + c.g + '"></i>' + G.groups[c.g] + '</p>' +
      '<table class="tx-tab"><thead><tr><th></th><th>Turnout</th><th>Registered</th><th>vs middle</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<dl class="tx-facts"><div><dt class="label">Median age</dt><dd>' + c.age + '</dd></div>' +
      '<div><dt class="label">College degree</dt><dd>' + c.col + '%</dd></div>' +
      '<div><dt class="label">Household income</dt><dd>$' + num(c.inc) + '</dd></div>' +
      '<div><dt class="label">Residents</dt><dd>' + num(c.pop) + '</dd></div></dl>' +
      '<p class="tx-call"><span class="label">The tree\'s call for 2026</span>' + call + ', because ' + why + '. It was ' + was +
      (call === was ? '. <b>Right.</b>' : '. <b>Wrong.</b>') + '</p>';
  }

  function emptyCard() {
    card.innerHTML = '<span class="label">County</span><p class="muted">Tap a county on the map, or type a name above. Harris, Loving and Travis make a good start.</p>';
  }

  function press(group, attr, val) {
    Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute(attr) === String(val) ? "true" : "false");
    });
  }
  document.getElementById("tx-year").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.year = +b.getAttribute("data-year"); press(this, "data-year", state.year); paint();
  });
  document.getElementById("tx-view").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.view = b.getAttribute("data-view"); press(this, "data-view", state.view);
    if (state.view === "tree" && state.year !== 2026) { state.year = 2026; press(document.getElementById("tx-year"), "data-year", 2026); }
    paint();
  });
  find.addEventListener("input", function () {
    var i = byName[find.value.trim().toLowerCase()];
    if (i != null) select(i);
  });

  emptyCard();
  paint();
})();
