// ===== 2026 덕질 연말결산: 맥북 바탕화면 =====
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "otaku-2026-recap";

// 부문 10개: 위젯 종류(type), 위치(area: 줄 시작 / 칸 시작 / 줄 끝 / 칸 끝), 색, 빈 칸 기호
// 노래 + 앨범은 애플뮤직 창 하나로 합침 (album은 area 없음 → 창 안에 같이 그려짐)
const CATEGORIES = [
  { id: "fav", name: "올해의 최애", type: "photo", area: "1 / 3 / 4 / 5", color: "#ffc2d1", empty: "♥", hint: "예: 제임스님..!!" },
  { id: "song", name: "올해의 노래", type: "applemusic", area: "1 / 5 / 4 / 8", color: "#ffc9a8", empty: "♪", hint: "곡 제목" },
  { id: "next", name: "2027 최애 예측", type: "weather", area: "1 / 8 / 4 / 9", color: "#a8dcf0", empty: "?", hint: "예: 흐린 뒤 입덕" },
  { id: "album", name: "올해의 앨범", type: "inWindow", area: null, color: "#d3bff5", empty: "◎", hint: "앨범 제목" },
  { id: "off", name: "올해의 오프", type: "cal", area: "4 / 5 / 6 / 6", color: "#ffe08f", empty: "✦", hint: "공연 이름" },
  { id: "photo", name: "올해의 사진", type: "photo", area: "3 / 1 / 6 / 3", color: "#a8e6c4", empty: "▣", hint: "한줄 코멘트" },
  { id: "fancam", name: "올해의 직캠", type: "video", area: "4 / 3 / 6 / 5", color: "#b5c4f7", empty: "▶", hint: "직캠 제목" },
  { id: "spend", name: "올해의 소비", noPhoto: true, type: "battery", area: "4 / 6 / 5 / 7", color: "#ffb3b3", empty: "₩", hint: "예: ₩1,240,000" },
  { id: "goods", name: "올해의 굿즈", type: "photo", area: "5 / 6 / 6 / 7", color: "#d9ef9a", empty: "★", hint: "굿즈 이름" },
  { id: "tea", name: "올해의 떡밥", type: "memo", area: "4 / 7 / 6 / 9", color: "#fff3a6", empty: "!", hint: "예: 입대 발표" },
];

// 배경화면: 깔끔한 그라데이션 (마지막 하나는 다크)
const WALLPAPERS = [
  "radial-gradient(circle at 15% 20%, #eef4ff 0%, rgba(238, 244, 255, 0) 45%), radial-gradient(circle at 85% 85%, #86aeea 0%, rgba(134, 174, 234, 0) 55%), linear-gradient(160deg, #d3e3fb 0%, #a8c5ef 100%)",
  "radial-gradient(circle at 15% 20%, #fff0f4 0%, rgba(255, 240, 244, 0) 45%), radial-gradient(circle at 85% 85%, #ef9fb8 0%, rgba(239, 159, 184, 0) 55%), linear-gradient(160deg, #fcdbe5 0%, #f2b9cc 100%)",
  "radial-gradient(circle at 15% 20%, #f4efff 0%, rgba(244, 239, 255, 0) 45%), radial-gradient(circle at 85% 85%, #aa96e6 0%, rgba(170, 150, 230, 0) 55%), linear-gradient(160deg, #e2d8fb 0%, #c3b2f0 100%)",
  "radial-gradient(circle at 15% 20%, #effcf6 0%, rgba(239, 252, 246, 0) 45%), radial-gradient(circle at 85% 85%, #8fd0b5 0%, rgba(143, 208, 181, 0) 55%), linear-gradient(160deg, #d7f2e6 0%, #acdfca 100%)",
  "radial-gradient(circle at 15% 20%, #fff8ef 0%, rgba(255, 248, 239, 0) 45%), radial-gradient(circle at 85% 85%, #ebbd8f 0%, rgba(235, 189, 143, 0) 55%), linear-gradient(160deg, #fbe9d6 0%, #f2d0ad 100%)",
  "radial-gradient(circle at 20% 15%, #3f4f84 0%, rgba(63, 79, 132, 0) 50%), radial-gradient(circle at 85% 90%, #4a3570 0%, rgba(74, 53, 112, 0) 55%), linear-gradient(160deg, #20264a 0%, #111428 100%)",
  // 옛날 버전에서 살린 것: 하늘색, 연두, 다크보라
  "linear-gradient(135deg, #7fbdf0 0%, #a9d6f5 55%, #d6eefb 100%)",
  "linear-gradient(135deg, #b8dcb0 0%, #dcebc0 55%, #f3efc8 100%)",
  "linear-gradient(135deg, #1d1d2b 0%, #34294f 55%, #4e3a6e 100%)",
];

