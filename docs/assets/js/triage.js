/* "Beat the forest" triage game for the late delivery case study (CS-02).
   The page hands over held-back shipments as JSON (the #tg-data block, written
   by the R code). Each round deals ten shipments, two of them late. The visitor
   picks two to chase; then the game shows which were late and which two the
   random forest would have picked. */
(function () {
  var root = document.getElementById("triage");
  var dataEl = document.getElementById("tg-data");
  if (!root || !dataEl) return;
  var G;
  try { G = JSON.parse(dataEl.textContent); } catch (e) { return; }
  root.hidden = false;

  var ROUNDS = 5, DEAL = 10, LATE_PER = 2, PICKS = 2;
  // Row fields: vendor, mode, country, product, value, score, late, days late
  var late = [], onTime = [];
  G.rows.forEach(function (r) { (r[6] ? late : onTime).push(r); });

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("tg-grid"), go = $("tg-go"), next = $("tg-next"), hint = $("tg-hint"), out = $("tg-result");
  var state;

  function sample(arr, n) {
    var a = arr.slice(), res = [];
    for (var i = 0; i < n; i++) res.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
    return res;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function money(v) {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(1) + "M";
    if (v >= 1e3) return "$" + Math.round(v / 1e3) + "K";
    return "$" + v;
  }
  function route(r) { return G.vendors[r[0]] === "SCMS warehouse" ? "From the warehouse" : "Direct · " + G.vendors[r[0]]; }

  function start() {
    state = { round: 0, you: 0, rf: 0 };
    deal();
  }

  function deal() {
    state.cards = shuffle(sample(late, LATE_PER).concat(sample(onTime, DEAL - LATE_PER)));
    state.picked = [];
    state.done = false;
    // The forest chases its two highest scores
    var order = state.cards.map(function (r, i) { return i; }).sort(function (a, b) { return state.cards[b][5] - state.cards[a][5]; });
    state.rfPicks = order.slice(0, PICKS);
    render();
    hint.textContent = "Pick " + PICKS + " shipments to chase.";
    out.textContent = "";
    go.hidden = false; go.disabled = true;
    next.hidden = true;
    updateHead();
  }

  function render() {
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    state.cards.forEach(function (r, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tg-card";
      b.setAttribute("aria-pressed", "false");
      b.dataset.i = i;
      b.innerHTML =
        '<span class="tg-no mono">SH-' + String(i + 1).padStart(2, "0") + '</span>' +
        '<span class="tg-route">' + route(r) + '</span>' +
        '<span class="tg-facts mono">' + G.modes[r[1]] + ' · ' + G.countries[r[2]] + '</span>' +
        '<span class="tg-facts mono">' + G.products[r[3]] + ' · ' + money(r[4]) + '</span>' +
        '<span class="tg-out mono" aria-hidden="true"></span>' +
        '<span class="tg-risk" aria-hidden="true"><i></i></span>';
      b.addEventListener("click", function () { toggle(i, b); });
      li.appendChild(b);
      grid.appendChild(li);
    });
  }

  function toggle(i, b) {
    if (state.done) return;
    var at = state.picked.indexOf(i);
    if (at >= 0) state.picked.splice(at, 1);
    else if (state.picked.length < PICKS) state.picked.push(i);
    else { state.picked.shift(); state.picked.push(i); }
    Array.prototype.forEach.call(grid.querySelectorAll(".tg-card"), function (c) {
      var on = state.picked.indexOf(+c.dataset.i) >= 0;
      c.classList.toggle("is-picked", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    go.disabled = state.picked.length !== PICKS;
    hint.textContent = state.picked.length === PICKS ? "Ready. Chase them?" :
      "Pick " + (PICKS - state.picked.length) + " more.";
  }

  function reveal() {
    state.done = true;
    var you = 0, rf = 0;
    Array.prototype.forEach.call(grid.querySelectorAll(".tg-card"), function (c) {
      var i = +c.dataset.i, r = state.cards[i];
      var mine = state.picked.indexOf(i) >= 0, forest = state.rfPicks.indexOf(i) >= 0;
      c.classList.add("is-shown");
      c.classList.toggle("is-late", !!r[6]);
      c.classList.toggle("is-rf", forest);
      c.disabled = true;
      c.querySelector(".tg-out").textContent = r[6] ? "Late · " + r[7] + (r[7] === 1 ? " day" : " days") : "On time";
      c.querySelector(".tg-risk i").style.width = Math.round(Math.min(1, r[5]) * 100) + "%";
      c.querySelector(".tg-risk").setAttribute("title", "Forest risk score " + Math.round(r[5] * 100) + "%");
      if (mine && r[6]) you++;
      if (forest && r[6]) rf++;
    });
    state.you += you; state.rf += rf; state.round++;
    updateHead();
    var msg = "You found " + you + " of 2. The forest found " + rf + " of 2.";
    if (state.round >= ROUNDS) {
      var t = state.you > state.rf ? "You beat the forest." : state.you === state.rf ? "A tie with the forest." : "The forest wins this time.";
      msg += " Final: you " + state.you + ", forest " + state.rf + ", chance about " + chance(ROUNDS) + ". " + t;
      next.textContent = "Play again";
    } else {
      next.textContent = "Next round";
    }
    out.textContent = msg;
    hint.textContent = "Orange outline: your picks. Dashed ring: the forest's picks. The bar shows the forest's risk score.";
    go.hidden = true;
    next.hidden = false;
    next.focus();
  }

  // Two picks from ten with two late finds 0.4 late shipments a round on average
  function chance(rounds) { return (rounds * PICKS * LATE_PER / DEAL).toFixed(1).replace(/\.0$/, ""); }

  function updateHead() {
    $("tg-round").textContent = Math.min(state.round + (state.done ? 0 : 1), ROUNDS) + " of " + ROUNDS;
    $("tg-you").textContent = state.you;
    $("tg-rf").textContent = state.rf;
    $("tg-chance").textContent = chance(state.round);
  }

  go.addEventListener("click", reveal);
  next.addEventListener("click", function () { if (state.round >= ROUNDS) start(); else deal(); });
  start();
})();
