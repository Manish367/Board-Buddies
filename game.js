const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const COL = ["#e53935", "#2e9d4f", "#f6b400", "#1e6fe0"],
  CN = ["Red", "Green", "Yellow", "Blue"],
  AV = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐙"],
  FACE = "⚀⚁⚂⚃⚄⚅";
const ST = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k));
    v === null
      ? localStorage.removeItem(k)
      : localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    return null;
  }
};
let stats = ST("bb_stats") || { ludo: [0, 0], snl: [0, 0] },
  opt = ST("bb_opt") || { snd: 1, t: "a" },
  G = null,
  C = null,
  gen = 0,
  paused = false,
  RES = null,
  MODE = "",
  OPTS = [],
  TK = [];
document.body.dataset.t = opt.t;
// Ludo geometry
const P = [],
  s = (r, c, dr, dc, n) => {
    for (let i = 0; i < n; i++) P.push([r + dr * i, c + dc * i]);
  };
s(6, 1, 0, 1, 5);
s(5, 6, -1, 0, 6);
s(0, 7, 0, 1, 2);
s(1, 8, 1, 0, 5);
s(6, 9, 0, 1, 6);
s(7, 14, 1, 0, 2);
s(8, 13, 0, -1, 5);
s(9, 8, 1, 0, 6);
s(14, 7, 0, -1, 2);
s(13, 6, -1, 0, 5);
s(8, 5, 0, -1, 6);
s(7, 0, -1, 0, 2);
const START = [0, 13, 26, 39],
  SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]),
  HC = [0, 1, 2, 3].map((c) =>
    [0, 1, 2, 3, 4].map(
      (i) =>
        [
          [7, 1 + i],
          [1 + i, 7],
          [7, 13 - i],
          [13 - i, 7],
        ][c],
    ),
  ),
  QO = [
    [0, 0],
    [0, 9],
    [9, 9],
    [9, 0],
  ],
  FO = [
    [-0.55, 0],
    [0, -0.55],
    [0.55, 0],
    [0, 0.55],
  ];
const LAD = {
    4: 25,
    9: 29,
    13: 46,
    33: 52,
    42: 63,
    50: 69,
    67: 86,
    72: 91,
    83: 98,
  },
  SNK = {
    97: 78,
    94: 55,
    89: 68,
    76: 58,
    66: 45,
    48: 10,
    36: 6,
    35: 15,
    22: 3,
    60: 38,
  },
  SL = { ...LAD, ...SNK };
function snx(n) {
  const r = Math.floor((n - 1) / 10);
  let c = (n - 1) % 10;
  if (r % 2) c = 9 - c;
  return [(c + 0.5) * 10, (9 - r + 0.5) * 10];
}
// sound
let AC;
function beep(f = 440, d = 0.08) {
  if (!opt.snd) return;
  try {
    AC = AC || new AudioContext();
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.value = f;
    o.type = "triangle";
    g.gain.value = 0.08;
    o.connect(g);
    g.connect(AC.destination);
    o.start();
    o.stop(AC.currentTime + d);
  } catch (e) {}
}
async function W(ms) {
  const g = gen;
  await new Promise((r) => setTimeout(r, ms));
  while (paused) await new Promise((r) => setTimeout(r, 200));
  if (gen != g) throw 0;
}
// screens
const FX = (v) => v.toFixed(1),
  PIP = [
    [],
    [4],
    [0, 8],
    [0, 4, 8],
    [0, 2, 6, 8],
    [0, 2, 4, 6, 8],
    [0, 2, 3, 5, 6, 8],
  ];
let DV = [];
const pips = (v) =>
  [0, 1, 2, 3, 4, 5, 6, 7, 8]
    .map((k) => `<i${PIP[v].includes(k) ? " class=on" : ""}></i>`)
    .join("");