// 사진 안 넣었을 때 프사 (회색 프사 모양)
const DEFAULT_ME =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 100 100"><rect width="100" height="100" fill="#d6d6d6"/><circle cx="50" cy="41" r="20" fill="#fff"/><ellipse cx="50" cy="96" rx="33" ry="27" fill="#fff"/></svg>`
  );

// ----- 저장된 내용 불러오기 -----
function emptyState() {
  return { me: { photo: null, nick: "", quote: "", handle: "" }, cats: {}, wall: 0 };
}
let state = emptyState();
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved) state = { ...emptyState(), ...saved, me: { ...emptyState().me, ...saved.me } };
} catch {}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast("저장 공간이 꽉 찼어. 사진을 조금 줄여줘");
  }
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// 사진 줄이기 (긴 쪽 maxSize, 비율 유지) → 위젯에선 cover로 꽉 채워 보여줌
function shrinkImage(file, maxSize) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const r = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * r);
        canvas.height = Math.round(img.height * r);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// 사진 칸: 사진 있으면 꽉 채우고, 없으면 색 + 기호
function photoFill(cat, data) {
  if (data.photo) {
    const bg = el("div", "photo-bg");
    bg.style.backgroundImage = `url("${data.photo}")`;
    return bg;
  }
  const empty = el("div", "empty-bg", cat.empty);
  empty.style.setProperty("--c", cat.color);
  return empty;
}

