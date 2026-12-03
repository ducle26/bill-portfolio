/* Shared by the case study pages.
   One button opens or closes every folded code block.
   Visitors who picked "Classmate or professor" on the home page get the code open from the start. */
(function () {
  var btn = document.getElementById("code-toggle");
  var folds = Array.prototype.slice.call(document.querySelectorAll("details.code-fold"));
  if (!btn) return;
  if (!folds.length) { btn.hidden = true; return; }

  function setAll(open) {
    folds.forEach(function (d) { d.open = open; });
    btn.textContent = open ? "Hide all code" : "Show all code";
    btn.setAttribute("aria-pressed", open ? "true" : "false");
  }
  btn.addEventListener("click", function () {
    setAll(btn.getAttribute("aria-pressed") !== "true");
  });

  var visitor = null;
  try { visitor = sessionStorage.getItem("bl-visitor"); } catch (e) {}
  if (visitor === "classmate") setAll(true);
})();

/* Charts on phones fit the screen. Pressing one opens it full size in a viewer
   you can scroll sideways or turn the phone for. */
(function () {
  var mq = window.matchMedia("(max-width: 575.98px)");
  var view = null, img = null, cap = null, opener = null;
  function build() {
    view = document.createElement("div");
    view.className = "zoom-view"; view.hidden = true;
    view.setAttribute("role", "dialog"); view.setAttribute("aria-modal", "true"); view.setAttribute("aria-label", "Chart, full size");
    view.innerHTML = '<div class="zoom-bar"><span>Scroll or turn your phone to see it all</span><button type="button" aria-label="Close">×</button></div><div class="zoom-body"><img alt=""></div>';
    document.body.appendChild(view);
    img = view.querySelector("img"); cap = view.querySelector(".zoom-bar span");
    view.querySelector("button").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !view.hidden) close(); });
  }
  function open(src, alt, from) {
    if (!view) build();
    img.src = src; img.alt = alt || "";
    opener = from; view.hidden = false; document.body.style.overflow = "hidden";
    view.querySelector("button").focus();
  }
  function close() {
    view.hidden = true; document.body.style.overflow = "";
    if (opener) opener.focus();
  }
  function mark() {
    Array.prototype.forEach.call(document.querySelectorAll(".cs-sec .cell figure.figure img"), function (pic) {
      if (mq.matches) { pic.tabIndex = 0; pic.setAttribute("role", "button"); }
      else { pic.removeAttribute("tabindex"); pic.removeAttribute("role"); }
    });
  }
  mark(); if (mq.addEventListener) mq.addEventListener("change", mark);
  document.addEventListener("keydown", function (e) {
    if (mq.matches && (e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".cs-sec .cell figure.figure img")) {
      e.preventDefault(); open(e.target.currentSrc || e.target.src, e.target.alt, e.target);
    }
  });
  document.addEventListener("click", function (e) {
    if (!mq.matches) return;
    var pic = e.target.closest && e.target.closest(".cs-sec .cell figure.figure img");
    if (!pic) return;
    e.preventDefault();
    open(pic.currentSrc || pic.src, pic.alt, pic);
  });
})();