const dieHTML = (i, L) => {
  const p = G.pl[i],
    q = QO[p.c];
  return `<button class="dice${L ? " ld" : ""} off" id=d${i} disabled style="--c:${COL[p.c]};${L ? `left:${((q[1] + 3) * 100) / 15}%;top:${((q[0] + 3) * 100) / 15}%` : ""}" onclick="dclick(${i})" aria-label="Roll dice for ${esc(p.name)}">${pips(DV[i])}</button>`;
};
function dclick(i) {
  if (MODE == "roll" && G.turn == i && !G.pl[i].ai && RES) {
    MODE = "";
    RES();
  }
}
function home() {
  gen++;
  paused = false;
  G = null;
  const sv = ST("bb_save");
  $("#app").classList.remove("is-playing");
  $("#app").innerHTML =
    `<h1 class=logo>Board Buddies</h1><p class=mut style="margin-top:0">Classic board games on one device. Play the computer or pass the phone around. Works offline once loaded.</p>
<button class="gc l" onclick="setup('ludo')"><span>🎲</span><b>Ludo</b><small>2–4 players · race all four tokens home</small></button>
<button class="gc s" onclick="setup('snl')"><span>🐍</span><b>Snakes &amp; Ladders</b><small>1–4 players · climb ladders, dodge snakes</small></button>
${sv ? `<button class="gc r" onclick="resume()"><span>▶</span><b>Continue game</b><small>${sv.game == "ludo" ? "Ludo" : "Snakes & Ladders"} · ${sv.pl.length} players</small></button>` : ""}
<h2>Your stats</h2><div class=cards><div class=pc><span class=av style="--c:#e53935">🎲</span><div class=pi><b>Ludo</b><span class=sc>${stats.ludo[1]} wins · ${stats.ludo[0]} played</span></div></div><div class=pc><span class=av style="--c:#2e9d4f">🐍</span><div class=pi><b>Snakes &amp; Ladders</b><span class=sc>${stats.snl[1]} wins · ${stats.snl[0]} played</span></div></div></div>
<h2>Settings</h2><div class=row>${["a", "b", "c"].map((t, i) => `<button class="${opt.t == t ? "on" : ""}" onclick="opt.t='${t}';ST('bb_opt',opt);document.body.dataset.t='${t}';home()">${["Sunrise", "Ocean", "Berry"][i]}</button>`).join("")}
<button class="${opt.snd ? "on" : ""}" onclick="opt.snd=!opt.snd;ST('bb_opt',opt);home()">Sound ${opt.snd ? "on" : "off"}</button></div>`;
}
function nm() {
  let h = 0,
    a = 0;
  C.pl.forEach((p) => {
    p.h ? h++ : a++;
    if (!p.cu) p.name = p.h ? "Player " + h : "Computer " + a;
  });
}
function tg(i, h) {
  C.pl[i].h = h;
  nm();
  drawSetup();
}
function setup(g) {
  C =
    C && C.g == g
      ? C
      : {
          g,
          n: 2,
          pl: [0, 1, 2, 3].map((i) => ({
            h: i == 0,
            name: "",
            av: AV[i],
            cu: 0,
          })),
          diff: "medium",
          six: 1,
          exact: 1,
        };
  nm();
  drawSetup();
}
function drawSetup() {
  const L = C.g == "ludo",
    min = L ? 2 : 1,
    cs = C.n == 2 ? [0, 2] : [0, 1, 2, 3];
  $("#app").classList.remove("is-playing");
  $("#app").innerHTML =
    `<div class=top><button class=ib onclick="home()" aria-label="Back">←</button><b class=ti>${L ? "Ludo" : "Snakes & Ladders"}</b><span style="width:44px"></span></div>
<p class=mut>${L ? "Roll a six to leave base, capture rivals and bring all four tokens home." : "Climb ladders, avoid snakes and land exactly on 100."}</p>
<h2>Number of players</h2><div class=row>${[1, 2, 3, 4]
      .filter((n) => n >= min)
      .map(
        (n) =>
          `<button class="${C.n == n ? "on" : ""}" onclick="C.n=${n};drawSetup()">${n}</button>`,
      )
      .join("")}</div>
<h2>Who is playing?</h2>${C.pl
      .slice(0, C.n)
      .map(
        (p, i) =>
          `<div class=slot style="--c:${COL[cs[i]]}"><div class=r1><button class=av style="--c:${COL[cs[i]]}" aria-label="Change avatar" onclick="C.pl[${i}].av=AV[(AV.indexOf(C.pl[${i}].av)+1)%AV.length];drawSetup()">${p.av}</button><input value="${esc(p.name)}" maxlength=14 aria-label="Player ${i + 1} name" oninput="C.pl[${i}].name=this.value;C.pl[${i}].cu=!!this.value.trim()"></div><div class=seg><button class="${p.h ? "on" : ""}" onclick="tg(${i},true)">👤 Human</button><button class="${p.h ? "" : "on"}" onclick="tg(${i},false)">🤖 Computer</button></div></div>`,
      )
      .join("")}
<h2>Computer level</h2><div class=row>${["easy", "medium", "hard"].map((d) => `<button class="${C.diff == d ? "on" : ""}" onclick="C.diff='${d}';drawSetup()">${d[0].toUpperCase() + d.slice(1)}</button>`).join("")}</div>
${L ? "" : `<h2>Board rules</h2><div class=row><button class="${C.exact ? "on" : ""}" onclick="C.exact=!C.exact;drawSetup()">Exact roll to finish</button><button class="${C.six ? "on" : ""}" onclick="C.six=!C.six;drawSetup()">Roll again on 6</button></div>`}
<button class=big style="margin-top:20px" onclick="start()">Start game</button>`;
}
function start() {
  const L = C.g == "ludo",
    cs = C.n == 2 ? [0, 2] : [0, 1, 2, 3];
  G = {
    game: C.g,
    diff: C.diff,
    exact: C.exact,
    six: C.six,
    turn: 0,
    sx: 0,
    over: 0,
    win: -1,
    places: [],
    pl: C.pl
      .slice(0, C.n)
      .map((p, i) => ({
        name: p.name.trim() || (p.h ? "Player " : "Computer ") + (i + 1),
        av: p.av,
        ai: !p.h,
        c: cs[i],
        t: L ? [-1, -1, -1, -1] : undefined,
        pos: L ? undefined : 0,
      })),
  };
  showGame();
  play();
}
function resume() {
  G = ST("bb_save");
  G.places = Array.isArray(G.places) ? G.places : [];
  if (G.win < 0 && G.places.length) G.win = G.places[0];
  showGame();
  play();
}
function save() {
  ST("bb_save", G);
}
const PLACE_LABELS = ["1st", "2nd", "3rd", "4th"];
function placePlayer(i) {
  if (G.places.includes(i)) return;
  G.places.push(i);
  if (G.places.length == 1) G.win = i;
  if (G.pl.length - G.places.length <= 1) G.over = 1;
}
function nextTurn() {
  for (let step = 1; step <= G.pl.length; step++) {
    const i = (G.turn + step) % G.pl.length;
    if (!G.places.includes(i)) {
      G.turn = i;
      break;
    }
  }
  G.sx = 0;
}
// game screen
const SP = [
  ["#3dbb5a", "#1f8a3c", "#0b3a1a"],
  ["#ff9f1c", "#c76a00", "#4a2600"],
  ["#9b6bdb", "#6234ad", "#25104d"],
  ["#ef5350", "#b3201f", "#4a0709"],
  ["#22b8cf", "#0b7285", "#04323b"],
];
function snake(a, b, k) {
  const [x1, y1] = snx(a),
    [x2, y2] = snx(b),
    dx = x2 - x1,
    dy = y2 - y1,
    Ln = Math.hypot(dx, dy),
    nx = -dy / Ln,
    ny = dx / Ln,
    w = Math.max(2, Math.round(Ln / 13)),
    A = Math.min(4.6, Ln * 0.16) * (k % 2 ? 1 : -1),
    [c1, c2, c3] = SP[k % 5],
    N = 46,
    pt = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      o = A * Math.sin(t * Math.PI * w);
    pt.push([
      x1 + dx * t + nx * o,
      y1 + dy * t + ny * o,
      2.1 * (1 - t * 0.8) + 0.3,
    ]);
  }
  let s = "";
  pt.forEach(
    ([x, y, r]) =>
      (s += `<circle cx=${FX(x)} cy=${FX(y)} r=${FX(r + 0.35)} fill="${c3}" />`),
  );
  pt.forEach(([x, y, r], i) => {
    s += `<circle cx=${FX(x)} cy=${FX(y)} r=${FX(r)} fill="${i % 10 < 5 ? c1 : c2}" />`;
    if (i % 5 == 2)
      s += `<circle cx=${FX(x)} cy=${FX(y)} r=${FX(r * 0.4)} fill="#fff" opacity=.55 />`;
  });
  const [hx, hy] = pt[0],
    [px, py] = pt[2],
    dl = Math.hypot(hx - px, hy - py) || 1,
    ux = (hx - px) / dl,
    uy = (hy - py) / dl,
    vx = -uy,
    vy = ux,
    ang = (Math.atan2(uy, ux) * 180) / Math.PI,
    tx = hx + ux * 5.2,
    ty = hy + uy * 5.2;
  s += `<path d="M${FX(hx + ux * 3)} ${FX(hy + uy * 3)}L${FX(tx)} ${FX(ty)}L${FX(tx + ux * 1.3 + vx * 0.9)} ${FX(ty + uy * 1.3 + vy * 0.9)}M${FX(tx)} ${FX(ty)}L${FX(tx + ux * 1.3 - vx * 0.9)} ${FX(ty + uy * 1.3 - vy * 0.9)}" stroke="#e11d48" stroke-width=.5 fill=none stroke-linecap=round />`;
  s += `<ellipse cx=${FX(hx)} cy=${FX(hy)} rx=3.1 ry=2.5 fill="${c1}" stroke="${c3}" stroke-width=.5 transform="rotate(${FX(ang)} ${FX(hx)} ${FX(hy)})" />`;
  for (const e of [-1, 1]) {
    const ex = hx + ux + vx * 1.3 * e,
      ey = hy + uy + vy * 1.3 * e;
    s += `<circle cx=${FX(ex)} cy=${FX(ey)} r=.75 fill="#fff" /><circle cx=${FX(ex + ux * 0.25)} cy=${FX(ey + uy * 0.25)} r=.38 fill="#111" />`;
  }
  return s;
}
function ladder(a, b) {
  const [x1, y1] = snx(a),
    [x2, y2] = snx(b),
    dx = x2 - x1,
    dy = y2 - y1,
    Ln = Math.hypot(dx, dy),
    nx = (-dy / Ln) * 1.4,
    ny = (dx / Ln) * 1.4;
  let s = "";
  for (let d = 3; d < Ln - 1; d += 3.6) {
    const t = d / Ln,
      cx = x1 + dx * t,
      cy = y1 + dy * t;
    s += `<line x1=${FX(cx - nx)} y1=${FX(cy - ny)} x2=${FX(cx + nx)} y2=${FX(cy + ny)} stroke="#5b3412" stroke-width=1.4 stroke-linecap=round /><line x1=${FX(cx - nx)} y1=${FX(cy - ny)} x2=${FX(cx + nx)} y2=${FX(cy + ny)} stroke="#e6b06a" stroke-width=.7 stroke-linecap=round />`;
  }
  for (const g of [-1, 1])
    s += `<line x1=${FX(x1 + nx * g)} y1=${FX(y1 + ny * g)} x2=${FX(x2 + nx * g)} y2=${FX(y2 + ny * g)} stroke="#5b3412" stroke-width=1.8 stroke-linecap=round /><line x1=${FX(x1 + nx * g)} y1=${FX(y1 + ny * g)} x2=${FX(x2 + nx * g)} y2=${FX(y2 + ny * g)} stroke="#d9a05b" stroke-width=1 stroke-linecap=round />`;
  return s;
}
function showGame() {
  gen++;
  paused = false;
  MODE = "";
  OPTS = [];
  const L = G.game == "ludo";
  DV = G.pl.map(() => 6);
  $("#app").classList.add("is-playing");
  $("#app").innerHTML =
    `<div class=top><button class=ib onclick="home()" aria-label="Home">⌂</button><b class=ti>${L ? "Classic Ludo" : "Snakes & Ladders"}</b><span class=row style="gap:6px"><button class=ib aria-label="Sound" onclick="opt.snd=!opt.snd;ST('bb_opt',opt);this.textContent=opt.snd?'🔊':'🔇'">${opt.snd ? "🔊" : "🔇"}</button><button class=ib aria-label="Pause" onclick="paused=!paused;this.textContent=paused?'▶':'⏸'">⏸</button></span></div>
${L ? `<div class=gw><div class=gb><div id=msg role=status></div><div class=bd id=bd></div></div><div id=cards class="cards lc"></div></div>` : `<div class=sw><div class="r2 rt" id=ct></div><div id=msg role=status></div><div class=bd id=bd></div><div class=r2 id=cb></div></div>`}`;
  const CARD = (p, i) =>
    `<div class="pc${L ? "" : " st"}" id=pc${i} style="--c:${COL[p.c]}"><span class=av style="--c:${COL[p.c]}">${p.av}</span><div class=pi><b>${esc(p.name)}${p.ai ? " 🤖" : ""}</b><span class=sc></span><span class=bar><i></i></span></div>${L ? "" : dieHTML(i, 0)}</div>`;
  const at = (k) => (k < G.pl.length ? CARD(G.pl[k], k) : "<span></span>");
  if (L) $("#cards").innerHTML = G.pl.map(CARD).join("");
  else {
    $("#ct").innerHTML = at(3) + at(1);
    $("#cb").innerHTML = at(0) + at(2);
  }
  const bd = $("#bd");
  TK = [];
  let h = "";
  if (L) {
    const u = 100 / 15,
      cell = (r, c, st, tx = "") =>
        `<div class=c style="left:${c * u}%;top:${r * u}%;width:${u}%;height:${u}%;${st}">${tx}</div>`;
    QO.forEach((q, i) => {
      const on = G.pl.some((p) => p.c == i);
      h += `<div class="q${on ? "" : " offq"}" data-c=${i} style="left:${q[1] * u}%;top:${q[0] * u}%;background:${COL[i]}">${on ? qn(i) : ""}${on ? [0, 1, 2, 3].map((k) => `<b class=pad style="left:${25 + (k & 1) * 50}%;top:${25 + (k >> 1) * 50}%"></b>`).join("") : ""}</div>`;
    });
    P.forEach((p, i) => {
      const si = START.indexOf(i);
      h += cell(
        p[0],
        p[1],
        si >= 0 ? `background:${COL[si]};color:#fff` : "",
        SAFE.has(i) ? "★" : "",
      );
    });
    HC.forEach((a, i) =>
      a.forEach(
        (p) =>
          (h += cell(
            p[0],
            p[1],
            `background:${COL[i]};border-color:rgba(255,255,255,.5)`,
          )),
      ),
    );
    h += `<svg class=ctr viewBox="0 0 3 3"><polygon points="0,0 1.5,1.5 0,3" fill="${COL[0]}"/><polygon points="0,0 3,0 1.5,1.5" fill="${COL[1]}"/><polygon points="3,0 3,3 1.5,1.5" fill="${COL[2]}"/><polygon points="0,3 3,3 1.5,1.5" fill="${COL[3]}"/><circle cx=1.5 cy=1.5 r=.22 fill="#fff"/></svg>`;
    bd.innerHTML = h;
    G.pl.forEach((p, i) => bd.insertAdjacentHTML("beforeend", dieHTML(i, 1)));
  } else {
    const bg = ["#ffe08a", "#a7e8c8", "#a9d4ff", "#ffc2d4"];
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 10; x++) {
        const r = 9 - y,
          n = r * 10 + (r % 2 ? 9 - x : x) + 1;
        h += `<div class=c style="left:${x * 10}%;top:${y * 10}%;width:10%;height:10%;background:hsl(${r * 36 + 25} 90% ${(x + y) % 2 ? 88 : 81}%);color:#14233b;font-weight:700;font-size:clamp(.5rem,1.9vw,.75rem);place-items:start;padding:2px 3px">${n == 100 ? "🏆 100" : n == 1 ? "1 START" : n}</div>`;
      }
    bd.innerHTML =
      h +
      '<svg class=ov viewBox="0 0 100 100">' +
      Object.entries(LAD)
        .map(([a, b]) => ladder(+a, b))
        .join("") +
      Object.entries(SNK)
        .map(([a, b], k) => snake(+a, b, k))
        .join("") +
      "</svg>";
  }
  G.pl.forEach((p, pi) => {
    const n = L ? 4 : 1;
    for (let i = 0; i < n; i++) {
      const e = document.createElement("div");
      e.className = "tk" + (L ? "" : " pw");
      e.style.setProperty("--c", COL[p.c]);
      e.setAttribute("role", "button");
      e.setAttribute("aria-label", p.name + " token");
      if (L)
        e.onclick = () => {
          if (MODE == "pick" && G.turn == pi && OPTS.includes(i)) {
            MODE = "";
            RES(i);
          }
        };
      bd.appendChild(e);
      TK.push(e);
    }
  });
  place();
}
function tpos(p, i) {
  const r = p.t[i];
  if (r == -1) {
    const q = QO[p.c];
    return [q[0] + 1.5 + (i >> 1) * 3, q[1] + 1.5 + (i & 1) * 3];
  }
  if (r <= 50) {
    const c = P[(START[p.c] + r) % 52];
    return [c[0] + 0.5, c[1] + 0.5];
  }
  if (r < 56) {
    const c = HC[p.c][r - 51];
    return [c[0] + 0.5, c[1] + 0.5];
  }
  return [
    7.5 + FO[p.c][1] + (i - 1.5) * 0.12,
    7.5 + FO[p.c][0] + (i - 1.5) * 0.12,
  ];
}
function place() {
  const L = G.game == "ludo",
    seen = {};
  G.pl.forEach((p, pi) => {
    const rank = G.places.indexOf(pi),
      cur = G.turn == pi && !G.over && rank < 0,
      act = cur && MODE == "roll" && !p.ai,
      d = $("#d" + pi),
      pc = $("#pc" + pi);
    d.className =
      "dice" + (L ? " ld" : "") + (cur ? " cur" : " off") + (act ? " act" : "");
    d.disabled = !act;
    pc.classList.toggle("cur", cur);
    pc.classList.toggle("finished", rank >= 0);
    pc.querySelector(".sc").textContent =
      rank >= 0
        ? PLACE_LABELS[rank] + " place"
        : L
          ? p.t.filter((x) => x == 56).length + "/4 home"
          : act
            ? "Tap the dice"
            : "Square " + p.pos;
    pc.querySelector(".bar i").style.width =
      (L ? p.t.reduce((a, b) => a + b + 1, 0) / 228 : p.pos / 100) * 100 + "%";
    if (L)
      for (let i = 0; i < 4; i++) {
        const e = TK[pi * 4 + i];
        let [r, c] = tpos(p, i);
        const k = r + "," + c,
          n = (seen[k] = (seen[k] || 0) + 1);
        if (n > 1 && p.t[i] >= 0) {
          r -= (n - 1) * 0.14;
          c += (n - 1) * 0.14;
        }
        e.style.left = (c * 100) / 15 + "%";
        e.style.top = (r * 100) / 15 + "%";
        e.classList.toggle("can", MODE == "pick" && cur && OPTS.includes(i));
      }
    else {
      const e = TK[pi],
        [x, y] = snx(Math.max(p.pos, 1));
      e.style.left = x + (pi % 2 ? 1.6 : -1.6) + "%";
      e.style.top = y + (pi > 1 ? 1.6 : -1.6) + "%";
    }
  });
  document
    .querySelectorAll(".q")
    .forEach((q) =>
      q.classList.toggle("cur", !G.over && +q.dataset.c == G.pl[G.turn].c),
    );
}
const qn = (i) => {
  const p = G.pl.find((p) => p.c == i);
  return `<span class=qn>${p.av} ${esc(p.name)}${p.ai ? " 🤖" : ""}</span>`;
};
const msg = (t) => {
  const m = $("#msg");
  if (m) m.textContent = t;
};
// main loop
async function play() {
  try {
    while (!G.over) {
      if (G.places.includes(G.turn)) nextTurn();
      const p = G.pl[G.turn];
      MODE = "roll";
      place();
      msg(`${p.av} ${p.name}’s turn${p.ai ? "…" : " · tap your dice"}`);
      if (p.ai) await W(700);
      else await new Promise((r) => (RES = r));
      MODE = "";
      place();
      const d = await roll();
      let again = G.game == "ludo" ? await ludo(p, d) : await snl(p, d);
      if (G.over) break;
      if (G.places.includes(G.turn) || !again) nextTurn();
      save();
    }
    place();
    finish();
  } catch (e) {
    if (e !== 0) console.error(e);
  }
}
async function roll() {
  const i = G.turn,
    dc = $("#d" + i);
  dc.classList.remove("roll");
  void dc.offsetWidth;
  dc.classList.add("roll");
  const tune = [392, 494, 587, 659, 784, 988];
  for (let k = 0; k < 6; k++) {
    dc.innerHTML = pips((1 + Math.random() * 6) | 0);
    beep(tune[k], 0.07);
    await W(95);
  }
  const d = (1 + Math.random() * 6) | 0;
  DV[i] = d;
  dc.innerHTML = pips(d);
  msg("Rolled a " + d);
  await W(350);
  return d;
}
async function ludo(p, d) {
  if (d == 6 && ++G.sx == 3) {
    msg("Three sixes in a row. Turn lost.");
    await W(900);
    G.sx = 0;
    return false;
  }
  if (d != 6) G.sx = 0;
  const mv = [];
  p.t.forEach((r, i) => {
    if (r == -1 ? d == 6 : r + d <= 56) mv.push(i);
  });
  if (!mv.length) {
    msg("No legal move");
    await W(800);
    return false;
  }
  let ti;
  if (mv.length == 1) ti = mv[0];
  else if (p.ai) ti = aiPick(p, mv, d);
  else {
    OPTS = mv;
    MODE = "pick";
    place();
    msg("Tap a glowing token");
    ti = await new Promise((r) => (RES = r));
    OPTS = [];
  }
  if (p.t[ti] == -1) {
    p.t[ti] = 0;
    place();
    beep(520);
    await W(300);
  } else
    for (let k = 0; k < d; k++) {
      p.t[ti]++;
      place();
      beep(300 + k * 40, 0.06);
      await W(170);
    }
  const r = p.t[ti];
  let cap = false;
  if (r <= 50) {
    const a = (START[p.c] + r) % 52;
    if (!SAFE.has(a))
      G.pl.forEach((q) => {
        if (q != p)
          q.t.forEach((x, j) => {
            if (x >= 0 && x <= 50 && (START[q.c] + x) % 52 == a) {
              q.t[j] = -1;
              cap = true;
            }
          });
      });
    if (cap) {
      beep(120, 0.3);
      msg("💥 Captured! Roll again");
      place();
      await W(600);
    }
  }
  if (p.t.every((x) => x == 56)) {
    placePlayer(G.turn);
  }
  return d == 6 || cap || r == 56;
}
function aiPick(p, mv, d) {
  if (G.diff == "easy") return mv[(Math.random() * mv.length) | 0];
  const opp = [];
  G.pl.forEach((q) => {
    if (q != p)
      q.t.forEach((x) => {
        if (x >= 0 && x <= 50) opp.push((START[q.c] + x) % 52);
      });
  });
  const thr = (a) =>
    a >= 0 && !SAFE.has(a)
      ? opp.filter((o) => {
          const g = (a - o + 52) % 52;
          return g >= 1 && g <= 6;
        }).length
      : 0;
  let best = mv[0],
    bs = -1e9;
  mv.forEach((i) => {
    const r = p.t[i],
      to = r == -1 ? 0 : r + d,
      a = to <= 50 ? (START[p.c] + to) % 52 : -1,
      a0 = r >= 0 && r <= 50 ? (START[p.c] + r) % 52 : -1;
    let sc = to * 0.3 + Math.random() * (G.diff == "hard" ? 2 : 12);
    if (a >= 0 && !SAFE.has(a) && opp.includes(a)) sc += 100;
    if (to == 56) sc += 80;
    if (r == -1) sc += 50;
    if (a < 0 || SAFE.has(a)) sc += 20;
    if (G.diff == "hard") {
      sc -= 35 * thr(a);
      sc += 25 * (thr(a0) > 0 && !thr(a));
      if (to > 50) sc += 15;
    }
    if (sc > bs) {
      bs = sc;
      best = i;
    }
  });
  return best;
}
async function snl(p, d) {
  let to = p.pos + d;
  if (to > 100) {
    if (G.exact) {
      msg("Need exactly " + (100 - p.pos) + " to finish");
      await W(800);
      return false;
    }
    to = 100;
  }
  while (p.pos < to) {
    p.pos++;
    place();
    beep(350 + p.pos * 3, 0.05);
    await W(150);
  }
  if (SL[p.pos]) {
    const up = SL[p.pos] > p.pos;
    msg(up ? "🪜 Ladder! Climbing up" : "🐍 Snake! Sliding down");
    beep(up ? 800 : 150, 0.4);
    await W(350);
    const e = TK[G.pl.indexOf(p)];
    e.classList.add("slide");
    p.pos = SL[p.pos];
    place();
    await W(1000);
    e.classList.remove("slide");
  }
  if (p.pos == 100) {
    placePlayer(G.turn);
    return false;
  }
  return G.six && d == 6;
}
function finish() {
  ST("bb_save", null);
  const L = G.game == "ludo",
    order = G.places.concat(
      G.pl.map((_, i) => i).filter((i) => !G.places.includes(i)),
    ),
    rk = order.map((i) => ({ p: G.pl[i], i })),
    w = G.pl[G.win >= 0 ? G.win : order[0]];
  stats[G.game][0]++;
  if (!w.ai) stats[G.game][1]++;
  ST("bb_stats", stats);
  beep(660, 0.2);
  setTimeout(() => beep(880, 0.3), 200);
  $("#app").classList.remove("is-playing");
  $("#app").innerHTML =
    `<div class=trophy>🏆</div><h1 style="text-align:center">${w.av} ${esc(w.name)} wins!</h1><h2>Final rankings</h2>${rk.map((x, n) => `<div class=rk><b>${["🥇 1st", "🥈 2nd", "🥉 3rd", "4th"][n]}</b> ${x.p.av} ${esc(x.p.name)} <span class=mut style="margin-left:auto">${L ? x.p.t.filter((t) => t == 56).length + " tokens home" : "Square " + x.p.pos}</span></div>`).join("")}
<button class=big onclick="G.pl.forEach(p=>{p.t&&(p.t=[-1,-1,-1,-1]);p.pos!==undefined&&p.t===undefined&&(p.pos=0)});G.turn=0;G.over=0;G.win=-1;G.sx=0;G.places=[];showGame();play()">Play again</button><button class=big style="background:var(--card);color:var(--ink);border:2px solid var(--line)" onclick="home()">Back to home</button>`;
  for (let i = 0; i < 40; i++) {
    const e = document.createElement("div");
    e.className = "cf";
    e.textContent = ["🎉", "✨", "🎊", "⭐"][i % 4];
    e.style.left = Math.random() * 100 + "%";
    e.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    e.style.animationDelay = Math.random() * 1.2 + "s";
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 6500);
  }
}
home();
