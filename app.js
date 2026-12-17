// 도트 점집 · 오늘의 운세
const CFG = window.PF_CONFIG || {};
const $ = (s) => document.querySelector(s);

/* ---------- 날짜 / 난수 ---------- */
const pad = (n) => String(n).padStart(2, "0");
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- 운세 데이터 ---------- */
const RANKS = { 5: "대길", 4: "중길", 3: "소길", 2: "평길", 1: "조심" };
const MSG = {
  5: ["별들이 당신 편이에요. 망설이던 일이 있다면 오늘 시작해 보세요!", "행운 게이지 MAX! 뭘 해도 술술 풀리는 날이에요.", "뜻밖의 좋은 소식이 도착할 예정이에요. 휴대폰을 자주 확인해요."],
  4: ["기분 좋은 바람이 불어와요. 작은 용기가 큰 결과로 돌아와요.", "좋은 사람에게서 힘이 되는 한마디를 듣게 될 거예요.", "계획한 일이 순조롭게 진행돼요. 마무리까지 힘내요!"],
  3: ["평온한 하루예요. 소소한 즐거움을 놓치지 마세요.", "무난하게 흘러가는 날. 간식 하나가 행운 스위치예요.", "큰 변화는 없지만 꾸준함이 빛을 발해요."],
  2: ["서두르면 삐끗할 수 있어요. 한 박자 천천히 가요.", "작은 실수에 너무 신경 쓰지 말아요. 금방 지나가요.", "오늘은 약속보다 휴식이 우선이에요. 따뜻한 차 한 잔 어때요?"],
  1: ["오늘은 몸을 사리는 날! 중요한 결정은 내일로 미뤄요.", "물웅덩이를 조심하세요. 우산과 여유를 챙기면 괜찮아요.", "에너지가 낮은 날이에요. 일찍 자면 내일은 대반전!"],
};
const CATS = [
  { key: "love", name: "연애운", t: [["말 한마디가 오해를 부를 수 있어요. 한 번 더 생각하고 말해요.", "혼자만의 시간이 마음을 정리해 줘요."], ["잔잔하고 편안한 기류예요. 안부 인사를 먼저 건네 봐요.", "익숙한 사람에게서 새로운 매력을 발견해요."], ["설레는 만남의 기운! 거울 한 번 더 보고 나가요.", "마음을 표현하면 좋은 반응이 돌아와요."]] },
  { key: "money", name: "금전운", t: [["충동구매 주의보! 장바구니는 내일 결제해요.", "작은 지출이 새어나가요. 영수증을 챙겨요."], ["들어오고 나가는 게 균형을 이뤄요.", "알뜰한 선택이 빛나는 날이에요."], ["뜻밖의 용돈이나 할인 소식이 있어요.", "투자한 시간이 보상으로 돌아와요."]] },
  { key: "work", name: "학업/일", t: [["집중이 흩어지기 쉬워요. 할 일을 세 개로 줄여요.", "메일은 보내기 전에 한 번 더 확인해요."], ["맡은 일을 차분히 해내는 하루예요.", "동료와 협력하면 속도가 붙어요."], ["아이디어가 샘솟아요. 메모장을 열어 두세요.", "좋은 평가를 받을 수 있는 날이에요."]] },
  { key: "health", name: "건강운", t: [["목과 어깨가 뻐근해요. 스트레칭 필수!", "카페인은 줄이고 물을 더 마셔요."], ["컨디션은 무난해요. 가벼운 산책이 좋아요.", "규칙적인 식사가 힘이 돼요."], ["몸이 가벼운 날! 운동 시작하기 딱 좋아요.", "활력이 넘쳐요. 햇볕을 쬐어 보세요."]] },
];
const COLORS = [["빨강", "#ff4d6d"], ["주황", "#ff9f1c"], ["노랑", "#ffd93d"], ["초록", "#4ade80"], ["하늘", "#5ec8ff"], ["파랑", "#4d7cff"], ["보라", "#a78bfa"], ["분홍", "#ff8fcf"], ["하양", "#f5f5ff"], ["검정", "#2b2b3a"]];
const ITEMS = ["따뜻한 커피", "은색 반지", "이어폰", "노란 포스트잇", "작은 인형", "초콜릿", "손수건", "텀블러", "수첩", "운동화", "비타민", "향초", "동전 지갑", "체크무늬 양말", "민트 사탕"];
const SIGNS = [
  [120, "염소자리"], [219, "물병자리"], [320, "물고기자리"], [420, "양자리"], [521, "황소자리"], [622, "쌍둥이자리"],
  [723, "게자리"], [823, "사자자리"], [924, "처녀자리"], [1024, "천칭자리"], [1123, "전갈자리"], [1222, "사수자리"], [1232, "염소자리"],
];
function zodiac(birth) {
  if (!birth) return null;
  const [, m, d] = birth.split("-").map(Number);
  const v = m * 100 + d;
  return SIGNS.find(([lim]) => v < lim)?.[1] ?? null;
}

