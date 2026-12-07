/* The B-side of the record player: Bill's picks, played through YouTube.
   Used by the corner record player (assets/js/site.js) and the pop-out player (radio/index.html).

   To change the songs, edit TRACKS below. Each song needs:
     id:     the 11 characters after "v=" in the song's YouTube address
     title:  the song name shown in the list
     artist: who sings it
   The list plays top to bottom and loops, in the order below (Bill's order, not
   the YouTube playlist's). It does not update itself when the YouTube playlist changes (https://www.youtube.com/playlist?list=PLFi08E4jN9Ic).
*/
window.BL_BSIDE = [
  { id: "gfTk-0qSMaY", title: "My Heart Will Go On", artist: "Céline Dion" },
  { id: "WOhSJUrkxrQ", title: "To Love You More", artist: "Céline Dion" },
  { id: "qpdY2Gw4QbU", title: "The Power of Love", artist: "Céline Dion" },
  { id: "4bDHGWTlcWY", title: "Because You Loved Me", artist: "Céline Dion" },
  { id: "kZkYPbOTY0U", title: "It's All Coming Back to Me Now", artist: "Céline Dion" },
  { id: "EHbhrdSUyT0", title: "That's the Way It Is", artist: "Céline Dion" },
  { id: "bOWJlHkSNmI", title: "I Want You to Need Me", artist: "Céline Dion" },
  { id: "OO6rx2YTAyk", title: "All By Myself", artist: "Céline Dion" },
  { id: "dFsaEl-DFLE", title: "River Deep, Mountain High", artist: "Céline Dion" },
  { id: "yAuTUWITF9I", title: "I'm Alive", artist: "Céline Dion" },
  { id: "fsOlT6887tQ", title: "Have You Ever Been In Love", artist: "Céline Dion" },
  { id: "8fmCwPLi954", title: "A New Day Has Come (Radio Remix)", artist: "Céline Dion" },
  { id: "T-75wkzdBTk", title: "I Surrender", artist: "Céline Dion" },
  { id: "ZcEqCsDflY4", title: "A New Day Has Come", artist: "Céline Dion" },
  { id: "4_bHeInTdAU", title: "Immortality", artist: "Céline Dion" },
  { id: "OIPSvl3hgLA", title: "Tell Him", artist: "Barbra Streisand & Céline Dion" },
  { id: "KjxyXHSa-wA", title: "Beauty and the Beast", artist: "Céline Dion" },
  { id: "_8EokLztgMo", title: "Imperfections", artist: "Céline Dion" },
  { id: "wZvlKqtVcxA", title: "Young and Beautiful (The Voice Norway)", artist: "Natalie Beisland & Ingeborg Ruud" },
  { id: "mjcX-5lKdeg", title: "Young and Beautiful", artist: "Lana Del Rey" },
  { id: "aeJQDic3Z5Q", title: "Fire!", artist: "Alan Walker ft. JVKE & YUQI" },
  { id: "V4FKj2SZpHk", title: "Young and Beautiful (Live)", artist: "Release" },
  { id: "-kdm8-uqRpg", title: "I Know", artist: "Faouzia" },
  { id: "fHym4nu3xbE", title: "The One That Got Away", artist: "Dorin" },
  { id: "750IXcSvPco", title: "Sinners", artist: "Lauren Aquilina" },
  { id: "IxTDGvfxlLY", title: "Beauty and a Beat (Orchestral)", artist: "Kryd" },
  { id: "858GKxHbiUg", title: "Arcade", artist: "Duncan Laurence" },
  { id: "FpeWgKFw-dE", title: "Fictional", artist: "Khloe Rose" },
  { id: "EgyqCVbvv5Y", title: "Teach You How to Love Me", artist: "Kaibrienne" },
  { id: "Kt45wTmDfdE", title: "Hold Me", artist: "Zoe Wees" },
  { id: "pi3gv8dRvnc", title: "Some Things I'll Never Know (Live)", artist: "Bjørn Henrik Brandtenborg" },
  { id: "2AXqXIQjAHI", title: "Flashlight + You Ain't Right (Live)", artist: "Jessie J" },
  { id: "kAo4sWbZP_A", title: "Tell Me That You Love Me", artist: "James Smith" },
  { id: "Voo86mlxZvA", title: "Always Remember Us This Way", artist: "Lady Gaga" },
  { id: "ECUG6nxQyOQ", title: "Prodigal", artist: "Unions" },
  { id: "u4SmOF85-GM", title: "Set Fire to the Rain", artist: "Bjarne" },
  { id: "K03qqZmpsK8", title: "Love That Never Dies", artist: "Novi" },
  { id: "jsX9388AAOk", title: "Ashes", artist: "Céline Dion" },
  { id: "QUvXSTQZ6_w", title: "For Your Entertainment", artist: "Ellie Goulding" },
  { id: "G0GZ2mbKuzw", title: "Yellow", artist: "Justin Miguel" },
  { id: "qAvOqqPYKa4", title: "Dandelions", artist: "Mia Love" },
  { id: "PAZ--NWY9PE", title: "Titanium", artist: "Madilyn Bailey" },
  { id: "Q755gw7lUiE", title: "Impossible", artist: "Release" },
  { id: "yglJwC-fYK0", title: "Carry You", artist: "Ruelle" },
  { id: "9wjHXqf46aM", title: "Everything I Need", artist: "Skylar Grey" },
  { id: "yhgU6GqC5e8", title: "Dream As One", artist: "Miley Cyrus" }
];