// ----- 위젯 만들기 -----
function makeWidget(cat) {
  const data = state.cats[cat.id] || {};
  const cap = data.caption || "";
  const w = el("div", `w w-${cat.type}`);
  w.style.gridArea = cat.area;
  w.style.setProperty("--c", cat.color);
  w.dataset.cat = cat.id; // 누르면 이 부문 편집

  if (cat.type === "photo") {
    w.append(photoFill(cat, data), el("span", "chip", cat.name), el("div", "cap", cap));
  }

  // 애플뮤직 창: 위 재생바 = 올해의 노래, 앨범 화면 = 올해의 앨범
  if (cat.type === "applemusic") {
    const albumCat = CATEGORIES.find((c) => c.id === "album");
    const album = state.cats.album || {};
    const songTitle = cap || "올해의 노래";

    // 상단 툴바: 신호등 버튼 + 재생 버튼 + 지금 재생 중 화면
    const bar = el("div", "am-bar");
    const lights = el("div", "am-lights");
    lights.append(el("i", "r"), el("i", "y"), el("i", "g"));
    const lcd = el("div", "am-lcd");
    const mini = el("div", "am-mini");
    // 노래 사진 없으면 앨범 사진으로
    mini.append(data.photo || !album.photo ? photoFill(cat, data) : photoFill(albumCat, album));
    const lcdInfo = el("div", "am-lcd-info");
    const prog = el("div", "am-prog");
    prog.append(el("i"));
    lcdInfo.append(el("p", "am-lcd-title", songTitle), el("p", "am-lcd-sub", cat.name), prog);
    lcd.append(mini, lcdInfo);
    bar.append(lights, el("div", "am-ctrl", "⏮⏸⏭"), lcd);

    // 왼쪽 사이드바
    const side = el("div", "am-side");
    side.append(el("p", "am-side-h", "Apple Music"));
    ["지금 듣기", "둘러보기", "라디오"].forEach((t) => side.append(el("p", "am-side-item", t)));
    side.append(el("p", "am-side-h", "보관함"));
    ["최근 추가", "아티스트"].forEach((t) => side.append(el("p", "am-side-item", t)));
    side.append(el("p", "am-side-item on", "2026 결산"));

    // 앨범 화면
    const main = el("div", "am-main");
    const head = el("div", "am-head");
    const cover = el("div", "am-cover");
    cover.append(photoFill(albumCat, album));
    const meta = el("div", "am-meta");
    const btns = el("div", "am-btns");
    btns.append(el("span", "", "▶ 재생"), el("span", "", "⇄ 셔플"));
    meta.append(
      el("p", "am-kicker", albumCat.name),
      el("p", "am-album", album.caption || "앨범 제목"),
      el("p", "am-year", "2026 · 무한 반복"),
      btns
    );
    head.append(cover, meta);
    head.dataset.cat = "album"; // 앨범 부분 누르면 앨범 편집

    // 트랙 목록: 2번 줄이 지금 재생 중인 올해의 노래
    const tracks = el("ol", "am-tracks");
    [["1", "3:12", 58], ["♫", "", 0], ["3", "3:31", 44], ["4", "2:47", 66], ["5", "3:05", 50], ["6", "3:44", 38]].forEach(([no, time, width]) => {
      const li = el("li");
      li.append(el("span", "no", no));
      if (no === "♫") {
        li.className = "on";
        li.append(el("span", "tt", songTitle), el("span", "time", "♥"));
      } else {
        const ghost = el("span", "am-ghost");
        const line = el("i");
        line.style.width = width + "%";
        ghost.append(line);
        li.append(ghost, el("span", "time", time));
      }
      tracks.append(li);
    });
    main.append(head, tracks);

    const body = el("div", "am-body");
    body.append(side, main);
    w.append(bar, body);
  }

  // 캘린더 위젯: 사진 + 그 달 달력 + 공연 날짜 빨간 동그라미
  if (cat.type === "cal") {
    const picked = Boolean(data.date);
    const today = new Date();
    const [y, m, d] = picked
      ? data.date.split("-").map(Number)
      : [today.getFullYear(), today.getMonth() + 1, today.getDate()];
    const photo = el("div", "cal-photo");
    photo.append(photoFill(cat, data));

    const head = el("div", "cal-head");
    head.append(el("p", "cal-month", `${m}월`), el("p", "cal-kicker", cat.name));

    const grid = el("div", "cal-grid");
    ["일", "월", "화", "수", "목", "금", "토"].forEach((t) => grid.append(el("span", "cal-dow", t)));
    const first = new Date(y, m - 1, 1).getDay();
    const days = new Date(y, m, 0).getDate();
    for (let i = 0; i < first; i++) grid.append(el("span"));
    for (let day = 1; day <= days; day++) {
      const cell = el("span", "cal-day");
      const num = el("b", day === d ? (picked ? "pick" : "today") : "", String(day));
      cell.append(num);
      grid.append(cell);
    }

    const ev = el("div", "cal-event");
    ev.append(el("i"), el("span", "", cap || "공연 이름"));
    w.append(photo, head, grid, ev);
  }

  // 날씨 위젯: 2027 최애 예보
  if (cat.type === "weather") {
    const place = el("p", "wx-place", "2027 최애 ");
    place.append(el("span", "wx-arrow", "➤"));
    const photo = el("div", "wx-photo");
    photo.append(data.photo ? photoFill(cat, data) : el("div", "empty-bg", "?"));
    const list = el("div", "wx-list");
    [["1월", "☁", "흐림"], ["4월", "☁", "흐림"], ["7월", "☼", "갬"], ["10월", "☀", "맑음"], ["12월", "♥", "입덕"]].forEach(([mo, icon, txt]) => {
      const row = el("div", mo === "12월" ? "love" : "");
      row.append(el("span", "", mo), el("b", "", icon), el("span", "", txt));
      list.append(row);
    });
    w.append(
      place,
      el("p", "wx-temp", "100°"),
      el("p", "wx-cond", "☁ " + (cap || "흐린 뒤 입덕")),
      el("p", "wx-hilo", "최고:∞° 최저:100°"),
      photo,
      list
    );
  }

  if (cat.type === "video") {
    const bar = el("div", "vbar");
    bar.append(el("i"));
    w.classList.add("w-photo");
    w.append(photoFill(cat, data), el("span", "chip", cat.name), el("div", "play", "▶"), bar, el("div", "cap", cap));
  }

  // 배터리 위젯: 통장 잔고 링
  if (cat.type === "battery") {
    w.classList.add("dark");
    const pct = 3;
    const C = 2 * Math.PI * 24;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="5.5"/><circle cx="30" cy="30" r="24" fill="none" stroke="#ff453a" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="${(C * pct) / 100} ${C}" transform="rotate(-90 30 30)"/></svg>`;
    const ring = el("div", "batt-ring");
    const img = el("img");
    img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
    img.alt = "";
    ring.append(img, el("span", "batt-icon", "₩"));
    const info = el("div", "batt-info");
    info.append(el("p", "w-label", "통장 잔고"), el("p", "batt-pct", pct + "%"));
    const top = el("div", "batt-top");
    top.append(ring, info);
    w.append(top, el("p", "batt-cap", cap || "₩???"));
  }

  if (cat.type === "memo") {
    const photo = el("div", "memo-photo");
    const inner = el("div", "inner");
    inner.append(photoFill(cat, data));
    photo.append(inner);
    w.append(
      el("p", "w-label", "📌 " + cat.name),
      el("p", cap ? "memo-text" : "memo-text empty", cap || "올해의 떡밥을 적어줘"),
      el("div", "memo-tape"),
      photo,
      el("div", "memo-lines")
    );
  }
  return w;
}

function makeProfile() {
  const w = el("div", "w dark w-profile");
  w.style.gridArea = "1 / 1 / 3 / 3";
  w.dataset.cat = "me";
  const top = el("div", "prof-top");
  const avatar = el("div", "prof-avatar");
  avatar.style.backgroundImage = `url("${state.me.photo || DEFAULT_ME}")`;
  const names = el("div");
  names.append(el("p", "prof-nick", state.me.nick || "닉네임"), el("p", "prof-handle", state.me.handle || "@"));
  top.append(avatar, names);

  // 옛날 인스타 프로필 숫자처럼
  const filled = CATEGORIES.filter((c) => state.cats[c.id]?.photo || state.cats[c.id]?.caption).length;
  const stats = el("div", "prof-stats");
  [[filled, "기록"], ["∞", "사랑"], [1, "최애"]].forEach(([n, label]) => {
    const box = el("div");
    box.append(el("b", "", n), el("span", "", label));
    stats.append(box);
  });
  w.append(top, stats, el("p", "prof-quote", state.me.quote ? `“${state.me.quote}”` : "“올해 한마디”"));
  return w;
}

// ----- 메뉴바 (실제 맥북 상단처럼) -----
const MENU_LEFT = ["Finder", "파일", "편집", "노래", "보기", "제어기", "계정", "윈도우", "도움말"];
const DARK_WALLS = [5, 8]; // 어두운 배경화면 → 메뉴바 글씨/아이콘 흰색

// 아이콘은 SVG 이미지로 (html2canvas에서도 그대로 찍힘)
function menuIcon(name, c, bg) {
  const s = `fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
  const paths = {
    capture: `<rect x="3" y="6" width="15" height="13" rx="2.5" ${s}/><path d="M19.5 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="${c}"/>`,
    updown: `<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" ${s}/>`,
    buds: `<circle cx="7.5" cy="8" r="3.3" fill="${c}"/><path d="M8.3 10v9" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="16.5" cy="8" r="3.3" fill="${c}"/><path d="M15.7 10v9" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`,
    play: `<circle cx="12" cy="12" r="9" ${s}/><path d="M10 8.2v7.6l6-3.8z" fill="${c}"/>`,
    moon: `<path d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z" fill="${c}"/>`,
    wifi: `<path d="M2.5 9.2a14 14 0 0 1 19 0M5.8 12.6a9.2 9.2 0 0 1 12.4 0M9.1 16a4.4 4.4 0 0 1 5.8 0" ${s}/><circle cx="12" cy="19.2" r="1.5" fill="${c}"/>`,
    search: `<circle cx="10.5" cy="10.5" r="6" ${s}/><path d="M15 15l5 5" ${s}/>`,
    control: `<rect x="3" y="4" width="18" height="7" rx="3.5" ${s}/><circle cx="6.8" cy="7.5" r="2" fill="${c}"/><rect x="3" y="13" width="18" height="7" rx="3.5" ${s}/><circle cx="17.2" cy="16.5" r="2" fill="${c}"/>`,
  };
  let svg;
  if (name === "battery") {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="48" viewBox="0 0 28 24"><rect x="1.5" y="6.5" width="22" height="11" rx="3" fill="none" stroke="${c}" stroke-opacity="0.55" stroke-width="1.2"/><rect x="3.2" y="8.2" width="18.6" height="7.6" rx="1.6" fill="${c}"/><rect x="24.6" y="10" width="1.8" height="4" rx="0.9" fill="${c}" fill-opacity="0.55"/><path d="M13.6 6.8l-4.3 5.7h3l-1.5 4.7 4.6-6h-3.1z" fill="${bg}" stroke="${bg}" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">${paths[name]}</svg>`;
  }
  const img = el("img", "mb-ico" + (name === "battery" ? " wide" : ""));
  img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  img.alt = "";
  return img;
}

// 만드는 지금 시간: 11월 28일 (토) 오후 4:58
function nowText() {
  const n = new Date();
  const h = n.getHours();
  const time = `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${String(n.getMinutes()).padStart(2, "0")}`;
  return `${n.getMonth() + 1}월 ${n.getDate()}일 (${"일월화수목금토"[n.getDay()]}) ${time}`;
}

function renderMenubar() {
  const dark = DARK_WALLS.includes(state.wall);
  const c = dark ? "#ffffff" : "#1d1d1f";
  const bg = dark ? "#1d1d1f" : "#ffffff";
  const bar = $("menubar");
  bar.innerHTML = "";
  bar.classList.toggle("on-dark", dark);

  const left = el("div", "menu-left");
  MENU_LEFT.forEach((t, i) => left.append(el(i === 0 ? "b" : "span", "", t)));

  const right = el("div", "menu-right");
  ["capture", "updown", "buds", "play", "moon"].forEach((n) => right.append(menuIcon(n, c, bg)));
  right.append(el("span", "mb-ime", "한"));
  ["wifi", "battery", "search", "control"].forEach((n) => right.append(menuIcon(n, c, bg)));
  right.append(el("span", "mb-clock", nowText()));
  bar.append(left, right);
}

// 1분마다 시계 갱신 (바뀌면 저장용 이미지도 다시 만듦)
setInterval(() => {
  const clock = document.querySelector(".mb-clock");
  const t = nowText();
  if (clock && clock.textContent !== t) {
    clock.textContent = t;
    scheduleImage();
  }
}, 10000);

function renderCard() {
  $("card").style.setProperty("--wall", WALLPAPERS[state.wall] || WALLPAPERS[0]);
  renderMenubar();
  const widgets = $("widgets");
  widgets.innerHTML = "";
  widgets.append(makeProfile(), ...CATEGORIES.filter((c) => c.area).map(makeWidget));

  renderDock();

  document.querySelectorAll(".swatches button").forEach((b, i) => b.classList.toggle("on", i === state.wall));
  scheduleImage();
}

// ----- 독 -----
// icons 폴더에 아이콘 이미지를 넣으면 그걸 쓰고, 하나도 없으면 부문 사진을 앱 아이콘처럼 보여줌
const DOCK_ICONS = [
  "finder", "safari", "messages", "photos", "facetime", "notes",
  "music", "pages", "appstore", "youtube", "chrome", "kakaotalk",
];
let dockIcons = []; // 실제로 불러와진 아이콘 주소

function loadDockIcons() {
  return Promise.all(
    DOCK_ICONS.map(
      (name) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img.src);
          img.onerror = () => resolve(null); // 파일 없으면 건너뛰기
          img.src = `icons/${name}.png`;
        })
    )
  ).then((list) => {
    dockIcons = list.filter(Boolean);
    renderDock();
    scheduleImage();
  });
}