function generate(dateStr, nick, birth) {
  const rng = mulberry32(xmur3(`${dateStr}|${nick}|${birth}`)());
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  // 점수 가중치: 1~5
  const w = [8, 17, 30, 28, 17];
  let r = rng() * 100, score = 1;
  for (let i = 0; i < 5; i++) { if ((r -= w[i]) < 0) { score = i + 1; break; } }
  const cats = CATS.map((c) => {
    const lv = Math.min(5, Math.max(1, score + Math.floor(rng() * 3) - 1));
    return { name: c.name, level: lv, text: pick(c.t[lv <= 2 ? 0 : lv === 3 ? 1 : 2]) };
  });
  const [cName, cHex] = pick(COLORS);
  return {
    date: dateStr, score, rank: RANKS[score], msg: pick(MSG[score]), cats,
    color: cName, colorHex: cHex, num: 1 + Math.floor(rng() * 99), item: pick(ITEMS),
    sign: zodiac(birth), nick,
  };
}

/* ---------- 픽셀 아이콘 (SVG) ---------- */
const STAR = ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", ".#...#."];
const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
function icon(grid, color) {
  const rects = [];
  grid.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") rects.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }));
  return `<svg viewBox="0 0 7 ${grid.length}" shape-rendering="crispEdges" fill="${color}" aria-hidden="true">${rects.join("")}</svg>`;
}

/* ---------- 사운드 ---------- */
let AC = null;
let muted = localStorage.getItem("pf:mute") === "1";
function beep(freq, dur = 0.09, type = "square", vol = 0.04, delay = 0) {
  if (muted) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + delay;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const sfxShake = () => [220, 262, 330, 392, 440, 523].forEach((f, i) => beep(f, 0.1, "square", 0.035, i * 0.2));
const sfxReveal = (score) => [523, 659, 784, 1047].slice(0, Math.max(2, score)).forEach((f, i) => beep(f, 0.14, "triangle", 0.06, i * 0.09));

/* ---------- 씬 (캔버스 160x100) ---------- */
const cv = $("#scene");
const ctx = cv.getContext("2d");
const W = 160, H = 100;
const BX = 80, BY = 48, BR = 15; // 수정구슬
let state = "idle"; // idle | shake | done
let shakeStart = 0, flash = 0, doneScore = 0;
const sparks = [];
const stars = Array.from({ length: 36 }, (_, i) => {
  const r = mulberry32(i * 977 + 13);
  return { x: Math.floor(r() * W), y: Math.floor(r() * 46), p: Math.floor(r() * 8), big: r() > 0.85 };
});
const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
function disc(cx, cy, r, c) {
  ctx.fillStyle = c;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.4) ctx.fillRect(cx + x, cy + y, 1, 1);
}

function drawSky(f) {
  const bands = ["#120a2a", "#170d33", "#1d1040", "#24164f", "#2d1b5e", "#38236e"];
  bands.forEach((c, i) => rect(0, i * 9, W, 9, c));
  rect(0, 54, W, 20, "#43297c");
  stars.forEach((s) => {
    const on = (Math.floor(f / 6) + s.p) % 8 !== 0;
    if (!on) return;
    px(s.x, s.y, "#fff7c2");
    if (s.big) { px(s.x - 1, s.y, "#c9b8ff"); px(s.x + 1, s.y, "#c9b8ff"); px(s.x, s.y - 1, "#c9b8ff"); px(s.x, s.y + 1, "#c9b8ff"); }
  });
  disc(131, 16, 8, "#ffeaa0"); disc(134, 14, 7, "#2d1b5e"); // 초승달
  px(128, 20, "#ffd36b"); px(129, 21, "#ffd36b");
  // 먼 언덕 실루엣
  for (let x = 0; x < W; x++) {
    const h = 60 - Math.round(5 + 4 * Math.sin(x / 11) + 3 * Math.sin(x / 5.3));
    rect(x, h, 1, 74 - h, "#1d1040");
  }
  // 집 실루엣
  rect(8, 50, 14, 10, "#150b30"); rect(10, 47, 10, 3, "#150b30"); rect(13, 44, 4, 3, "#150b30");
  px(12, 54, "#ffd93d"); px(17, 54, "#ffd93d");
  rect(138, 52, 12, 8, "#150b30"); rect(140, 49, 8, 3, "#150b30"); px(143, 55, "#ffd93d");
}

