// ===== 2026 덕질 연말결산: 맥북 바탕화면 =====
const $ = (id) => document.getElementById(id);

// ----- 버전 고르기: 주소가 /sports 면 스포츠 버전, 아니면 덕질 버전 -----
const MODE =
  location.pathname.replace(/\/+$/, "").endsWith("/sports") || new URLSearchParams(location.search).get("mode") === "sports"
    ? "sports"
    : "otaku";
const STORAGE_KEY = MODE === "sports" ? "sports-2026-recap" : "otaku-2026-recap"; // 버전마다 입력 내용 따로 저장

// 부문 9개: 위젯 종류(type), 위치(area: 줄 시작 / 칸 시작 / 줄 끝 / 칸 끝), 색, 빈 칸 기호
// 앨범 = 애플뮤직 창(앨범 + 최애 수록곡), 노래 = 작은 Now Playing 위젯
const OTAKU_CATEGORIES = [
  { id: "fav", name: "올해의 최애", type: "photo", area: "1 / 3 / 4 / 5", color: "#ffc2d1", empty: "♥", hint: "올해의 최애" },
  { id: "song", name: "올해의 노래", type: "nowplaying", area: "4 / 7 / 5 / 8", color: "#ffc9a8", empty: "♪", hint: "올해의 노래" },
  { id: "next", name: "2027 최애 예측", type: "photo", area: "1 / 8 / 4 / 9", color: "#a8dcf0", empty: "?", hint: "내년의 최애" },
  { id: "album", name: "올해의 앨범", type: "applemusic", area: "1 / 5 / 4 / 8", color: "#d3bff5", empty: "◎", hint: "올해의 앨범" },
  { id: "off", name: "올해의 오프", type: "cal", area: "4 / 6 / 6 / 7", color: "#ffe08f", empty: "✦", hint: "올해의 오프" },
  { id: "photo", name: "올해의 사진", type: "photo", area: "3 / 1 / 6 / 3", color: "#a8e6c4", empty: "▣", hint: "올해의 사진" },
  { id: "fancam", name: "올해의 직캠", type: "video", area: "4 / 3 / 6 / 6", color: "#b5c4f7", empty: "▶"},
  { id: "goods", name: "올해의 굿즈", type: "photo", area: "5 / 7 / 6 / 8", color: "#d9ef9a", empty: "★" },
  { id: "tea", name: "2026 최고의 순간", noCaption: true, type: "memo", area: "4 / 8 / 6 / 9", color: "#fff3a6", empty: "!" },
];

// 스포츠 버전: 위젯 모양·위치는 그대로, 이름이랑 힌트만 바꿈
const SPORTS_LABELS = {
  fav: { name: "올해의 최애 선수", hint: "선수 이름" },
  song: { name: "올해의 응원가", hint: "선수 이름" },
  next: { name: "2027 기대주", hint: "한줄 코멘트" },
  album: { name: "올해의 팀 응원가", hint: "플리 제목" },
  off: { name: "올해의 직관", hint: "" },
  photo: { name: "올해의 직관 사진", hint: "한줄 코멘트" },
  fancam: { name: "올해의 명장면", hint: "명장면 한줄" },
  goods: { name: "올해의 굿즈", hint: "굿즈 이름" },
  tea: { name: "2026 최고의 경기" },
};
const CATEGORIES = MODE === "sports" ? OTAKU_CATEGORIES.map((c) => ({ ...c, ...SPORTS_LABELS[c.id] })) : OTAKU_CATEGORIES;

// 버전마다 다른 문구 (덕질 쪽은 지금 쓰던 그대로)
const TEXT = {
  otaku: {
    title: "2026 덕질 연말결산 💕", file: "덕질연말결산",
    songTitle: "곡 제목", songArtist: "가수", songArtistLabel: "가수", songArtistHint: "가수 이름",
    albumTitle: "앨범 제목", albumArtist: "아티스트 이름", albumArtistLabel: "아티스트", favTrackLabel: "최애 수록곡",
    offEvent: "공연 이름", offDateLabel: "공연 날짜",
    statLabel: "최애", statField: "최애 수",
    otherLabel: "스포츠 결산 하러 가기", otherHref: "/sports?v=2",
  },
  sports: {
    title: "🏆 2026 스포츠 연말결산 🏆", file: "스포츠연말결산",
    songTitle: "선수 응원가", songArtist: "팀 이름", songArtistLabel: "팀 이름", songArtistHint: "팀 이름",
    albumTitle: "팀 이름", albumArtist: "팀 이름", albumArtistLabel: "팀", favTrackLabel: "최애 응원가",
    offEvent: "경기", offDateLabel: "경기 날짜",
    statLabel: "직관", statField: "직관 횟수",
    otherLabel: "덕질 결산 하러 가기", otherHref: "/",
  },
}[MODE];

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
  // 요청 들어온 색: 빨강, 노랑, 하양 (1~6번이랑 같은 스타일)
  "radial-gradient(circle at 15% 20%, #fff0ee 0%, rgba(255, 240, 238, 0) 45%), radial-gradient(circle at 85% 85%, #f27b78 0%, rgba(242, 123, 120, 0) 55%), linear-gradient(160deg, #fdd5d1 0%, #f4a3a0 100%)",
  "radial-gradient(circle at 15% 20%, #fffdf0 0%, rgba(255, 253, 240, 0) 45%), radial-gradient(circle at 85% 85%, #f3cf5f 0%, rgba(243, 207, 95, 0) 55%), linear-gradient(160deg, #fdf3c8 0%, #f6dd8c 100%)",
  "radial-gradient(circle at 15% 20%, #ffffff 0%, rgba(255, 255, 255, 0) 45%), radial-gradient(circle at 85% 85%, #dcdde3 0%, rgba(220, 221, 227, 0) 55%), linear-gradient(160deg, #fafafb 0%, #e9eaee 100%)",
  // 검정: 거의 새까맣고 오른쪽 아래 끝만 살짝 희게
  "radial-gradient(circle at 100% 100%, #a3a3aa 0%, rgba(163, 163, 170, 0.35) 18%, rgba(163, 163, 170, 0) 42%), linear-gradient(160deg, #09090b 0%, #121215 70%, #1c1c20 100%)",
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

let toastTimer = null;
function toast(msg, ms = 1800) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// 큰 칸은 사진을 더 크게(1000px) 저장해야 저장 이미지(2배 크기)에서 안 흐려짐. 작은 칸은 600px로 충분 (저장 공간 아끼기)
const BIG_PHOTO = ["fav", "photo", "fancam", "next", "album"];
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

// 사진 칸: 사진 있으면 꽉 채우고, 없으면 반투명 + "+" (독은 부문 기호)
function photoFill(cat, data, symbol = "+") {
  if (data.photo) return photoBg(data.photo, data.pos);
  return el("div", "empty-bg", symbol);
}
// 사진 칸: 위치(x, y: 0~100%)·확대(z: 1~2배)는 사용자가 편집 창에서 맞춘 값
function photoBg(src, pos) {
  const bg = el("div", "photo-bg");
  bg.style.backgroundImage = `url("${src}")`;
  applyPos(bg, pos);
  return bg;
}
function applyPos(node, pos) {
  const { x = 50, y = 50, z = 1 } = pos || {};
  node.style.backgroundPosition = `${x}% ${y}%`;
  node.style.transformOrigin = `${x}% ${y}%`;
  node.style.transform = z > 1 ? `scale(${z})` : "";
  Object.assign(node.dataset, { x, y, z }); // 저장 이미지 만들 때 씀
}