function renderDock() {
  const dock = $("dock");
  dock.innerHTML = "";
  if (dockIcons.length) {
    dockIcons.forEach((src) => {
      const img = el("img", "dock-app");
      img.src = src;
      img.alt = "";
      dock.append(img);
    });
    return;
  }
  CATEGORIES.forEach((c, i) => {
    if (i === 5) dock.append(el("div", "dock-sep"));
    const icon = el("div", "dock-icon");
    icon.dataset.cat = c.id;
    icon.append(photoFill(c, state.cats[c.id] || {}));
    dock.append(icon);
  });
}

// ----- 배경화면 고르기 -----
function buildInputs() {
  WALLPAPERS.forEach((wall, i) => {
    const b = el("button");
    b.type = "button";
    b.style.background = wall;
    b.setAttribute("aria-label", `배경화면 ${i + 1}`);
    b.addEventListener("click", () => {
      state.wall = i;
      persist();
      renderCard();
    });
    $("swatches").append(b);
  });

  // 위젯(이나 독 아이콘) 누르면 편집 창
  const onPick = (e) => {
    const target = e.target.closest("[data-cat]");
    if (target) openSheet(target.dataset.cat);
  };
  $("widgets").addEventListener("click", onPick);
  $("dock").addEventListener("click", onPick);

  $("sheetDone").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", (e) => {
    if (e.target === $("sheet")) closeSheet(); // 바깥 누르면 닫기
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
  });
}