/* The B-side player: a YouTube player with Bill's track list under it.
   BLBside.mount(element, { onPlay: fn, onState: fn }) builds it and returns
   { play(i), playFrom(i, seconds), fadeOut(ms, done), toggle(), isPlaying(), pause(), destroy() }.
   onPlay(track) runs each time a song starts; onState(playing, code) on every play or pause;
   onPick() when the visitor taps a song in the list. */
(function () {
  if (window.BLBside) return;
  var apiWaiters = null;
  function withApi(cb) {
    if (window.YT && window.YT.Player) return cb();
    if (apiWaiters) { apiWaiters.push(cb); return; }
    apiWaiters = [cb];
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (prev) try { prev(); } catch (e) {}
      var q = apiWaiters; apiWaiters = null; q.forEach(function (f) { f(); });
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) { var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); }
  }
  function addStyle() {
    if (document.getElementById("bs-style")) return;
    var st = document.createElement("style"); st.id = "bs-style";
    st.textContent =
      ".bs-frame iframe{width:100%;aspect-ratio:16/9;min-height:200px;border:1px solid var(--ink);display:block}" +
      ".bs-list{position:relative;list-style:none;margin:8px 0 0;padding:0;max-height:min(240px,32vh);overflow-y:auto;border:1px solid var(--grid-strong);counter-reset:bs;overscroll-behavior:contain}" +
      ".bs-list li{margin:0;border-bottom:1px solid var(--grid-strong)}.bs-list li:last-child{border-bottom:0}" +
      ".bs-list button{display:grid;grid-template-columns:2.2em 1fr;align-items:baseline;width:100%;padding:7px 10px 7px 6px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:.85rem;line-height:1.3;text-align:left;cursor:pointer}" +
      ".bs-list button::before{counter-increment:bs;content:counter(bs,decimal-leading-zero);font-family:\"Space Mono\",monospace;font-size:.68rem;color:var(--ink-3)}" +
      ".bs-list button:hover{background:var(--shade,rgba(19,35,58,.06))}" +
      ".bs-list .bs-artist{grid-column:2;font-size:.74rem;color:var(--ink-2)}" +
      ".bs-list button.on{color:var(--orange-ink);box-shadow:inset 3px 0 0 var(--orange)}.bs-list button.on::before{content:\"\\25B6\";color:var(--orange-ink)}" +
      ".bs-list button.on .bs-artist{color:var(--orange-ink)}" +
      ".bs-hint{font-family:\"Space Mono\",monospace;font-size:.66rem;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);margin:8px 0 0}";
    document.head.appendChild(st);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function mount(el, opts) {
    opts = opts || {};
    var tracks = window.BL_BSIDE || [], player = null, ready = false, wanted = null, current = -1, dead = false, playing = false, started = false, wantedAt = 0, fadeT = null;
    addStyle();
    el.innerHTML = '<div class="bs-frame"><div></div></div><p class="bs-hint">Tap a song to play it</p><ol class="bs-list">' +
      tracks.map(function (t, i) {
        return '<li><button type="button" data-i="' + i + '"><span>' + esc(t.title) + '</span><span class="bs-artist">' + esc(t.artist) + "</span></button></li>";
      }).join("") + "</ol>";
    var list = el.querySelector(".bs-list"), buttons = list.querySelectorAll("button");
    function mark(i) {
      if (i === current) return;
      current = i;
      buttons.forEach(function (b, j) { b.classList.toggle("on", j === i); if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      var b = buttons[i];
      if (b) { var top = b.parentNode.offsetTop, h = list.clientHeight; if (top < list.scrollTop || top > list.scrollTop + h - 40) list.scrollTop = Math.max(0, top - h / 3); }
    }
    function play(i, at) {
      mark(i); started = true;
      clearInterval(fadeT); if (ready) try { player.setVolume(100); } catch (e) {}
      if (!ready) { wanted = i; wantedAt = at || 0; return; }
      if (at) player.loadPlaylist(tracks.map(function (t) { return t.id; }), i, at);
      else player.playVideoAt(i);
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]"); if (b) { if (opts.onPick) opts.onPick(); play(+b.dataset.i, 0); }
    });
    withApi(function () {
      if (dead || !tracks.length) return;
      player = new window.YT.Player(el.querySelector(".bs-frame > div"), {
        host: "https://www.youtube-nocookie.com",
        videoId: tracks[0].id,
        playerVars: { playlist: tracks.slice(1).map(function (t) { return t.id; }).join(","), loop: 1, rel: 0, playsinline: 1 },
        events: {
          onReady: function () { ready = true; if (wanted != null) { var w = wanted; wanted = null; play(w, wantedAt); } },
          onStateChange: function (ev) {
            var i = player.getPlaylistIndex ? player.getPlaylistIndex() : -1;
            if (i >= 0) mark(i);
            var now = ev.data === window.YT.PlayerState.PLAYING || ev.data === window.YT.PlayerState.BUFFERING;
            if (ev.data === window.YT.PlayerState.PLAYING) { started = true; if (opts.onPlay) opts.onPlay(tracks[i] || null); }
            if (now !== playing || ev.data === window.YT.PlayerState.PAUSED) { playing = now; if (opts.onState) opts.onState(playing, ev.data); }
          },
          // A song that won't play here (blocked by its owner or removed): move on to the next one.
          onError: function () { if (player && player.nextVideo) player.nextVideo(); }
        }
      });
    });
    return {
      play: function (i) { play(i, 0); },
      // Start a song partway in, e.g. at its chorus.
      playFrom: function (i, seconds) { play(i, seconds); },
      // Turn the volume down over ms, pause, then set the volume back for next time.
      fadeOut: function (ms, done) {
        clearInterval(fadeT);
        if (!ready || !playing) { if (done) done(); return; }
        var steps = Math.max(1, Math.round((ms || 1500) / 100)), n = 0;
        fadeT = setInterval(function () {
          n++; try { player.setVolume(Math.max(0, 100 - (100 * n) / steps)); } catch (e) {}
          if (n >= steps) { clearInterval(fadeT); try { player.pauseVideo(); player.setVolume(100); } catch (e) {} if (done) done(); }
        }, 100);
      },
      indexOf: function (id) { for (var k = 0; k < tracks.length; k++) if (tracks[k].id === id) return k; return -1; },
      isPlaying: function () { return playing || (wanted != null); },
      toggle: function () {
        if (playing) { try { player.pauseVideo(); } catch (e) {} return; }
        if (!started || !ready) { play(current >= 0 ? current : 0, 0); return; }
        try { player.playVideo(); } catch (e) {}
      },
      pause: function () { try { if (ready) player.pauseVideo(); } catch (e) {} },
      destroy: function () { dead = true; clearInterval(fadeT); try { if (player && player.destroy) player.destroy(); } catch (e) {} el.innerHTML = ""; }
    };
  }
  window.BLBside = { mount: mount };
})();