// ----- 코드로 그린 아이콘 (SVG) -----
// 아이폰 사파리 + html2canvas에서 SVG 그림이 잘려 찍히는 문제가 있어서,
// 1) 그림 크기를 화면에 보이는 크기와 똑같이 만들고  2) 바로 PNG 이미지로 바꿔서 넣음
const iconCache = {}; // 같은 그림은 한 번만 변환
function svgIcon(inner, vbW, vbH, w, h, className) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vbW} ${vbH}">${inner}</svg>`;
  const img = el("img", className);
  img.alt = "";
  img.width = w;
  img.height = h;
  if (iconCache[svg]) {
    img.src = iconCache[svg];
    return img;
  }
  const svgSrc = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  img.src = svgSrc;
  // PNG로 변환 (3배 크기로 그려서 선명하게)
  const tmp = new Image();
  tmp.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = w * 3;
      c.height = h * 3;
      c.getContext("2d").drawImage(tmp, 0, 0, c.width, c.height);
      iconCache[svg] = c.toDataURL("image/png");
      img.src = iconCache[svg];
    } catch {
      iconCache[svg] = svgSrc; // 변환 못 하면 SVG 그대로
    }
  };
  tmp.src = svgSrc;
  return img;
}

// 재생바 버튼 아이콘 (이모지 대신 SVG라 폰에서도 똑같이 나옴)
function playerIcon(name) {
  const c = DARK_WALLS.includes(state.wall) ? "#ffffff" : "#1d1d1f";
  const paths = {
    prev: `<path d="M11.5 6v12L3 12z M21 6v12l-8.5-6z" fill="${c}"/>`,
    pause: `<rect x="6" y="5" width="4" height="14" rx="1.2" fill="${c}"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="${c}"/>`,
    next: `<path d="M3 6v12l8.5-6z M12.5 6v12L21 12z" fill="${c}"/>`,
  };
  return svgIcon(paths[name], 24, 24, 12, 12, "");
}

// 압정 + 이름 라벨 (압정이랑 글자 사이 간격 확실하게)
function pinChip(name) {
  const chip = el("span", "tag-chip");
  chip.append(el("span", "pin", "📌"), document.createTextNode(name));
  return chip;
}

// ----- 위젯 만들기 -----
// 부문 이름: 일반 결산의 직캠·오프만 사용자가 바꿀 수 있음 (나머지는 통일감 위해 고정)
const RENAMABLE = ["fancam", "off"];
const canRename = (id) => MODE === "otaku" && RENAMABLE.includes(id);
// "올해의"는 고정, 뒤만 바꿈 (label에는 뒷부분만 저장)
const RENAME_PREFIX = "올해의 ";
const renameSuffix = (v) => (v || "").replace(/^올해의\s*/, "").trim();
function catName(cat) {
  const suffix = canRename(cat.id) ? renameSuffix((state.cats[cat.id] || {}).label) : "";
  return suffix ? RENAME_PREFIX + suffix : cat.name;
}

function makeWidget(cat) {
  const data = state.cats[cat.id] || {};
  const cap = data.caption || "";
  const w = el("div", `w w-${cat.type} glass`);
  w.style.gridArea = cat.area;
  w.style.setProperty("--c", cat.color);
  w.dataset.cat = cat.id; // 누르면 이 부문 편집

  if (cat.type === "photo") {
    w.append(photoFill(cat, data), el("span", "chip", catName(cat)), el("div", "cap", cap));
  }

  // Now Playing 위젯: 올해의 노래
  if (cat.type === "nowplaying") {
    const top = el("div", "np-top");
    const art = el("div", "np-art");
    art.append(photoFill(cat, data));
    top.append(art, el("span", "np-tag tag-chip", catName(cat)));
    w.append(top, el("p", "np-title", MODE === "sports" && cap ? `${cap} 응원가` : cap || TEXT.songTitle), el("p", "np-artist", data.artist || TEXT.songArtist));
  }

  // 애플뮤직 창: 올해의 앨범 + 그 앨범의 최애 수록곡
  if (cat.type === "applemusic") {
    const fav = data.favTrack || "1st track";
    const albumTitle = cap || TEXT.albumTitle;

    // 왼쪽: 떠 있는 둥근 사이드바 (맨 위에 창 버튼 3개)
    const side = el("div", "am-side");
    const lights = el("div", "am-lights");
    lights.append(el("i", "r"), el("i", "y"), el("i", "g"));
    side.append(lights);
    ["검색", "홈", "라디오"].forEach((t) => side.append(el("p", "am-side-item", t)));
    side.append(el("p", "am-side-h", "보관함"));
    ["최근 추가", "아티스트", "앨범"].forEach((t) => side.append(el("p", "am-side-item", t)));
    side.append(el("p", "am-side-item on", "2026 결산"));

    // 오른쪽: 앨범 화면
    const main = el("div", "am-main");
    const head = el("div", "am-head");
    const cover = el("div", "am-cover");
    cover.append(photoFill(cat, data));
    const meta = el("div", "am-meta");
    const btns = el("div", "am-btns");
    btns.append(el("span", "", "▶ 재생"), el("span", "", "⇄ 셔플"));
    meta.append(el("p", "am-kicker", data.playlist || "my playlist"), el("p", "am-album", albumTitle), el("p", "am-year", "2026 · 무한 반복"), btns);
    head.append(cover, meta);

    // 트랙 목록: ★ 줄이 최애 수록곡 (나머지는 회색 막대)
    const tracks = el("ol", "am-tracks");
    [["1", "3:12", 58], ["★", "", 0], ["3", "3:31", 44], ["4", "2:47", 66], ["5", "3:05", 50], ["6", "3:44", 38], ["7", "3:20", 54]].forEach(([no, time, width]) => {
      const li = el("li");
      li.append(el("span", "no", no));
      if (no === "★") {
        li.className = "on";
        li.append(el("span", "tt", fav), el("span", "time", "♥"));
      } else {
        const ghost = el("span", "am-ghost");
        const line = el("i");
        line.style.width = width + "%";
        ghost.append(line);
        li.append(ghost, el("span", "time", time));
      }
      tracks.append(li);
    });

    // 아래: 떠 있는 둥근 재생바
    const player = el("div", "am-player");
    const mini = el("div", "am-mini");
    mini.append(photoFill(cat, data));
    const np = el("div", "am-np");
    const prog = el("div", "am-prog");
    prog.append(el("i"));
    np.append(el("p", "am-np-title", fav), el("p", "am-np-sub", data.artist || TEXT.albumArtist), prog);
    const ctrl = el("div", "am-ctrl");
    ["prev", "pause", "next"].forEach((n) => ctrl.append(playerIcon(n)));
    player.append(ctrl, mini, np);

    main.append(head, tracks, player);
    // 오른쪽 위 부문 이름 알약 (다른 위젯이랑 같은 12px 여백)
    w.append(side, main, el("span", "tag-chip am-chip", catName(cat)));
  }

  // 캘린더 위젯: 사진 + 공연 날짜 (요일 / 큰 날짜 / 2026년 몇 월) + 공연 이름
  if (cat.type === "cal") {
    const photo = el("div", "cal-photo");
    photo.append(photoFill(cat, data));

    const date = el("div", "cal-date");
    if (data.date) {
      const [y, m, d] = data.date.split("-").map(Number);
      const dow = "일월화수목금토"[new Date(y, m - 1, d).getDay()] + "요일";
      date.append(el("p", "cal-dow", dow), el("p", "cal-num", String(d)), el("p", "cal-ym", `${y}년 ${m}월`));
    } else {
      // 날짜 안 골랐을 때
      date.classList.add("empty");
      date.append(el("p", "cal-dow", "요일"), el("p", "cal-num", "–"), el("p", "cal-ym", "2026년 –월"));
    }

    const ev = el("div", "cal-event");
    ev.append(el("i"), el("span", "", cap || TEXT.offEvent));
    w.append(el("span", "tag-chip cal-chip", catName(cat)), photo, date);
    // 공놀이 버전: 불러온 경기 결과
    if (MODE === "sports" && data.result && data.team) {
      const line = gameLine(data.result, data.team);
      const score = el("div", "cal-score");
      score.append(el("span", "", line.text), el("b", "tag-" + line.tag, line.tag));
      w.append(score);
    }
    w.append(ev);
  }

  if (cat.type === "video") {
    const bar = el("div", "vbar");
    bar.append(el("i"));
    w.classList.add("w-photo");
    w.append(photoFill(cat, data), el("span", "chip", catName(cat)), bar, el("div", "cap", cap));
  }

  // 떡밥: 사진 있으면 위에 사진 꽉 + 아래 작은 글씨 / 없으면 노란 메모지
  // 2026 최고의 순간: 사진이 위젯 전체를 꽉 채우고, 왼쪽 위에 라벨 (설명 글은 없음)
  if (cat.type === "memo") {
    const chip = pinChip(catName(cat));
    chip.classList.add("memo-chip");
    w.append(photoFill(cat, data), chip);
  }
  return w;
}