// ----- 위젯 편집 창 -----
const CAP_LABELS = {
  fav: "한줄 코멘트", song: "곡 제목", next: "예보 한마디", album: "앨범 제목", off: "공연 이름",
  photo: "한줄 코멘트", fancam: "직캠 제목", spend: "쓴 돈", goods: "굿즈 이름", tea: "떡밥 한줄",
};

function setCat(id, patch) {
  state.cats[id] = { ...state.cats[id], ...patch };
  persist();
  renderCard();
}
function setMe(patch) {
  state.me = { ...state.me, ...patch };
  persist();
  renderCard();
}

function openSheet(id) {
  const body = $("sheetBody");
  body.innerHTML = "";
  if (id === "me") buildMeSheet(body);
  else buildCatSheet(body, CATEGORIES.find((c) => c.id === id));
  $("sheet").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSheet() {
  $("sheet").classList.remove("open");
  document.body.style.overflow = "";
}

// 사진 칸: 미리보기 + 고르기 / 지우기
function photoRow({ current, color, symbol, fallback, round, maxSize, save }) {
  const row = el("div", "sheet-photo");
  const thumb = el("div", "sheet-thumb" + (round ? " round" : ""));
  const paint = (src) => {
    const img = src || fallback;
    thumb.style.backgroundImage = img ? `url("${img}")` : "none";
    thumb.style.backgroundColor = color;
    thumb.textContent = img ? "" : symbol;
  };
  paint(current);

  const btns = el("div", "sheet-photo-btns");
  const pick = el("label", "sheet-btn", current ? "사진 바꾸기" : "사진 고르기");
  const file = el("input");
  file.type = "file";
  file.accept = "image/*";
  file.hidden = true;
  pick.append(file);
  const clear = el("button", "sheet-btn ghost", "사진 지우기");
  clear.type = "button";
  clear.hidden = !current;

  file.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const src = await shrinkImage(f, maxSize);
    save(src);
    paint(src);
    pick.firstChild.textContent = "사진 바꾸기";
    clear.hidden = false;
    file.value = "";
  });
  clear.addEventListener("click", () => {
    save(null);
    paint(null);
    pick.firstChild.textContent = "사진 고르기";
    clear.hidden = true;
  });
  btns.append(pick, clear);
  row.append(thumb, btns);
  return row;
}