function drawTable(f) {
  rect(0, 72, W, 28, "#4a1f7a");
  rect(0, 70, W, 3, "#8a4bbf"); rect(0, 73, W, 1, "#2e1250");
  for (let y = 78; y < 94; y += 8) for (let x = ((y / 8) % 2) * 6; x < W; x += 12) {
    px(x + 3, y, "#e0b030"); px(x + 2, y + 1, "#e0b030"); px(x + 4, y + 1, "#e0b030"); px(x + 3, y + 2, "#e0b030");
  }
  for (let x = 0; x < W; x += 4) { rect(x, 94, 3, 3, "#e0b030"); rect(x + 1, 97, 1, 3, "#b88a1e"); }
  // 수정구슬 받침
  rect(BX - 12, 64, 24, 3, "#c58b2a"); rect(BX - 9, 61, 18, 3, "#e0b030"); rect(BX - 14, 67, 28, 3, "#8a5a18");
}

function drawBall(f, t) {
  let ox = 0, oy = 0;
  if (state === "shake") {
    const k = (t - shakeStart) / 1200;
    const amp = 1 + Math.floor(k * 2);
    ox = Math.round((Math.random() - 0.5) * 2 * amp); oy = Math.round((Math.random() - 0.5) * 2 * amp);
  } else {
    oy = Math.round(Math.sin(t / 420) * 1);
  }
  const cx = BX + ox, cy = BY + oy;
  // 글로우
  const pulse = 0.12 + 0.06 * Math.sin(t / 300) + (state === "shake" ? 0.1 : 0);
  [[BR + 9, 1], [BR + 6, 1.4], [BR + 3, 2]].forEach(([r, m]) => { ctx.globalAlpha = pulse * m; disc(cx, cy, r, "#7be0ff"); });
  ctx.globalAlpha = 1;
  disc(cx, cy, BR, "#0d1b4a");
  disc(cx, cy, BR - 2, "#18307a");
  // 소용돌이 파티클
  const speed = state === "shake" ? 5 : 1.2;
  const cols = ["#5ec8ff", "#ff8fcf", "#ffffff", "#a78bfa", "#ffd93d"];
  for (let i = 0; i < 26; i++) {
    const a = t / 1000 * speed + i * 0.62;
    const rr = (i % 9) * 1.3 + 1.5;
    const x = cx + Math.cos(a * (1 + (i % 3) * 0.2)) * rr, y = cy + Math.sin(a * (1 + (i % 3) * 0.2)) * rr * 0.9;
    px(x, y, cols[i % cols.length]);
  }
  // 하이라이트
  rect(cx - 9, cy - 9, 4, 1, "#e8f6ff"); rect(cx - 10, cy - 8, 1, 3, "#e8f6ff"); px(cx - 8, cy - 7, "#e8f6ff");
  px(cx + 6, cy + 8, "#9ad8ff"); px(cx + 7, cy + 7, "#9ad8ff");
  // 완료 상태: 점수 별
  if (state === "done") {
    const n = doneScore, sx = cx - (n * 4) / 2 + 1;
    for (let i = 0; i < n; i++) {
      const x = Math.round(sx + i * 4), y = cy - 1 + (Math.floor(t / 250 + i) % 2 ? 0 : -1);
      px(x, y, "#ffd93d"); px(x - 1, y + 1, "#ffd93d"); px(x, y + 1, "#fff3a6"); px(x + 1, y + 1, "#ffd93d"); px(x, y + 2, "#ffd93d");
    }
  }
}