// 사랑: 꽉 찬 가로 배터리 + 하트
function loveBattery() {
  const dark = DARK_WALLS.includes(state.wall);
  const c = dark ? "#ffffff" : "#1d1d1f";
  const bg = dark ? "#1d1d1f" : "#ffffff";
  const inner = `<rect x="1" y="2" width="37" height="18" rx="5" fill="none" stroke="${c}" stroke-opacity="0.45" stroke-width="1.5"/><rect x="3.5" y="4.5" width="32" height="13" rx="3" fill="${c}"/><rect x="39.5" y="8" width="2.5" height="6" rx="1.2" fill="${c}" fill-opacity="0.45"/><path d="M19.5 15.2s-4.6-2.8-4.6-5.8c0-1.5 1.1-2.6 2.5-2.6.9 0 1.7.5 2.1 1.2.4-.7 1.2-1.2 2.1-1.2 1.4 0 2.5 1.1 2.5 2.6 0 3-4.6 5.8-4.6 5.8z" fill="${bg}"/>`;
  return svgIcon(inner, 44, 22, 40, 20, "love-batt");
}

function makeProfile() {
  const w = el("div", "w w-profile glass");
  w.style.gridArea = "1 / 1 / 3 / 3";
  w.dataset.cat = "me";
  const top = el("div", "prof-top");
  const avatar = el("div", "prof-avatar");
  avatar.append(photoBg(state.me.photo || DEFAULT_ME, state.me.photo ? state.me.photoPos : null));
  const names = el("div");
  names.append(el("p", "prof-nick", state.me.nick || "닉네임"), el("p", "prof-handle", state.me.handle || "@"));
  top.append(avatar, names);

  // 옛날 인스타 프로필 숫자처럼
  const filled = CATEGORIES.filter((c) => state.cats[c.id]?.photo || state.cats[c.id]?.caption).length;
  const stats = el("div", "prof-stats");
  [[filled, "기록"], [loveBattery(), "사랑"], [state.me.favCount || 1, TEXT.statLabel]].forEach(([n, label]) => {
    const box = el("div");
    const num = el("b");
    num.append(n); // 숫자 또는 배터리 그림
    box.append(num, el("span", "", label));
    stats.append(box);
  });
  // 바이오: 따옴표 없이, 배경화면 색 형광펜 밑줄
  const quote = el("p", "prof-quote");
  quote.append(el("span", "hl", state.me.quote || "올해 한마디"));
  w.append(top, stats, quote);
  return w;
}

// ----- 메뉴바 (실제 맥북 상단처럼) -----
const MENU_LEFT = ["Finder", "파일", "편집", "노래", "보기", "제어기", "계정", "윈도우", "도움말"];
const DARK_WALLS = [5, 8, 12]; // 어두운 배경화면 → 메뉴바 글씨/아이콘 흰색
const WHITE_WALLS = [11]; // 하양 배경화면 → 빈 칸 + 를 회색으로
// 배경화면마다 형광펜 색 (프로필 바이오 밑줄) — WALLPAPERS 순서랑 같음
const WALL_PENS = ["#a8c5ef", "#f2b9cc", "#c3b2f0", "#acdfca", "#f2d0ad", "#5b4a9a", "#9fd0f2", "#c9e3a8", "#6b4f94", "#f4a3a0", "#f6dd8c", "#dcdde3", "#4a4a52"];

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
  if (name === "battery") {
    return svgIcon(`<rect x="1.5" y="6.5" width="22" height="11" rx="3" fill="none" stroke="${c}" stroke-opacity="0.55" stroke-width="1.2"/><rect x="3.2" y="8.2" width="18.6" height="7.6" rx="1.6" fill="${c}"/><rect x="24.6" y="10" width="1.8" height="4" rx="0.9" fill="${c}" fill-opacity="0.55"/><path d="M13.6 6.8l-4.3 5.7h3l-1.5 4.7 4.6-6h-3.1z" fill="${bg}" stroke="${bg}" stroke-width="0.6" stroke-linejoin="round"/>`, 28, 24, 23, 20, "mb-ico wide");
  }
  return svgIcon(paths[name], 24, 24, 16, 16, "mb-ico");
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

// ----- 유리 위젯 (뒤가 뿌옇게 비치는 효과) -----
// html2canvas는 backdrop-filter(뒤 흐림)를 못 찍어서,
// 배경화면을 미리 흐리게 만든 이미지를 위젯 뒤에 "그 위젯 위치만큼" 잘라서 깔아줌
const blurCache = {}; // 배경화면 번호 → 흐린 이미지 주소

async function makeWallBlur(i) {
  if (blurCache[i]) return blurCache[i];
  // 배경화면만 있는 임시 화면을 작게 찍기
  const tmp = el("div");
  tmp.style.cssText = `position:fixed;left:-3000px;top:0;width:1280px;height:800px;background:${WALLPAPERS[i]}`;
  document.body.append(tmp);
  try {
    const shot = await html2canvas(tmp, { scale: 0.25, logging: false, backgroundColor: null });
    // 아주 작게 줄였다가 다시 키우면 부드럽게 흐려짐 (모든 브라우저에서 됨)
    const small = document.createElement("canvas");
    small.width = 40;
    small.height = 25;
    const sctx = small.getContext("2d");
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(shot, 0, 0, 40, 25);
    const out = document.createElement("canvas");
    out.width = 320;
    out.height = 200;
    const octx = out.getContext("2d");
    octx.imageSmoothingQuality = "high";
    octx.drawImage(small, 0, 0, 320, 200);
    blurCache[i] = out.toDataURL("image/jpeg", 0.9);
  } finally {
    tmp.remove();
  }
  return blurCache[i];
}

// 각 유리 위젯 뒤에 흐린 배경 조각 깔기
function applyGlass() {
  const src = blurCache[state.wall];
  const card = $("card");
  const box = card.getBoundingClientRect();
  const scale = box.width / 1280 || 1;
  const tint = DARK_WALLS.includes(state.wall) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.3)";
  card.querySelectorAll(".glass").forEach((node) => {
    if (!src) {
      node.style.backgroundImage = "";
      return;
    }
    const r = node.getBoundingClientRect();
    const x = Math.round((r.left - box.left) / scale);
    const y = Math.round((r.top - box.top) / scale);
    node.style.backgroundImage = `linear-gradient(${tint}, ${tint}), url("${src}")`;
    node.style.backgroundSize = "auto, 1280px 800px";
    node.style.backgroundPosition = `0 0, ${-x}px ${-y}px`;
    node.style.backgroundRepeat = "no-repeat";
  });
}

function refreshGlass() {
  applyGlass();
  if (!blurCache[state.wall] && window.html2canvas) {
    const wall = state.wall;
    makeWallBlur(wall)
      .then(() => {
        if (wall === state.wall) {
          applyGlass();
          scheduleImage();
        }
      })
      .catch(() => {}); // 실패하면 그냥 반투명만
  }
}