// 글 입력 칸
function field(label, value, { placeholder = "", max = 0, type = "text", onInput }) {
  const wrap = el("label", "sheet-field");
  wrap.append(el("span", "", label));
  const input = el("input");
  input.type = type;
  input.value = value || "";
  input.placeholder = placeholder;
  if (max) input.maxLength = max;
  if (type === "date") {
    input.min = "2026-01-01";
    input.max = "2026-12-31";
  }
  input.addEventListener("input", (e) => onInput(e.target.value));
  wrap.append(input);
  return wrap;
}

function buildCatSheet(body, c) {
  const data = state.cats[c.id] || {};
  $("sheetTitle").textContent = c.name;
  if (!c.noPhoto) {
    body.append(
      photoRow({ current: data.photo, color: c.color, symbol: c.empty, maxSize: 600, save: (src) => setCat(c.id, { photo: src }) })
    );
  }
  body.append(field(CAP_LABELS[c.id], data.caption, { placeholder: c.hint, max: 16, onInput: (v) => setCat(c.id, { caption: v }) }));
  if (c.id === "off") {
    body.append(field("공연 날짜", data.date, { type: "date", onInput: (v) => setCat(c.id, { date: v }) }));
  }
}

function buildMeSheet(body) {
  $("sheetTitle").textContent = "내 프로필";
  body.append(
    photoRow({ current: state.me.photo, color: "#d6d6d6", symbol: "", fallback: DEFAULT_ME, round: true, maxSize: 300, save: (src) => setMe({ photo: src }) }),
    field("닉네임", state.me.nick, { placeholder: "닉네임", max: 12, onInput: (v) => setMe({ nick: v }) }),
    field("트위터 아이디", state.me.handle, { placeholder: "예: @puppycollecto", max: 20, onInput: (v) => setMe({ handle: v }) }),
    field("올해 한마디", state.me.quote, { placeholder: "올해 한마디", max: 20, onInput: (v) => setMe({ quote: v }) })
  );
}

