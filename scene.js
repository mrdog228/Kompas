const Scene = (function () {
  const PAINT = ["#FF4B4B", "#FF9600", "#FFC800", "#58CC02", "#1CB0F6", "#9B59B6", "#FF86D0", "#2BC4B4", "#8E5A2B", "#4F7CFF"];

  const STOP = {
    railway: '<svg viewBox="0 0 40 40"><rect class="rpole" x="19" y="0" width="2" height="9"/><path class="rflag" d="M21 1 L32 4.5 L21 8Z"/><path class="roof" d="M2 19 L20 7 L38 19Z"/><rect class="wall" x="6" y="19" width="28" height="19" rx="2"/><rect class="win" x="10" y="24" width="8" height="7" rx="1"/><rect class="door" x="23" y="26" width="8" height="12" rx="1"/></svg>',
    creative: '<svg viewBox="0 0 40 40"><rect class="cfr" x="4" y="5" width="32" height="28" rx="2"/><rect class="cnv" x="8" y="9" width="24" height="20"/><circle class="csun" cx="16" cy="16" r="3.5"/><path class="chill" d="M8 29 L17 20 L23 26 L27 22 L32 29Z"/><rect class="cleg" x="18" y="33" width="4" height="5"/></svg>',
    craft: '<svg viewBox="0 0 40 40"><ellipse class="mbody" cx="20" cy="27" rx="12" ry="12"/><circle class="mhead" cx="20" cy="12" r="8"/><path class="mscarf" d="M11.5 12 Q20 -1 28.5 12 Q20 6 11.5 12Z"/><circle class="mflower" cx="20" cy="28" r="4.5"/><circle class="eye" cx="17" cy="12.5" r="1.1"/><circle class="eye" cx="23" cy="12.5" r="1.1"/></svg>',
    history: '<svg viewBox="0 0 40 40"><rect class="hpole" x="19" y="0" width="2" height="14"/><path class="hflag" d="M21 1 L34 5.5 L21 10Z"/><path class="htower" d="M9 38 V17 H12 V14 H16 V17 H18 V14 H22 V17 H24 V14 H28 V17 H31 V38Z"/><path class="hgate" d="M16 38 V30 Q20 24 24 30 V38Z"/></svg>',
    literature: '<svg viewBox="0 0 40 40"><path class="pg" d="M3 11 Q11 7 20 11 Q29 7 37 11 V33 Q29 29 20 33 Q11 29 3 33Z"/><path class="spine" d="M20 11 V33"/><path class="ln" d="M7 17 Q11 15 16 17 M7 22 Q11 20 16 22 M7 27 Q11 25 16 27 M24 17 Q29 15 33 17 M24 22 Q29 20 33 22 M24 27 Q29 25 33 27"/></svg>'
  };

  const TRAIN =
    '<svg class="train" viewBox="0 0 150 64">' +
    '<rect x="4" y="48" width="64" height="4" fill="#3C3C3C"/>' +
    '<rect class="wg" x="2" y="14" width="68" height="35" rx="5"/>' +
    '<rect class="stripe" x="2" y="36" width="68" height="6"/>' +
    '<rect x="0" y="10" width="72" height="6" rx="3" fill="#AFAFAF"/>' +
    '<rect class="glass" x="9" y="21" width="14" height="11" rx="2"/><rect class="glass" x="29" y="21" width="14" height="11" rx="2"/><rect class="glass" x="49" y="21" width="14" height="11" rx="2"/>' +
    '<rect x="70" y="44" width="8" height="3" fill="#3C3C3C"/>' +
    '<rect x="76" y="46" width="68" height="7" fill="#3C3C3C"/>' +
    '<rect class="boiler" x="92" y="22" width="50" height="25" rx="10"/>' +
    '<circle class="boiler" cx="108" cy="22" r="6"/>' +
    '<rect class="cab" x="76" y="12" width="26" height="35" rx="4"/>' +
    '<rect x="72" y="8" width="34" height="6" rx="3" fill="#3C3C3C"/>' +
    '<rect class="glass" x="82" y="19" width="12" height="10" rx="2"/>' +
    '<rect x="124" y="10" width="10" height="14" fill="#3C3C3C"/><rect x="121" y="7" width="16" height="5" rx="2" fill="#3C3C3C"/>' +
    '<circle cx="145" cy="34" r="3.5" fill="#FFC800"/>' +
    '<path d="M139 57 L150 57 L139 45Z" fill="#3C3C3C"/>' +
    '<rect x="90" y="52" width="40" height="3" rx="1.5" fill="#FFC800"/>' +
    '<g class="wheel"><circle cx="16" cy="56" r="7" fill="#3C3C3C"/><circle cx="16" cy="56" r="2.5" fill="#AFAFAF"/><path d="M16 49 V63 M9 56 H23" stroke="#AFAFAF" stroke-width="1.6"/></g>' +
    '<g class="wheel"><circle cx="56" cy="56" r="7" fill="#3C3C3C"/><circle cx="56" cy="56" r="2.5" fill="#AFAFAF"/><path d="M56 49 V63 M49 56 H63" stroke="#AFAFAF" stroke-width="1.6"/></g>' +
    '<g class="wheel"><circle cx="90" cy="54" r="9" fill="#3C3C3C"/><circle cx="90" cy="54" r="3" fill="#AFAFAF"/><path d="M90 45 V63 M81 54 H99" stroke="#AFAFAF" stroke-width="2"/></g>' +
    '<g class="wheel"><circle cx="110" cy="54" r="9" fill="#3C3C3C"/><circle cx="110" cy="54" r="3" fill="#AFAFAF"/><path d="M110 45 V63 M101 54 H119" stroke="#AFAFAF" stroke-width="2"/></g>' +
    '<g class="wheel"><circle cx="130" cy="54" r="9" fill="#3C3C3C"/><circle cx="130" cy="54" r="3" fill="#AFAFAF"/><path d="M130 45 V63 M121 54 H139" stroke="#AFAFAF" stroke-width="2"/></g>' +
    "</svg>" +
    '<span class="puff p1"></span><span class="puff p2"></span><span class="puff p3"></span>';

  const DECO = {
    railway: ["☁️", "☁️", "☁️"],
    creative: ["🎨", "🖼️", "🎭", "✨"],
    craft: ["⚙️", "⚙️", "🔧", "⚙️"],
    history: ["☁️", "☁️", "☁️"],
    literature: ["✨", "📜", "✨", "🕯️"]
  };

  const FX = {
    railway: { ok: { say: "Ту-ту!", items: ["💨", "☁️"], n: 6 }, bad: { say: "Пшш…", items: ["💨"], n: 4 } },
    creative: { ok: { say: "Браво!", colors: PAINT, n: 14 }, bad: { say: "Клякса…", colors: ["#AFAFAF", "#8A8A8A"], n: 6 } },
    craft: { ok: { say: "Готово!", items: ["✨", "🪵"], n: 8 }, bad: { say: "Мимо…", items: ["💥"], n: 3 } },
    history: { ok: { say: "Слава!", items: ["⭐", "🚩"], n: 8 }, bad: { say: "Увы…", items: ["💨"], n: 4 } },
    literature: { ok: { say: "Верно!", items: ["✨", "📖"], n: 8 }, bad: { say: "Помарка…", colors: ["#3C3C3C", "#666666"], n: 6 } }
  };

  const state = { sec: null, n: 0, i: 0, timer: null };

  function reduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function stationName(j, m) {
    const names = state.sec.track.names;
    const idx = m > 1 ? Math.round((j * (names.length - 1)) / (m - 1)) : 0;
    return names[idx] || "";
  }

  function build(sec, n) {
    const t = sec.track;
    const id = sec.scene || sec.id;
    const journey = document.getElementById("journey");
    const stage = document.getElementById("jstage");
    state.sec = sec;
    state.n = n;
    state.i = 0;
    clearTimeout(state.timer);
    journey.style.setProperty("--c", sec.color);
    stage.className = "s-" + id;
    const m = Math.min(n, t.names.length);
    state.m = m;
    let stops = "";
    for (let j = 0; j < m; j++) {
      const edge = j === 0 ? " first" : j === m - 1 ? " last" : "";
      stops +=
        '<div class="jstop' + edge + '" style="left:' + (m > 1 ? (j / (m - 1)) * 100 : 0) + "%;--pc:" + PAINT[j % PAINT.length] + '">' +
        '<div class="jsign">' + stationName(j, m) + "</div>" + STOP[id] + "</div>";
    }
    let deco = "";
    DECO[id].forEach(function (e, k) {
      deco += '<span class="deco d' + k + '" style="animation-delay:-' + (k * 9 + 3) + 's">' + e + "</span>";
    });
    const veh = id === "railway" ? TRAIN : '<span class="jflip"><span class="emo">' + t.vehicle + "</span></span>";
    stage.innerHTML =
      '<div class="lay lay-far"></div><div class="lay lay-mid"></div><div class="lay-ground"></div>' + deco +
      '<div id="jtrack"><div class="jrail"><i class="jties"></i><i class="jbar"></i></div><i class="jfill" id="jfill"></i>' + stops +
      '<div class="jveh" id="jveh">' + veh + "</div></div>";
  }

  function go(i, still) {
    const n = state.n;
    const t = state.sec.track;
    const k = n > 1 ? i / (n - 1) : 0;
    const stage = document.getElementById("jstage");
    const moved = i !== state.i && !still;
    const veh = document.getElementById("jveh");
    const fillEl = document.getElementById("jfill");
    const far = stage.querySelector(".lay-far");
    const mid = stage.querySelector(".lay-mid");
    const parts = [veh, fillEl, far, mid];
    if (still) {
      parts.forEach(function (p) { p.style.transition = "none"; });
    }
    veh.style.left = k * 100 + "%";
    fillEl.style.transform = "scaleX(" + k + ")";
    far.style.transform = "translateX(" + -k * 140 + "px)";
    mid.style.transform = "translateX(" + -k * 320 + "px)";
    if (still) {
      void veh.offsetWidth;
      parts.forEach(function (p) { p.style.transition = ""; });
    }
    const m = state.m;
    const u = k * (m - 1);
    const tol = n > 1 ? (0.5 * (m - 1)) / (n - 1) : 0.5;
    stage.querySelectorAll(".jstop").forEach(function (s, idx) {
      s.classList.toggle("done", idx < u - tol);
      s.classList.toggle("here", Math.abs(idx - u) <= tol);
    });
    document.getElementById("jlabel").innerHTML =
      "<span>" + t.word + ': <b>' + stationName(Math.round(u), m) + '</b></span><span class="jcount">' + (i + 1) + " / " + n + "</span>";
    if (moved) {
      stage.classList.add("moving");
      clearTimeout(state.timer);
      state.timer = setTimeout(function () { stage.classList.remove("moving"); }, 1250);
    }
    state.i = i;
  }

  function sync() {
    if (state.sec && document.getElementById("jveh")) go(state.i, true);
  }

  function burst(cfg) {
    const track = document.getElementById("jtrack");
    const x = (state.n > 1 ? state.i / (state.n - 1) : 0) * 100 + "%";
    const b = document.createElement("span");
    b.className = "jsay";
    b.textContent = cfg.say;
    b.style.left = x;
    track.appendChild(b);
    const stage = document.getElementById("jstage");
    stage.classList.add("saying");
    setTimeout(function () {
      b.remove();
      stage.classList.remove("saying");
    }, 1300);
    for (let k = 0; k < cfg.n; k++) {
      const s = document.createElement("span");
      s.className = "fx";
      if (cfg.colors) {
        s.className += " dot";
        s.style.background = cfg.colors[k % cfg.colors.length];
      } else {
        s.textContent = cfg.items[k % cfg.items.length];
      }
      s.style.left = x;
      s.style.setProperty("--dx", Math.round(Math.random() * 130 - 65) + "px");
      s.style.setProperty("--dy", -Math.round(40 + Math.random() * 60) + "px");
      track.appendChild(s);
      setTimeout(function () { s.remove(); }, 1000);
    }
  }

  function react(ok) {
    const v = document.getElementById("jveh");
    v.classList.remove("hop", "wobble");
    void v.offsetWidth;
    v.classList.add(ok ? "hop" : "wobble");
    setTimeout(function () { v.classList.remove("hop", "wobble"); }, 650);
    if (!reduced()) burst(FX[state.sec.scene || state.sec.id][ok ? "ok" : "bad"]);
  }

  return { build: build, go: go, sync: sync, react: react };
})();