function renderCard() {
  $("card").style.setProperty("--wall", WALLPAPERS[state.wall] || WALLPAPERS[0]);
  $("card").style.setProperty("--pen", WALL_PENS[state.wall] || WALL_PENS[0]);
  renderMenubar();
  const widgets = $("widgets");
  widgets.innerHTML = "";
  widgets.append(makeProfile(), ...CATEGORIES.filter((c) => c.area).map(makeWidget));

  renderDock();
  $("card").classList.toggle("on-dark", DARK_WALLS.includes(state.wall));
  $("card").classList.toggle("on-white", WHITE_WALLS.includes(state.wall));
  refreshGlass();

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

// 아이콘 주변 투명한 여백을 잘라내서 전부 같은 크기로 맞춤 (파일은 그대로)
function trimIcon(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
        // 투명하지 않은 부분의 범위 찾기
        let x0 = width, y0 = height, x1 = -1, y1 = -1;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (data[(y * width + x) * 4 + 3] > 25) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < 0) return resolve(null); // 전부 투명한 이미지
        const size = Math.max(x1 - x0 + 1, y1 - y0 + 1);
        const cx = (x0 + x1 + 1) / 2;
        const cy = (y0 + y1 + 1) / 2;
        const out = document.createElement("canvas");
        out.width = out.height = 256;
        const o = out.getContext("2d");
        o.imageSmoothingQuality = "high";
        o.drawImage(c, cx - size / 2, cy - size / 2, size, size, 0, 0, 256, 256);
        resolve(out.toDataURL("image/png"));
      } catch {
        resolve(src); // 파일을 직접 열어서 픽셀을 못 읽을 때 → 원본 그대로
      }
    };
    img.onerror = () => resolve(null); // 파일 없으면 건너뛰기
    img.src = src;
  });
}

function loadDockIcons() {
  return Promise.all(DOCK_ICONS.map((name) => trimIcon(`icons/${name}.png`))).then((list) => {
    dockIcons = list.filter(Boolean);
    renderDock();
    applyGlass();
    scheduleImage();
  });
}

function renderDock() {
  const dock = $("dock");
  dock.classList.add("glass");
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
  // 사진 없는 부문(소비)은 독에서 뺌
  CATEGORIES.filter((c) => !c.noPhoto).forEach((c, i) => {
    if (i === 5) dock.append(el("div", "dock-sep"));
    const icon = el("div", "dock-icon");
    icon.dataset.cat = c.id;
    icon.append(photoFill(c, state.cats[c.id] || {}, c.empty));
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
  fav: "한줄 코멘트", song: "곡 제목", next: "한줄 코멘트", album: "앨범 제목", off: "공연 이름",
  photo: "한줄 코멘트", fancam: "직캠 제목", goods: "굿즈 이름", tea: "최고의 순간 작성",
};
if (MODE === "sports") Object.assign(CAP_LABELS, { fav: "한줄 코멘트", song: "선수 이름", album: "플리 제목", off: "한 줄 메모", fancam: "명장면 한줄" });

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
  $("sheetDone").textContent = id === "report" ? "닫기" : "완료";
  if (id === "me") buildMeSheet(body);
  else if (id === "team") buildTeamSheet(body);
  else if (id === "report") buildReportSheet(body);
  else buildCatSheet(body, CATEGORIES.find((c) => c.id === id));
  $("sheet").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSheet() {
  $("sheet").classList.remove("open");
  document.body.style.overflow = "";
}

// 사진 칸: 미리보기 + 고르기 / 지우기
function photoRow({ current, color, symbol, fallback, round, maxSize, save, onFile, pos, savePos, frame }) {
  const row = el("div", "sheet-photo");
  const thumb = el("div", "sheet-thumb" + (round ? " round" : ""));
  const paint = (src) => {
    const img = src || fallback;
    thumb.style.backgroundImage = img ? `url("${img}")` : "none";
    thumb.style.backgroundColor = color;
    thumb.textContent = img ? "" : symbol;
  };
  paint(current);
  const canCrop = !!(savePos && frame);
  let cur = current, curPos = pos; // 지금 들어가 있는 사진과 위치

  const btns = el("div", "sheet-photo-btns");
  const pick = el("label", "sheet-btn", current ? "사진 바꾸기" : "사진 고르기");
  const file = el("input");
  file.type = "file";
  file.accept = "image/*";
  file.hidden = true;
  pick.append(file);
  const adjust = el("button", "sheet-btn ghost", "위치 조정");
  adjust.type = "button";
  adjust.hidden = !current || !canCrop;
  const clear = el("button", "sheet-btn ghost", "사진 지우기");
  clear.type = "button";
  clear.hidden = !current;

  const apply = (src, p) => {
    cur = src;
    curPos = p;
    save(src);
    if (savePos) savePos(p);
    paint(src);
    pick.firstChild.textContent = src ? "사진 바꾸기" : "사진 고르기";
    adjust.hidden = !src || !canCrop;
    clear.hidden = !src;
  };

  // 사진 고르면 → 바로 '사진 맞추기' 화면 (트위터·인스타처럼). 취소하면 안 바뀜
  file.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    file.value = "";
    if (!f) return;
    if (onFile) onFile(f); // 줄이기 전 원본으로 (사진 날짜 읽기용)
    const src = await shrinkImage(f, maxSize);
    if (!canCrop) return apply(src, null);
    const p = await openCropper(src, null, frame(), round);
    if (p !== undefined) apply(src, p);
  });
  // 이미 넣은 사진 다시 맞추기 (버튼이나 작은 사진 눌러도 됨)
  const reopen = async () => {
    if (!cur || !canCrop) return;
    const p = await openCropper(cur, curPos, frame(), round);
    if (p !== undefined) apply(cur, p);
  };
  adjust.addEventListener("click", reopen);
  thumb.addEventListener("click", reopen);
  clear.addEventListener("click", () => apply(null, null));

  btns.append(pick, adjust, clear);
  row.append(thumb, btns);
  return row;
}

// 사진 맞추기 화면 (전체 화면). 완료 → 위치 값, 취소 → undefined
function openCropper(src, startPos, frameSize, round) {
  return new Promise((resolve) => {
    let picked = startPos || null;
    const layer = el("div", "cropper");
    const bar = el("div", "cropper-bar");
    const cancel = el("button", "cropper-btn", "취소");
    const done = el("button", "cropper-btn strong", "완료");
    cancel.type = done.type = "button";
    bar.append(cancel, el("p", "cropper-title", "사진 맞추기"), done);
    const body = photoAdjuster(src, startPos, frameSize, round, (p) => (picked = p));
    body.classList.add("cropper-body");
    layer.append(bar, body);
    document.body.append(layer);
    const close = (v) => {
      layer.remove();
      resolve(v);
    };
    cancel.addEventListener("click", () => close(undefined));
    done.addEventListener("click", () => close(picked));
  });
}