function drawCat(f, t) {
  const blink = Math.floor(t / 100) % 40 === 0;
  const tail = Math.floor(t / 400) % 2;
  const x = 20, y = 54;
  // 꼬리
  rect(x + 15, y + 14 - tail, 3, 2, "#e67e22"); rect(x + 17, y + 11 - tail, 2, 4, "#e67e22"); px(x + 18, y + 10 - tail, "#fff");
  // 몸
  rect(x + 1, y + 8, 14, 8, "#f0932b"); rect(x + 3, y + 12, 10, 4, "#ffe0b0");
  rect(x + 1, y + 16, 5, 2, "#d9791a"); rect(x + 10, y + 16, 5, 2, "#d9791a");
  // 머리
  rect(x + 1, y + 1, 14, 9, "#f0932b");
  rect(x + 1, y - 1, 3, 3, "#f0932b"); rect(x + 12, y - 1, 3, 3, "#f0932b");
  px(x + 2, y, "#ff9fc5"); px(x + 13, y, "#ff9fc5");
  // 눈/코/수염
  if (blink) { rect(x + 3, y + 5, 3, 1, "#1a1033"); rect(x + 10, y + 5, 3, 1, "#1a1033"); }
  else { rect(x + 3, y + 4, 3, 3, "#fff7c2"); rect(x + 10, y + 4, 3, 3, "#fff7c2"); rect(x + 4, y + 4, 1, 3, "#1a1033"); rect(x + 11, y + 4, 1, 3, "#1a1033"); }
  px(x + 7, y + 7, "#ff7aa8"); px(x + 8, y + 7, "#ff7aa8");
  px(x + 1, y + 7, "#fff"); px(x - 1, y + 8, "#fff"); px(x + 14, y + 7, "#fff"); px(x + 16, y + 8, "#fff");
  // 마녀 모자
  rect(x - 1, y - 3, 18, 2, "#5b2a86"); rect(x + 2, y - 6, 12, 3, "#7c3fb5"); rect(x + 5, y - 9, 6, 3, "#7c3fb5"); rect(x + 7, y - 11, 3, 2, "#7c3fb5");
  rect(x + 2, y - 4, 12, 1, "#ffd93d");
  if (Math.floor(t / 300) % 2) px(x + 11, y - 8, "#fff7c2");
}

function drawCandle(f, t) {
  const x = 126, y = 56;
  rect(x, y + 4, 6, 10, "#fff3d6"); rect(x + 4, y + 4, 2, 10, "#e8d3a8");
  rect(x - 1, y + 14, 8, 2, "#c58b2a");
  const fl = Math.floor(t / 120) % 3;
  px(x + 3, y + 3, "#333"); rect(x + 2, y + 1 - (fl === 1 ? 1 : 0), 2, 2, "#ffb703"); px(x + 2.5, y - (fl === 1 ? 1 : 0), "#ff6b00");
  px(x + 3, y + 1, "#fff3a6");
  ctx.globalAlpha = 0.12; disc(x + 3, y + 2, 8, "#ffb703"); ctx.globalAlpha = 1;
}

function drawSparks() {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.life--;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    px(s.x, s.y, s.c); if (s.life > 14) px(s.x + 1, s.y, s.c);
  }
}
function burst(n) {
  const cols = ["#ffd93d", "#5ec8ff", "#ff8fcf", "#ffffff", "#a78bfa"];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.4 + Math.random() * 1.6;
    sparks.push({ x: BX, y: BY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life: 24 + Math.random() * 24, c: cols[i % cols.length] });
  }
}

let frame = 0, lastDraw = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - lastDraw < 1000 / 30) return;
  lastDraw = t; frame++;
  ctx.clearRect(0, 0, W, H);
  drawSky(frame);
  drawTable(frame);
  drawCat(frame, t);
  drawCandle(frame, t);
  drawBall(frame, t);
  if (state === "idle" && frame % 18 === 0) sparks.push({ x: BX + (Math.random() - 0.5) * 30, y: BY + 14, vx: 0, vy: -0.4, life: 22, c: "#fff7c2" });
  if (state === "shake" && frame % 2 === 0) burst(2);
  drawSparks();
  if (flash > 0) { ctx.globalAlpha = flash; rect(0, 0, W, H, "#ffffff"); ctx.globalAlpha = 1; flash = Math.max(0, flash - 0.06); }
}
requestAnimationFrame(loop);

