const KEY = "kompas_progress";
const app = document.getElementById("app");
const topbar = document.getElementById("topbar");
const fill = document.getElementById("fill");
const journey = document.getElementById("journey");
let state = load();
let cur = null;
let city = GAME_DATA.cities[0];

function secsOf() {
  return city.sections;
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.done) return d;
  } catch (e) {}
  return { done: {} };
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {}
}

function playSound(name) {}

function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function chrome(on) {
  topbar.style.display = on ? "block" : "none";
  journey.style.display = on ? "block" : "none";
  document.body.classList.toggle("inq", on);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickQuestions(s) {
  const pool = s.questions.filter(function (q) { return !(q.must && q.ok === false); });
  return shuffle(pool);
}

function placeOf(p) {
  if (p >= 90) return 1;
  if (p >= 70) return 2;
  if (p >= 50) return 3;
  return 4;
}

function medalOf(p) {
  const pl = placeOf(p);
  return pl === 1 ? "🏆" : pl === 2 ? "🥈" : pl === 3 ? "🥉" : "✅";
}

function placeText(p) {
  const pl = placeOf(p);
  return pl === 4 ? "Секция пройдена" : pl + " место";
}

function scoreOf(d) {
  return d.score !== undefined ? d.score : d.correct * 10;
}

function show(html, after) {
  const old = app.firstElementChild;
  const render = function () {
    app.innerHTML = '<div class="screen">' + html + "</div>";
    window.scrollTo(0, 0);
    if (after) after();
  };
  if (old && !reduced()) {
    old.classList.add("out");
    setTimeout(render, 250);
  } else {
    render();
  }
}

function countUp(el, to, ms) {
  if (reduced() || to === 0) {
    el.textContent = to;
    return;
  }
  const start = performance.now();
  function step(t) {
    const k = Math.min(1, (t - start) / ms);
    el.textContent = Math.round(to * k);
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function confetti(box) {
  const colors = ["#58CC02", "#FFC800", "#1CB0F6", "#FF4B4B", "#9B59B6", "#FF9600"];
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("span");
    const ang = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 60;
    s.className = "conf";
    s.style.background = colors[i % colors.length];
    s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    s.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
    box.appendChild(s);
  }
}

function startScreen() {
  chrome(false);
  const has = Object.keys(state.done).length > 0;
  const logo =
    '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#58CC02" stroke-width="6"/>' +
    '<text class="n" x="50" y="19" text-anchor="middle">С</text>' +
    '<text x="50" y="91" text-anchor="middle">Ю</text>' +
    '<text x="14" y="54" text-anchor="middle">З</text>' +
    '<text x="86" y="54" text-anchor="middle">В</text>' +
    '<g class="needle"><polygon points="50,25 56,50 44,50" fill="#FF4B4B"/><polygon points="50,75 56,50 44,50" fill="#AFAFAF"/></g>' +
    '<circle cx="50" cy="50" r="4" fill="#3C3C3C"/></svg>';
  show(
    '<div class="center"><div class="logo">' + logo + "</div>" +
      "<h1>" + GAME_DATA.title + "</h1>" +
      '<div class="sub">' + GAME_DATA.subtitle + "</div>" +
      '<button class="btn" onclick="cityScreen()">' + (has ? "Продолжить" : "Начать игру") + "</button>" +
      "</div>"
  );
}

function cityScreen() {
  chrome(false);
  const cards = GAME_DATA.cities.map(function (c, i) {
    const done = c.sections.filter(function (s) { return state.done[s.id]; }).length;
    return (
      '<button class="card" style="--c:' + c.color + ";animation-delay:" + i * 80 + 'ms" onclick="pickCity(\'' + c.id + '\')">' +
      '<div class="ico">' + c.emoji + "</div>" +
      '<div class="info"><div class="name">' + c.name + '</div><div class="meta">' + c.about + " · пройдено " + done + " из " + c.sections.length + "</div></div>" +
      '<div class="badge' + (done === c.sections.length ? " pulse" : "") + '">' + (done === c.sections.length ? "🏆" : "") + "</div></button>"
    );
  }).join("");
  show('<h2 class="maptitle">Выберите город</h2>' + cards + '<div class="actions"><button class="btn danger" onclick="resetAll()">Сбросить прогресс</button></div>');
}

function pickCity(id) {
  city = GAME_DATA.cities.find(function (c) { return c.id === id; });
  mapScreen();
}

function mapScreen() {
  chrome(false);
  const secs = secsOf();
  const doneCount = secs.filter(function (s) { return state.done[s.id]; }).length;
  const cards = secs.map(function (s, i) {
    const d = state.done[s.id];
    const n = s.questions.length;
    const status = d
      ? "Пройдена · лучший результат " + d.correct + " из " + d.total + " (" + d.pct + "%)"
      : "Не пройдена";
    return (
      '<button class="card" style="--c:' + s.color + ";animation-delay:" + i * 80 + 'ms" onclick="startSection(\'' + s.id + '\')">' +
      '<div class="ico">' + s.emoji + "</div>" +
      '<div class="info"><div class="name">' + s.name + '</div><div class="meta">' + n + " вопросов · " + status + "</div></div>" +
      '<div class="badge' + (d ? " pulse" : "") + '">' + (d ? medalOf(d.pct) : "") + "</div></button>"
    );
  }).join("");
  show(
    '<h2 class="maptitle">' + city.emoji + " " + city.name + ": выберите секцию</h2>" + cards +
      '<div class="actions">' +
      (doneCount === secs.length ? '<button class="btn" onclick="finalScreen()">Итоги игры</button>' : "") +
      '<button class="btn sec" onclick="cityScreen()">К выбору города</button></div>'
  );
}

function resetAll() {
  if (!confirm("Сбросить весь прогресс?")) return;
  state = { done: {} };
  save();
  cityScreen();
}

function checkImages(s, done) {
  const need = s.questions.filter(function (q) { return q.img && q.ok === undefined; });
  let left = need.length;
  if (!left) {
    done();
    return;
  }
  need.forEach(function (q) {
    const im = new Image();
    im.onload = function () {
      q.ok = true;
      if (--left === 0) done();
    };
    im.onerror = function () {
      q.ok = false;
      if (--left === 0) done();
    };
    im.src = q.img;
  });
}

function startSection(id) {
  const s = secsOf().find(function (x) { return x.id === id; });
  checkImages(s, function () { beginSection(s); });
}

function beginSection(s) {
  const qs = pickQuestions(s);
  const hearts = qs.length >= 8 ? 5 : 3;
  cur = { s: s, qs: qs, i: 0, correct: 0, score: 0, answered: false, hearts: hearts, maxHearts: hearts, streak: 0 };
  chrome(true);
  Scene.build(s, cur.qs.length);
  fill.style.background = s.color;
  fill.style.transition = "none";
  fill.style.width = "0%";
  void fill.offsetWidth;
  fill.style.transition = "";
  show(
    '<div class="qhead"><span class="sname">' + s.emoji + " " + s.name + "</span>" +
      '<span class="score"><span class="hp">❤️ <b id="hp">' + hearts + '</b></span><span id="strk" class="strk"></span>⭐ <b id="sc">0</b><span id="plusbox"></span></span></div>' +
      '<div id="qbody"></div>',
    function () { fillQuestion(); }
  );
}

function pairsHtml(q) {
  const order = shuffle(q.pairs.map(function (p, i) { return i; }));
  cur.pr = { done: 0, miss: 0, total: q.pairs.length };
  const left = q.pairs.map(function (p, i) {
    return '<button class="pbtn" data-s="l" data-i="' + i + '" onclick="pairPick(this)">' + p[0] + "</button>";
  }).join("");
  const right = order.map(function (i) {
    return '<button class="pbtn" data-s="r" data-i="' + i + '" onclick="pairPick(this)">' + q.pairs[i][1] + "</button>";
  }).join("");
  return '<div class="qtext">' + q.q + '</div><div class="pairs"><div class="pcol">' + left + '</div><div class="pcol">' + right + "</div></div>";
}

function fillQuestion() {
  const q = cur.qs[cur.i];
  const n = cur.qs.length;
  let main;
  if (q.type === "pairs") {
    main = pairsHtml(q);
  } else {
    const opts = q.options.map(function (t, k) {
      return '<button class="opt" onclick="answer(' + k + ')"><span>' + t + '</span><span class="mark"></span></button>';
    }).join("");
    const text = q.type === "fill" ? q.q.replace("___", '<span class="gap" id="gap"></span>') : q.q;
    main = '<div class="qtext">' + text + "</div>" + opts;
  }
  const body = document.getElementById("qbody");
  body.className = "q-in";
  body.innerHTML =
    '<div class="qnum">Вопрос ' + (cur.i + 1) + " из " + n + "</div>" +
    (q.tag ? '<div class="qtag">' + q.tag + "</div>" : "") +
    (q.hard ? '<div class="hardtag"><span>🔥</span> Сложный вопрос · +20 очков</div>' : "") +
    (q.img ? '<img class="qimg" src="' + q.img + '" alt="" onerror="this.remove()">' : q.emo ? '<div class="qemo">' + q.emo + "</div>" : "") +
    main +
    '<div id="explainbox"></div><div class="nextbox" id="nextbox"></div>';
  fill.style.width = (cur.i / n) * 100 + "%";
  Scene.go(cur.i);
  window.scrollTo(0, 0);
}

function loseHeart() {
  cur.hearts = Math.max(0, cur.hearts - 1);
  document.getElementById("hp").textContent = cur.hearts;
}

function settle(ok) {
  cur.answered = true;
  const q = cur.qs[cur.i];
  const n = cur.qs.length;
  const strk = document.getElementById("strk");
  if (ok) {
    cur.correct++;
    cur.streak++;
    const pts = (q.hard ? 20 : 10) + (cur.streak >= 3 ? 5 : 0);
    cur.score += pts;
    document.getElementById("sc").textContent = cur.score;
    const p = document.createElement("span");
    p.className = "plus";
    p.textContent = "+" + pts;
    document.getElementById("plusbox").appendChild(p);
    setTimeout(function () { p.remove(); }, 650);
    Scene.react(true);
    playSound("correct");
  } else {
    cur.streak = 0;
    Scene.react(false);
    playSound("wrong");
  }
  strk.textContent = cur.streak >= 2 ? "🔥 " + cur.streak + " " : "";
  if (q.explain) {
    document.getElementById("explainbox").innerHTML = '<div class="explain">' + q.explain + "</div>";
  }
  const last = cur.i === n - 1;
  const out = cur.hearts === 0;
  document.getElementById("nextbox").innerHTML =
    '<button class="btn' + (out ? " red" : "") + '" onclick="nextQ()">' + (out ? "Сердца закончились" : last ? "Завершить" : "Далее") + "</button>";
  document.getElementById("nextbox").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
  fill.classList.remove("shine");
  void fill.offsetWidth;
  fill.classList.add("shine");
  fill.style.width = ((cur.i + 1) / n) * 100 + "%";
}

function answer(k) {
  if (cur.answered) return;
  const q = cur.qs[cur.i];
  const btns = document.querySelectorAll("#qbody .opt");
  btns.forEach(function (b) { b.classList.add("locked"); });
  const ok = k === q.correct;
  if (ok) {
    btns[k].classList.add("correct");
    btns[k].querySelector(".mark").textContent = "✅";
  } else {
    btns[k].classList.add("wrong");
    btns[k].querySelector(".mark").textContent = "❌";
    btns[q.correct].classList.add("reveal");
    btns[q.correct].querySelector(".mark").textContent = "✅";
    loseHeart();
  }
  const gap = document.getElementById("gap");
  if (gap) {
    gap.textContent = q.options[q.correct];
    gap.className = "gap filled" + (ok ? "" : " bad");
  }
  settle(ok);
}

function pairPick(b) {
  if (cur.answered || b.classList.contains("ok")) return;
  const pr = cur.pr;
  const prev = document.querySelector(".pbtn.sel");
  if (!prev) {
    b.classList.add("sel");
    return;
  }
  if (prev.dataset.s === b.dataset.s) {
    prev.classList.remove("sel");
    if (prev !== b) b.classList.add("sel");
    return;
  }
  prev.classList.remove("sel");
  if (prev.dataset.i === b.dataset.i) {
    prev.classList.add("ok");
    b.classList.add("ok");
    pr.done++;
    if (pr.done === pr.total) settle(pr.miss === 0);
    return;
  }
  prev.classList.add("bad");
  b.classList.add("bad");
  pr.miss++;
  loseHeart();
  setTimeout(function () {
    prev.classList.remove("bad");
    b.classList.remove("bad");
  }, 500);
  if (cur.hearts === 0) {
    document.querySelectorAll(".pbtn").forEach(function (x) { x.classList.add("ok"); });
    settle(false);
  }
}

function nextQ() {
  if (!cur.answered) return;
  if (cur.hearts === 0) {
    failScreen();
    return;
  }
  if (cur.i === cur.qs.length - 1) {
    finishSection();
    return;
  }
  const body = document.getElementById("qbody");
  const go = function () {
    cur.i++;
    cur.answered = false;
    fillQuestion();
  };
  if (reduced()) {
    go();
  } else {
    body.className = "q-out";
    setTimeout(go, 300);
  }
}

function failScreen() {
  chrome(false);
  const sid = cur.s.id;
  show(
    '<div class="center top"><div class="meta big18">' + cur.s.emoji + " " + cur.s.name + "</div>" +
      '<div class="medal">💔</div>' +
      '<div class="place">Сердца закончились</div>' +
      '<div class="pct">Верных ответов: ' + cur.correct + " из " + cur.qs.length + "</div>" +
      '<div class="pts">Ничего страшного: попробуй ещё раз, теперь ты знаешь больше</div>' +
      '<button class="btn" onclick="startSection(\'' + sid + '\')">Пройти ещё раз</button>' +
      '<button class="btn sec" onclick="mapScreen()">К выбору секции</button></div>'
  );
}

function finishSection() {
  const total = cur.qs.length;
  const pct = Math.round((cur.correct / total) * 100);
  const old = state.done[cur.s.id];
  if (!old || pct > old.pct || (pct === old.pct && cur.score > scoreOf(old))) {
    state.done[cur.s.id] = { correct: cur.correct, total: total, pct: pct, score: cur.score };
    save();
  }
  chrome(false);
  const pl = placeOf(pct);
  const secs = secsOf();
  const all = secs.every(function (s) { return state.done[s.id]; });
  const sid = cur.s.id;
  const correct = cur.correct;
  const score = cur.score;
  const hearts = cur.hearts;
  const maxHearts = cur.maxHearts;
  const medal = pl < 4
    ? '<div class="medalbox" id="mbox">' + (pl === 1 ? '<div class="glow"></div>' : "") + '<div class="medal">' + medalOf(pct) + "</div></div>"
    : "";
  show(
    '<div class="center top"><div class="meta big18">' + cur.s.emoji + " " + cur.s.name + "</div>" +
      medal +
      '<div class="place">' + placeText(pct) + "</div>" +
      '<div class="big"><span id="cnt">0</span> из ' + total + "</div>" +
      '<div class="pct">' + pct + "% правильных ответов</div>" +
      '<div class="pts">⭐ ' + score + " очков · ❤️ " + hearts + " из " + maxHearts + "</div>" +
      '<button class="btn" onclick="startSection(\'' + sid + '\')">Пройти ещё раз</button>' +
      '<button class="btn sec" onclick="mapScreen()">К выбору секции</button>' +
      (all ? '<button class="btn sec" onclick="finalScreen()">Итоги игры</button>' : "") +
      "</div>",
    function () {
      countUp(document.getElementById("cnt"), correct, 600);
      if (pl === 1 && !reduced()) confetti(document.getElementById("mbox"));
      playSound("result");
    }
  );
}

function finalScreen() {
  chrome(false);
  const secs = secsOf();
  let sumC = 0;
  let sumT = 0;
  let sumS = 0;
  const rows = secs.map(function (s, i) {
    const d = state.done[s.id] || { correct: 0, total: Math.min(10, s.questions.length), pct: 0, score: 0 };
    sumC += d.correct;
    sumT += d.total;
    sumS += scoreOf(d);
    return (
      '<div class="row" style="animation-delay:' + i * 100 + 'ms"><div class="ico" style="--c:' + s.color + '">' + s.emoji + "</div>" +
      '<div class="info"><div class="name">' + s.name + '</div><div class="meta">' + d.correct + " из " + d.total + " · " + d.pct + "%</div></div>" +
      '<div class="medalS" style="animation-delay:' + (i * 100 + 200) + 'ms">' + medalOf(d.pct) + "</div></div>"
    );
  }).join("");
  const pct = sumT ? Math.round((sumC / sumT) * 100) : 0;
  show(
    '<div class="center top"><h2>Итоги: ' + city.name + '</h2></div>' +
      '<div class="total"><div class="big">' + sumS + ' очков</div>' +
      '<div class="pct">' + sumC + " из " + sumT + " · " + pct + "%</div>" +
      '<div class="place">' + medalOf(pct) + " " + placeText(pct).replace("Секция пройдена", "Игра пройдена") + "</div></div>" +
      rows +
      '<div class="actions"><button class="btn" onclick="restartAll()">Начать заново</button>' +
      '<button class="btn sec" onclick="mapScreen()">К выбору секции</button>' +
      '<button class="btn sec" onclick="cityScreen()">К выбору города</button></div>'
  );
}

function restartAll() {
  secsOf().forEach(function (s) { delete state.done[s.id]; });
  save();
  mapScreen();
}

(function () {
  const bg = document.getElementById("bg");
  const colors = ["#58CC02", "#1CB0F6", "#FF9600", "#9B59B6", "#AFAFAF"];
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("span");
    const size = 14 + Math.random() * 40;
    s.style.width = size + "px";
    s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.background = colors[i % colors.length];
    s.style.animationDuration = 18 + Math.random() * 14 + "s";
    s.style.animationDelay = -Math.random() * 10 + "s";
    bg.appendChild(s);
  }
})();

if (window.ResizeObserver) {
  new ResizeObserver(function () {
    document.documentElement.style.setProperty("--dock", journey.offsetHeight + "px");
  }).observe(journey);
}

window.addEventListener("resize", function () {
  if (cur && document.body.classList.contains("inq")) Scene.sync();
});

startScreen();