// 사진 전체를 크게 띄우고, 가운데 '칸' 틀 안에 들어오도록 사진을 움직이고 키우는 방식
// (틀 밖은 어둡게 보임 · 한 손가락 끌기 = 이동, 두 손가락 벌리기 / 마우스 휠 = 확대)
function photoAdjuster(src, startPos, [fw, fh], round, onPos) {
  let { x = 50, y = 50, z = 1 } = startPos || {};
  const Z_MAX = 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const stage = el("div", "crop-stage");
  const img = el("img", "crop-img");
  img.alt = "";
  img.draggable = false;
  img.src = src;
  const frame = el("div", "crop-frame" + (round ? " round" : ""));
  stage.append(img, frame);

  let geo = null; // 틀 위치·크기
  const layout = () => {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (!sw || !img.naturalWidth) return;
    const k = Math.min((sw * 0.74) / fw, (sh * 0.74) / fh);
    const w = fw * k, h = fh * k;
    geo = { fx: (sw - w) / 2, fy: (sh - h) / 2, w, h };
    Object.assign(frame.style, { left: geo.fx + "px", top: geo.fy + "px", width: w + "px", height: h + "px" });
    draw();
  };
  // 위젯과 똑같은 계산: 틀을 꽉 채우고(cover) → x·y% 위치 → z배
  const draw = () => {
    if (!geo) return;
    const s0 = Math.max(geo.w / img.naturalWidth, geo.h / img.naturalHeight);
    const dw = img.naturalWidth * s0 * z, dh = img.naturalHeight * s0 * z;
    Object.assign(img.style, {
      width: dw + "px",
      height: dh + "px",
      left: geo.fx + (x / 100) * (geo.w - dw) + "px",
      top: geo.fy + (y / 100) * (geo.h - dh) + "px",
    });
  };
  const commit = () => onPos(x === 50 && y === 50 && z === 1 ? null : { x: +x.toFixed(1), y: +y.toFixed(1), z: +z.toFixed(2) });

  img.addEventListener("load", layout);
  new ResizeObserver(layout).observe(stage);

  // 손가락 / 마우스
  const pts = new Map();
  let pinch = null;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    stage.classList.add("dragging");
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId) || !geo) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()];
      z = clamp((pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d, 1, Z_MAX);
    } else {
      const s0 = Math.max(geo.w / img.naturalWidth, geo.h / img.naturalHeight);
      const rangeX = img.naturalWidth * s0 * z - geo.w, rangeY = img.naturalHeight * s0 * z - geo.h; // 틀 밖으로 남는 만큼만 움직임
      if (rangeX > 0.5) x = clamp(x - ((e.clientX - prev[0]) / rangeX) * 100, 0, 100);
      if (rangeY > 0.5) y = clamp(y - ((e.clientY - prev[1]) / rangeY) * 100, 0, 100);
    }
    draw();
  });
  const end = (e) => {
    if (!pts.delete(e.pointerId)) return;
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) {
      stage.classList.remove("dragging");
      commit();
    }
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  let wheelTimer = null;
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    z = clamp(z - e.deltaY * 0.002, 1, Z_MAX);
    draw();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(commit, 300);
  }, { passive: false });

  const zoomRow = el("div", "adjust-zoom");
  const reset = el("button", "sheet-btn ghost adjust-reset", "원래대로");
  reset.type = "button";
  reset.addEventListener("click", () => {
    x = 50; y = 50; z = 1;
    draw();
    commit();
  });
  zoomRow.append(reset);

  const wrap = el("div", "adjust-inner");
  wrap.append(stage, zoomRow);
  return wrap;
}
// 위젯 안 사진 칸 크기 (편집 창 미리보기를 같은 모양으로)
function photoFrame(selector) {
  const n = document.querySelector(selector);
  return n && n.clientWidth && n.clientHeight ? [n.clientWidth, n.clientHeight] : [4, 3];
}

// 글 입력 칸
function field(label, value, { placeholder = "", max = 0, type = "text", inputMode = "", onInput }) {
  const wrap = el("label", "sheet-field");
  wrap.append(el("span", "", label));
  const input = el("input");
  input.type = type;
  input.value = value || "";
  input.placeholder = placeholder;
  if (max) input.maxLength = max;
  if (inputMode) input.inputMode = inputMode;
  if (type === "date") {
    input.min = "2026-01-01";
    input.max = "2026-12-31";
  }
  input.addEventListener("input", (e) => onInput(e.target.value, input));
  wrap.append(input);
  return wrap;
}

// ----- 경기 결과 (스포츠 버전 직관): 야구·농구·배구 남녀·축구 K리그1 -----
// data/*.json: 날짜별 경기 목록 (tools/kbo_build.py, tools/sports_build.py로 만든 파일)
const LEAGUES = [
  { id: "kbo", label: "KBO", file: "data/kbo-2026.json", teams: ["SSG", "LG", "KT", "NC", "두산", "KIA", "롯데", "삼성", "한화", "키움"] },
  { id: "kbl", label: "KBL", file: "data/kbl-2026.json" },
  { id: "vm", label: "V-리그 남자부", file: "data/vleague-m-2026.json" },
  { id: "vw", label: "V-리그 여자부", file: "data/vleague-w-2026.json" },
  { id: "k1", label: "K리그1", file: "data/kleague1-2026.json" },
];
const leagueOf = (id) => LEAGUES.find((l) => l.id === id) || LEAGUES[0];
const leagueData = {};
function loadLeague(id) {
  const lg = leagueOf(id);
  if (!leagueData[lg.id]) leagueData[lg.id] = fetch(lg.file).then((r) => r.json()).catch(() => ({}));
  return leagueData[lg.id];
}
// 팀 목록: 야구는 고정 순서, 나머지는 데이터에 나온 팀 (가나다순)
async function leagueTeams(id) {
  const lg = leagueOf(id);
  if (lg.teams) return lg.teams;
  const all = await loadLeague(id);
  return [...new Set(Object.values(all).flat().flatMap((g) => [g.away, g.home]))].sort((a, b) => a.localeCompare(b, "ko"));
}
// 정식 팀 이름 (KBL·V-리그는 공식 데이터에 있는 이름, 배구는 끝의 "프로배구단"만 뺌)
const TEAM_FULL = {
  kbo: { SSG: "SSG 랜더스", LG: "LG 트윈스", KT: "KT 위즈", NC: "NC 다이노스", 두산: "두산 베어스",
         KIA: "KIA 타이거즈", 롯데: "롯데 자이언츠", 삼성: "삼성 라이온즈", 한화: "한화 이글스", 키움: "키움 히어로즈" },
  kbl: { KT: "수원 KT 소닉붐", 현대모비스: "울산 현대모비스 피버스", DB: "원주 DB 프로미", 삼성: "서울 삼성 썬더스",
         LG: "창원 LG 세이커스", SK: "서울 SK 나이츠", KCC: "부산 KCC 이지스", 한국가스공사: "대구 한국가스공사 페가수스",
         소노: "고양 소노 스카이거너스", 정관장: "안양 정관장 레드부스터스" },
  vm: { KB손해보험: "KB손해보험 스타즈", OK저축은행: "OK저축은행 읏맨", 대한항공: "대한항공 점보스",
        삼성화재: "삼성화재 블루팡스", 우리카드: "우리카드 우리WON", 한국전력: "한국전력 VIXTORM",
        현대캐피탈: "현대캐피탈 스카이워커스" },
  vw: { GS칼텍스: "GS칼텍스 서울KIXX", IBK기업은행: "IBK기업은행 알토스", SOOP: "SOOP SOOPers",
        정관장: "정관장 레드스파크스", 페퍼저축은행: "페퍼저축은행 AI PEPPERS", 한국도로공사: "한국도로공사 하이패스",
        현대건설: "현대건설 힐스테이트", 흥국생명: "흥국생명 핑크스파이더스" },
  k1: { 강원: "강원FC", 광주: "광주FC", 김천: "김천 상무", 대전: "대전 하나 시티즌", 부천: "부천FC1995",
        서울: "FC서울", 안양: "FC안양", 울산: "울산 HD", 인천: "인천 유나이티드", 전북: "전북 현대 모터스",
        제주: "제주SK FC", 포항: "포항 스틸러스" },
};
const fullTeamName = (league, team) => (team ? (TEAM_FULL[league] || {})[team] || team : "");

// 종목 칩 + 팀 칩 (직관 편집 창, 응원팀 창에서 같이 씀)
function teamPicker({ league, team, onLeague, onTeam }) {
  const wrap = el("div", "sheet-field");
  const leagueChips = el("div", "team-chips league-chips");
  const teamChips = el("div", "team-chips");
  let curLeague = league || "kbo";
  let curTeam = team || "";
  const drawTeams = async () => {
    const teams = await leagueTeams(curLeague);
    teamChips.innerHTML = "";
    teams.forEach((t) => {
      const b = el("button", "team-chip" + (curTeam === t ? " on" : ""), t);
      b.type = "button";
      b.addEventListener("click", () => {
        curTeam = curTeam === t ? "" : t; // 한 번 더 누르면 취소
        teamChips.querySelectorAll(".team-chip").forEach((x) => x.classList.toggle("on", x.textContent === curTeam));
        onTeam(curTeam, curLeague);
      });
      teamChips.append(b);
    });
  };
  LEAGUES.forEach((lg) => {
    const b = el("button", "team-chip" + (curLeague === lg.id ? " on" : ""), lg.label);
    b.type = "button";
    b.addEventListener("click", () => {
      if (curLeague === lg.id) return;
      curLeague = lg.id;
      curTeam = ""; // 종목 바꾸면 팀은 다시 고르기
      leagueChips.querySelectorAll(".team-chip").forEach((x) => x.classList.toggle("on", x === b));
      onLeague(curLeague);
      drawTeams();
    });
    leagueChips.append(b);
  });
  drawTeams();
  wrap.append(el("span", "", "종목"), leagueChips, el("span", "team-label", "우리 팀"), teamChips);
  return wrap;
}