// ----- 미리보기를 화면 폭에 맞게 줄이기 -----
function fitPreview() {
  const scale = $("preview").clientWidth / 1280;
  $("scaler").style.transform = `scale(${scale})`;
  $("preview").style.height = `${800 * scale}px`;
}
window.addEventListener("resize", fitPreview);

// ----- 이미지로 저장 -----
// 폰에서는 공유 창을 바로 띄워야 해서, 내용이 바뀔 때마다 미리 이미지를 만들어둠
let imagePromise = null;
let imageTimer = null;
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

function makeImage() {
  return (async () => {
    await document.fonts.ready;
    const canvas = await html2canvas($("card"), {
      scale: 2,
      backgroundColor: null,
      logging: false,
      onclone: (doc) => (doc.getElementById("scaler").style.transform = "none"), // 줄이기 전 원래 크기로 찍기
    });
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  })();
}

function scheduleImage() {
  imagePromise = null;
  clearTimeout(imageTimer);
  imageTimer = setTimeout(() => {
    imagePromise = makeImage();
    imagePromise.catch(() => (imagePromise = null));
  }, 800);
}

$("saveBtn").addEventListener("click", async () => {
  let blob;
  try {
    blob = await (imagePromise || (imagePromise = makeImage()));
  } catch (e) {
    console.error(e);
    imagePromise = null;
    toast("이미지를 못 만들었어, 한 번 더 눌러줘");
    return;
  }
  const fileName = `2026_덕질연말결산${state.me.nick ? "_" + state.me.nick : ""}.png`;
  const file = new File([blob], fileName, { type: "image/png" });

  // 폰: 공유 창 → "이미지 저장" 누르면 사진첩에 저장됨
  if (isMobile && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name !== "AbortError") toast("저장 창을 못 열었어, 한 번 더 눌러줘");
    }
    return;
  }

  // 컴퓨터: 바로 다운로드
  const link = document.createElement("a");
  link.download = fileName;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  toast("이미지 저장 완료!");
});

$("resetBtn").addEventListener("click", () => {
  if (!confirm("입력한 내용을 전부 지울까?")) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  location.reload();
});

// ----- 시작 -----
buildInputs();
renderCard();
loadDockIcons();
fitPreview();
document.fonts.ready.then(fitPreview);