/* ---------- Supabase (선택) ---------- */
let sb = null;
async function initSupabase() {
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return null;
  try {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    return createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  } catch (e) { console.warn("Supabase 로드 실패", e); return null; }
}
async function logDraw(res) {
  if (!sb) return;
  const key = `pf:logged:${res.date}`;
  if (localStorage.getItem(key)) return;
  const { error } = await sb.from("fortune_draws").insert({ score: res.score, sign: res.sign });
  if (!error) localStorage.setItem(key, "1"); else console.warn(error.message);
}
async function loadStats() {
  const el = $("#r-stats");
  if (!sb) { el.textContent = "통계 서버에 연결되지 않았어요. (Supabase 미설정)"; return; }
  const { data, error } = await sb.rpc("today_stats");
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) { el.textContent = "통계를 불러오지 못했어요."; return; }
  el.innerHTML = `오늘 <em>${row.total}명</em>이 다녀갔어요 · 평균 운세 <em>★ ${row.avg_score ?? "-"}</em>`;
}

/* ---------- 결과 화면 ---------- */
function render(res) {
  $("#form").hidden = true;
  $("#gowrap").hidden = true;
  const box = $("#result");
  box.hidden = false;
  $("#r-greet").textContent = `${res.nick || "용사"}님의 오늘 (${res.date})`;
  $("#r-rank").textContent = res.rank;
  $("#r-stars").innerHTML = Array.from({ length: 5 }, (_, i) => icon(STAR, i < res.score ? "#ffd93d" : "#3d2c6e")).join("");
  $("#r-msg").textContent = res.msg;
  $("#r-cats").innerHTML = res.cats.map((c) =>
    `<li><span class="name">${c.name}</span><span class="hearts">${Array.from({ length: 5 }, (_, i) => icon(HEART, i < c.level ? "#ff5d8f" : "#3d2c6e")).join("")}</span><span class="txt">${c.text}</span></li>`).join("");
  $("#r-swatch").style.background = res.colorHex;
  $("#r-color").textContent = res.color;
  $("#r-num").textContent = res.num;
  $("#r-item").textContent = res.item;
  $("#r-sign").textContent = res.sign || "생일을 입력하면 알려줘요";
  state = "done"; doneScore = res.score;
  loadStats();
  tickNext();
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}
function tickNext() {
  const el = $("#r-next");
  const upd = () => {
    const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
    const s = Math.max(0, Math.floor((m - n) / 1000));
    el.textContent = `다음 운세까지 ${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)} · 내일 또 만나요!`;
  };
  upd(); setInterval(upd, 1000);
}

/* ---------- 흐름 ---------- */
let busy = false;
function reveal() {
  if (busy || state === "done") return;
  busy = true;
  $("#go").disabled = true;
  $("#hint").textContent = "…운명을 읽는 중…";
  state = "shake"; shakeStart = performance.now();
  sfxShake();
  setTimeout(() => {
    const nick = $("#nick").value.trim(), birth = $("#birth").value;
    const res = generate(todayStr(), nick, birth);
    localStorage.setItem("pf:last", JSON.stringify(res));
    flash = 1; burst(70); sfxReveal(res.score);
    busy = false;
    render(res);
    logDraw(res).then(loadStats);
  }, 1300);
}
cv.addEventListener("pointerdown", reveal);
$("#go").addEventListener("click", reveal);
document.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || e.repeat) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  e.preventDefault();
  reveal();
});

$("#share").addEventListener("click", async () => {
  const r = JSON.parse(localStorage.getItem("pf:last") || "null");
  if (!r) return;
  const text = `[도트 점집] ${r.date} 오늘의 운세: ${r.rank} ${"★".repeat(r.score)}${"☆".repeat(5 - r.score)}\n행운의 색 ${r.color} · 행운의 숫자 ${r.num} · ${r.item}\n${location.origin}${location.pathname}`;
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); $("#share").textContent = "복사했어요!"; setTimeout(() => ($("#share").textContent = "운세 공유하기"), 1500); }
  } catch {}
});

const muteBtn = $("#mute");
muteBtn.classList.toggle("off", muted);
muteBtn.addEventListener("click", () => {
  muted = !muted; localStorage.setItem("pf:mute", muted ? "1" : "0");
  muteBtn.classList.toggle("off", muted); beep(660);
});

(async function boot() {
  if (new URLSearchParams(location.search).has("reset")) {
    localStorage.removeItem("pf:last");
    Object.keys(localStorage).filter((k) => k.startsWith("pf:logged:")).forEach((k) => localStorage.removeItem(k));
  }
  sb = await initSupabase();
  const saved = JSON.parse(localStorage.getItem("pf:last") || "null");
  if (saved && saved.date === todayStr()) render(saved); // 하루 한 번: 오늘 결과 그대로 보여주기
})();