// ----- 응원팀 (스포츠 버전): 고르면 팀 이름 칸 자동 채우기 -----
// 비어 있는 칸, 또는 예전 응원팀 이름이 자동으로 들어가 있던 칸만 바꿈 (직접 적은 건 그대로)
async function setMyTeam(league, team) {
  const old = state.myTeam || {};
  const oldFull = fullTeamName(old.league, old.team);
  const full = fullTeamName(league, team);
  state.myTeam = { league, team };
  const auto = (v) => !v || v === oldFull;
  const album = state.cats.album || {};
  if (auto(album.caption) && auto(album.artist)) state.cats.album = { ...album, caption: full, artist: full };
  const song = state.cats.song || {};
  if (auto(song.artist)) state.cats.song = { ...song, artist: full };
  const off = state.cats.off || {};
  if (!off.team || (off.team === old.team && (off.league || "kbo") === (old.league || "kbo"))) {
    const next = { ...off, league, team, result: null };
    if (team && off.date) next.result = (await findGames(league, team, off.date))[0] || null;
    state.cats.off = next;
  }
  persist();
  renderCard();
  renderMyTeamPanel();
}

function buildTeamSheet(body) {
  $("sheetTitle").textContent = "응원팀";
  const my = state.myTeam || {};
  const nameEl = el("p", "sheet-result", fullTeamName(my.league, my.team));
  body.append(
    el("p", "sheet-note", "고르면 팀 응원가 · 응원가 · 직관 칸에 팀 이름이 자동으로 들어가요"),
    teamPicker({
      league: my.league,
      team: my.team,
      onLeague: (lg) => {
        setMyTeam(lg, "");
        nameEl.textContent = "";
      },
      onTeam: (t, lg) => {
        setMyTeam(lg, t);
        nameEl.textContent = fullTeamName(lg, t);
      },
    }),
    nameEl
  );
}

function renderMyTeamPanel() {
  const box = $("myTeamPanel");
  if (!box) return;
  box.hidden = MODE !== "sports";
  const my = state.myTeam || {};
  $("myTeamName").textContent = my.team ? fullTeamName(my.league, my.team) : "아직 안 골랐어요";
}

async function findGames(league, team, date) {
  const all = await loadLeague(league);
  return (all[date] || []).filter((g) => g.away === team || g.home === team);
}
// 우리 팀 기준 한 줄: "SSG 7 : 10 롯데" + 승/패/무 (취소면 취소 사유)
function gameLine(g, team) {
  const isHome = g.home === team;
  const opp = isHome ? g.away : g.home;
  if (g.as == null) return { text: `${team} vs ${opp}`, tag: g.note || "취소" };
  const my = isHome ? g.hs : g.as;
  const their = isHome ? g.as : g.hs;
  return { text: `${team} ${my} : ${their} ${opp}`, tag: my > their ? "승" : my < their ? "패" : "무" };
}

// 사진 찍은 날짜 읽기 → "2026-12-20" (2026년 사진만, 없으면 null)
async function readPhotoDate(file) {
  try {
    if (!window.exifr) return null;
    const tags = await exifr.parse(file, { tiff: false, exif: ["DateTimeOriginal", "CreateDate"] });
    const d = tags && (tags.DateTimeOriginal || tags.CreateDate);
    if (!(d instanceof Date) || isNaN(d) || d.getFullYear() !== 2026) return null;
    return `2026-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  } catch {
    return null; // 날짜 정보 없는 사진 (캡처, 트위터 저장 사진 등)
  }
}

// 날짜 고르기: 2026년 미니 달력 (같은 날 한 번 더 누르면 선택 취소)
function datePicker(value, onPick) {
  const wrap = el("div", "dp");
  let selected = value || "";
  const now = new Date();
  let month = selected ? Number(selected.slice(5, 7)) : now.getFullYear() === 2026 ? now.getMonth() + 1 : 12;

  const head = el("div", "dp-head");
  const prev = el("button", "dp-nav", "‹");
  const next = el("button", "dp-nav", "›");
  prev.type = next.type = "button";
  const title = el("span", "dp-title");
  head.append(prev, title, next);
  const grid = el("div", "dp-grid");
  wrap.append(head, grid);

  const draw = () => {
    title.textContent = `2026년 ${month}월`;
    prev.disabled = month === 1;
    next.disabled = month === 12;
    grid.innerHTML = "";
    "일월화수목금토".split("").forEach((t) => grid.append(el("span", "dp-dow", t)));
    const first = new Date(2026, month - 1, 1).getDay();
    const days = new Date(2026, month, 0).getDate();
    for (let i = 0; i < first; i++) grid.append(el("span"));
    for (let d = 1; d <= days; d++) {
      const v = `2026-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const b = el("button", "dp-day" + (v === selected ? " on" : ""), String(d));
      b.type = "button";
      b.addEventListener("click", () => {
        selected = selected === v ? "" : v;
        onPick(selected);
        draw();
      });
      grid.append(b);
    }
  };
  prev.addEventListener("click", () => month > 1 && (month--, draw()));
  next.addEventListener("click", () => month < 12 && (month++, draw()));
  draw();

  return {
    node: wrap,
    set(v) {
      selected = v;
      month = Number(v.slice(5, 7));
      draw();
    },
    // 날짜 못 읽었을 때 달력 반짝
    flash() {
      wrap.classList.remove("attn");
      void wrap.offsetWidth;
      wrap.classList.add("attn");
    },
  };
}

function buildCatSheet(body, c) {
  const data = state.cats[c.id] || {};
  $("sheetTitle").textContent = catName(c);
  // 일반 결산 직캠·오프: 부문 이름 바꾸기 (비우면 원래 이름)
  if (canRename(c.id)) {
    const nameField = field("부문 이름", renameSuffix(data.label), {
      placeholder: renameSuffix(c.name), // "직캠" / "오프"
      max: 8,
      onInput: (v) => {
        setCat(c.id, { label: renameSuffix(v) });
        $("sheetTitle").textContent = catName(c);
      },
    });
    // 입력칸 앞에 고정 글자 "올해의"
    const row = el("div", "prefix-row");
    const input = nameField.querySelector("input");
    row.append(el("span", "prefix", "올해의"), input);
    // 안내 문구
    // 받침 있으면 '으로', 없거나 ㄹ받침이면 '로' (오프 → 로, 직캠 → 으로)
    const code = c.name.charCodeAt(c.name.length - 1) - 0xac00;
    const josa = code >= 0 && code % 28 !== 0 && code % 28 !== 8 ? "으로" : "로";
    nameField.append(row, el("span", "rename-note", `비워두면 '${c.name}'${josa} 나와요`));
    body.append(nameField);
  }

  // 오프: 날짜 칸을 먼저 만들어두고, 사진 고르면 날짜 칸이 비어 있을 때 자동으로 채움
  let dateField = null;
  let picker = null;
  let teamField = null;
  const resultEl = el("p", "sheet-result");
  const useKbo = MODE === "sports" && c.id === "off";

  // 팀 + 날짜로 경기 결과 찾아서 저장
  async function refreshResult() {
    if (!useKbo) return;
    const cur = state.cats.off || {};
    resultEl.textContent = "";
    if (!cur.team || !cur.date) {
      if (cur.result) setCat("off", { result: null });
      return;
    }
    const list = await findGames(cur.league || "kbo", cur.team, cur.date);
    if (!list.length) {
      setCat("off", { result: null });
      resultEl.textContent = "그날은 경기가 없어요";
      return;
    }
    const g = list[0];
    setCat("off", { result: g });
    const line = gameLine(g, cur.team);
    resultEl.textContent = `${line.text} · ${line.tag}`;
  }

  if (useKbo) {
    const cur = state.cats.off || {};
    teamField = teamPicker({
      league: cur.league,
      team: cur.team,
      onLeague: (lg) => {
        setCat("off", { league: lg, team: "" });
        refreshResult();
      },
      onTeam: (t) => {
        setCat("off", { team: t });
        refreshResult();
      },
    });
  }

  if (c.id === "off") {
    picker = datePicker(data.date, (v) => {
      setCat(c.id, { date: v });
      refreshResult();
    });
    dateField = el("div", "sheet-field");
    dateField.append(el("span", "", TEXT.offDateLabel), picker.node);
  }
  const onFile =
    c.id === "off"
      ? async (f) => {
          if ((state.cats.off || {}).date) return; // 이미 날짜 있으면 그대로
          const date = await readPhotoDate(f);
          if (!date) {
            toast("사진에서 날짜를 못 찾았어. 아래 달력에서 직접 골라줘!", 3200);
            picker.flash();
            return;
          }
          setCat("off", { date });
          picker.set(date);
          refreshResult();
          toast(`사진 날짜로 맞췄어 (${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일)`);
        }
      : null;

  if (!c.noPhoto) {
    body.append(
      photoRow({
        current: data.photo, color: "#f2f2f5", symbol: "+", maxSize: BIG_PHOTO.includes(c.id) ? 1000 : 600, onFile,
        save: (src) => setCat(c.id, { photo: src }),
        pos: data.pos,
        savePos: (pos) => setCat(c.id, { pos }),
        frame: () => photoFrame(`#card [data-cat="${c.id}"] .photo-bg, #card [data-cat="${c.id}"] .empty-bg`),
      })
    );
  }
  if (MODE === "sports" && c.id === "album") {
    // 공놀이 버전 팀 응원가: "팀 이름" 한 칸만 → 제목 자리랑 팀 자리에 똑같이 들어감
    body.append(field("팀 이름", data.caption || data.artist, { placeholder: "팀 이름", onInput: (v) => setCat(c.id, { caption: v, artist: v }) }));
  } else if (!c.noCaption) {
    body.append(field(CAP_LABELS[c.id], data.caption, { placeholder: c.hint, onInput: (v) => setCat(c.id, { caption: v }) }));
  }
  if (c.id === "song") {
    body.append(field(TEXT.songArtistLabel, data.artist, { placeholder: TEXT.songArtistHint, onInput: (v) => setCat(c.id, { artist: v }) }));
  }
  if (c.id === "album") {
    if (MODE !== "sports") {
      body.append(field(TEXT.albumArtistLabel, data.artist, { placeholder: TEXT.albumArtist, onInput: (v) => setCat(c.id, { artist: v }) }));
    }
    body.append(field(TEXT.favTrackLabel, data.favTrack, { placeholder: "1st track", onInput: (v) => setCat(c.id, { favTrack: v }) }));
    body.append(field("플리 이름 (필수 x)", data.playlist, { placeholder: "my playlist", onInput: (v) => setCat(c.id, { playlist: v }) }));
  }
  if (teamField) body.append(teamField);
  if (dateField) body.append(dateField);
  if (useKbo) {
    body.append(resultEl);
    refreshResult();
  }
}

function buildMeSheet(body) {
  $("sheetTitle").textContent = "내 프로필";
  body.append(
    photoRow({
      current: state.me.photo, color: "#d6d6d6", symbol: "", fallback: DEFAULT_ME, round: true, maxSize: 300,
      save: (src) => setMe({ photo: src }),
      pos: state.me.photoPos,
      savePos: (photoPos) => setMe({ photoPos }),
      frame: () => [1, 1],
    }),
    field("닉네임", state.me.nick, { placeholder: "닉네임", max: 12, onInput: (v) => setMe({ nick: v }) }),
    field(TEXT.statField, state.me.favCount, {
      placeholder: "1",
      max: 3,
      inputMode: "numeric",
      onInput: (v, input) => {
        const n = v.replace(/[^0-9]/g, "");
        input.value = n;
        setMe({ favCount: n });
      },
    }),
    field("트위터 아이디", state.me.handle, { placeholder: "@포함", max: 20, onInput: (v) => setMe({ handle: v }) }),
    field("바이오", state.me.quote, { placeholder: "하고 싶은 말을 적어주세요", max: 20, onInput: (v) => setMe({ quote: v }) })
  );
}

// ----- 오류 신고: 팝업에서 쓰고 보내면 → /api/report (functions/api/report.js) → 디스코드 -----
function buildReportSheet(body) {
  $("sheetTitle").textContent = "오류 신고하기";
  const msgWrap = el("label", "sheet-field");
  const msg = el("textarea");
  msg.rows = 5;
  msg.maxLength = 1000;
  msg.placeholder = "어떤 오류인지 자세히 적어주시면 도움이 됩니다!";
  msgWrap.append(el("span", "", "어떤 문제인가요? (필수)"), msg);

  let device = "";
  const deviceField = field("기기 / 브라우저 (필수)", "", {
    placeholder: "ex) 갤럭시 S24 / 트위터 앱에서 열었어요",
    max: 100,
    onInput: (v) => (device = v),
  });

  // 봇 막기용 숨은 칸 (사람은 안 보여서 안 채움)
  const trap = el("input", "report-trap");
  trap.tabIndex = -1;
  trap.autocomplete = "off";
  trap.setAttribute("aria-hidden", "true");

  const send = el("button", "", "보내기");
  send.type = "button";
  send.addEventListener("click", async () => {
    const message = msg.value.trim();
    if (message.length < 2) {
      toast("어떤 문제인지 적어주세요");
      msg.focus();
      return;
    }
    if (device.trim().length < 2) {
      toast("기기 & 브라우저 명을 작성해주세요");
      deviceField.querySelector("input").focus();
      return;
    }
    send.disabled = true;
    send.textContent = "보내는 중…";
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message, device, website: trap.value, mode: MODE,
          ua: navigator.userAgent,
          screen: `${screen.width}×${screen.height} (창 ${innerWidth}×${innerHeight})`,
        }),
      });
      if (!res.ok) throw new Error(res.status);
      closeSheet();
      toast("개발자에게 전달했어요 📩\n@Sunxhanii2 템플릿 트윗 타래로 업데이트 확인해주세요!", 4000);
    } catch (e) {
      console.error(e);
      send.disabled = false;
      send.textContent = "보내기";
      toast("전송에 실패했어요, 잠시 후 다시 눌러주세요", 2500);
    }
  });

  body.append(
    msgWrap, deviceField, trap, send
  );
  setTimeout(() => msg.focus(), 50);
}
if ($("reportBtn")) $("reportBtn").addEventListener("click", () => openSheet("report"));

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
// 아이폰·아이패드만 공유 창으로 저장 (갤럭시 등 안드로이드는 공유 창에 '이미지 저장'이 없고,
// 이미지 만드는 데 오래 걸리면 공유 창 자체가 막힘 → 그냥 다운로드로 저장)
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(navigator.userAgent);

// 저장 이미지에서 위젯 사진이 흐리게 나오는 문제:
// html2canvas는 배경 사진을 '화면 크기'로 줄였다가 2배로 늘려 그려서 흐려짐 (작은 칸일수록 심함)
// → 저장하기 전에 칸 크기 × 2에 딱 맞게 곱게 줄인 사진을 만들어 <img>로 바꿔 끼움
const SAVE_SCALE = 2; // 저장 이미지 배율 (html2canvas scale과 같게)
const USE_SHARP = true;
function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
function coverResize(img, W, H, x = 50, y = 50, z = 1) {
  // 화면과 똑같이: 칸을 꽉 채우고(cover) → x·y% 위치로 맞추고 → 그 지점 기준으로 z배 확대
  const s0 = Math.max(W / img.width, H / img.height);
  const s = s0 * z;
  const L = (x / 100) * (W - img.width * s0 * z); // 그려지는 사진의 왼쪽 위 위치
  const T = (y / 100) * (H - img.height * s0 * z);
  // 아이폰 사파리는 자를 범위가 사진 밖으로 아주 조금만 나가도 아무것도 안 그림 → 사진 안쪽으로 딱 맞춤
  const sw = Math.min(W / s, img.width), sh = Math.min(H / s, img.height);
  const sx = Math.min(Math.max(0, -L / s), img.width - sw);
  const sy = Math.min(Math.max(0, -T / s), img.height - sh);
  let cur = document.createElement("canvas");
  cur.width = Math.max(1, Math.round(sw));
  cur.height = Math.max(1, Math.round(sh));
  cur.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, cur.width, cur.height);
  // 반씩 여러 번 줄이기 (한 번에 확 줄이면 뭉개짐)
  while (cur.width / 2 >= W && cur.height / 2 >= H) {
    const next = document.createElement("canvas");
    next.width = Math.round(cur.width / 2);
    next.height = Math.round(cur.height / 2);
    const c = next.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(cur, 0, 0, next.width, next.height);
    cur.width = cur.height = 0; // 다 쓴 캔버스 메모리 바로 반납 (아이폰 메모리 한도)
    cur = next;
  }
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const o = out.getContext("2d");
  o.imageSmoothingQuality = "high";
  o.drawImage(cur, 0, 0, W, H);
  cur.width = cur.height = 0;
  // 안전장치: 가운데가 투명하면(그리기 실패) 안 씀 → 밑에 원래 사진이 그대로 찍힘
  if (o.getImageData(W >> 1, H >> 1, 1, 1).data[3] === 0) {
    out.width = out.height = 0;
    return null;
  }
  return out; // 이미 그려진 canvas 그대로 (이미지 로딩 단계가 없어서 아이폰에서도 안정적)
}
async function sharpPhotos() {
  const nodes = [...$("card").querySelectorAll(".photo-bg")];
  return Promise.all(
    nodes.map(async (n) => {
      const m = /url\("?(.+?)"?\)$/.exec(n.style.backgroundImage);
      const W = Math.round(n.clientWidth * SAVE_SCALE), H = Math.round(n.clientHeight * SAVE_SCALE);
      if (!m || !W || !H) return null;
      try {
        const num = (v, d) => (v === undefined || v === "" || isNaN(+v) ? d : +v); // 0도 제대로 (0 || 50 실수 방지)
        return coverResize(await loadImg(m[1]), W, H, num(n.dataset.x, 50), num(n.dataset.y, 50), num(n.dataset.z, 1));
      } catch {
        return null; // 실패하면 원래 사진 그대로 사용
      }
    })
  );
}

// 선명한 사진(canvas)을 '진짜 화면'의 사진 칸 위에 잠깐 겹쳐 놓고 찍은 뒤 바로 치움
// - onclone에서 새 <img>를 만들면 아이폰 사파리가 크기를 0으로 읽어서 사진이 빠짐 → 이미 그려진 canvas를 원본 DOM에 넣음
// - 겹친 사진이 혹시 안 그려져도 밑에 원래 사진이 그대로 있어서 사진이 사라지지 않음
async function addSharpLayers() {
  const nodes = [...$("card").querySelectorAll(".photo-bg")];
  const sharp = await sharpPhotos(); // 칸마다 크기 × 2로 미리 잘라 그린 canvas
  const added = [];
  nodes.forEach((n, i) => {
    const c = sharp[i];
    if (!c) return;
    c.className = "sharp-layer";
    n.after(c);
    added.push(c);
  });
  return () =>
    added.forEach((c) => {
      c.remove();
      c.width = c.height = 0; // 메모리 반납
    });
}

function makeImage() {
  return (async () => {
    await document.fonts.ready;
    const cleanup = USE_SHARP ? await addSharpLayers().catch(() => () => {}) : () => {};
    try {
      const canvas = await html2canvas($("card"), {
        scale: SAVE_SCALE,
        backgroundColor: null,
        logging: false,
        onclone: (doc) => (doc.getElementById("scaler").style.transform = "none"), // 줄이기 전 원래 크기로 찍기
      });
      return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    } finally {
      cleanup();
    }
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
  if (!blob) {
    imagePromise = null;
    toast("이미지를 못 만들었어, 한 번 더 눌러줘");
    return;
  }
  const fileName = `2026_${TEXT.file}${state.me.nick ? "_" + state.me.nick : ""}.png`;
  const file = new File([blob], fileName, { type: "image/png" });

  // 아이폰: 공유 창 → "이미지 저장" 누르면 사진첩에 저장됨
  if (isIOS && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name !== "AbortError") toast("저장 창을 못 열었어, 한 번 더 눌러줘");
    }
    return;
  }

  // 컴퓨터·안드로이드: 바로 다운로드 (갤럭시는 '다운로드' 폴더 → 갤러리에서도 보임)
  const link = document.createElement("a");
  link.download = fileName;
  link.href = URL.createObjectURL(blob);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  if (isAndroid) showSaveView(blob); // 트위터 앱 안 브라우저 등은 다운로드가 조용히 막혀서, 이미지를 직접 띄워 꾹 눌러 저장하게
  else toast("이미지 저장 완료!");
});

// 안드로이드용: 완성 이미지를 화면에 크게 띄움 → 꾹 눌러서 '이미지 다운로드/저장'
function showSaveView(blob) {
  const reader = new FileReader();
  reader.onload = () => {
    const wrap = el("div", "save-view");
    const box = el("div", "save-box");
    const img = document.createElement("img");
    img.src = reader.result; // blob 주소보다 data 주소가 '꾹 눌러 저장'이 더 잘 됨
    img.alt = "2026 연말결산 이미지";
    const msg = el("p", "save-msg");
    msg.innerHTML = "다운로드 폴더에 저장됐어!<br>안 보이면 위 사진을 <b>꾹 눌러서</b> 저장해줘";
    const close = el("button", "save-close", "닫기");
    close.type = "button";
    close.addEventListener("click", () => wrap.remove());
    wrap.addEventListener("click", (e) => { if (e.target === wrap) wrap.remove(); });
    box.append(img, msg, close);
    wrap.append(box);
    document.body.append(wrap);
  };
  reader.readAsDataURL(blob);
}

$("resetBtn").addEventListener("click", () => {
  if (!confirm("입력한 내용을 전부 지울까?")) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  location.reload();
});

// ----- 시작 -----
document.title = TEXT.title;
document.querySelector("h1").textContent = TEXT.title;
// 오른쪽 위 "다른 결산 하러 가기" 링크 (↗ 아이콘은 이모지 대신 선으로 그림)
// 스포츠 주소에 ?v=2를 붙이는 이유: 예전에 /sports → / 로 잘못 넘어가던 기록이 브라우저에 남아 있는 사람도 제대로 가게
if ($("modeLink")) {
  $("modeLink").href = TEXT.otherHref;
  $("modeLink").innerHTML =
    `<span>${TEXT.otherLabel}</span>` +
    `<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
buildInputs();
renderCard();
renderMyTeamPanel();
if ($("myTeamBtn")) $("myTeamBtn").addEventListener("click", () => openSheet("team"));
if (MODE === "sports" && !state.teamAsked) {
  state.teamAsked = true; // 처음 한 번만
  persist();
  openSheet("team");
}
loadDockIcons();
fitPreview();
document.fonts.ready.then(() => {
  fitPreview();
  applyGlass();
});
