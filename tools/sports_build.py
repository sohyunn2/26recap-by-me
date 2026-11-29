# data/raw/kbl-*.json, kovo-*.json → data/kbl-2026.json, data/vleague-m-2026.json, data/vleague-w-2026.json
# 실행: python3 tools/sports_build.py   (sports_fetch.sh 다시 돌린 뒤에도 이걸 다시 실행)
# 형식은 kbo-2026.json과 같음: { "2026-03-05": [ {away, home, as, hs, stadium, series, note}, ... ] }
import json, glob, os, datetime
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
short = lambda name: (name or "").split(" ")[-1]  # "고양 소노" → "소노"

def save(path, games):
    for d in games: games[d].sort(key=lambda g: g.get("_t", ""))
    for v in games.values():
        for g in v: g.pop("_t", None)
    json.dump(dict(sorted(games.items())), open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    teams = sorted({g[k] for v in games.values() for g in v for k in ("away", "home")})
    print(f"{path}: 날짜 {len(games)}일, 경기 {sum(len(v) for v in games.values())}개, 팀 {teams}")

# ---- 농구 KBL ----
# 팀 코드 → 이름 하나로 통일 ("고양소노"/"고양 소노" → "소노")
KBL_TEAMS = {"50": "LG", "70": "정관장", "16": "DB", "55": "SK", "66": "소노",
             "60": "KCC", "06": "KT", "6": "KT", "10": "현대모비스", "64": "한국가스공사", "35": "삼성"}
kbl = {}
for path in sorted(glob.glob("data/raw/kbl-*.json")):
    rows = json.load(open(path, encoding="utf-8"))
    for r in rows if isinstance(rows, list) else []:
        if r.get("isEnded") != 1 or r.get("seasonGrade") != 1: continue  # 끝난 1군 경기만
        d = r["gameDate"]; day = f"{d[:4]}-{d[4:6]}-{d[6:]}"
        if not day.startswith("2026"): continue
        a, h = KBL_TEAMS.get(str(r.get("tcodeA"))), KBL_TEAMS.get(str(r.get("tcodeH")))
        if not a or not h: continue  # EASL(외국 팀)·올스타전 제외 → KBL 10개 팀끼리 경기만
        g = {"away": a, "home": h, "as": r["scoreA"], "hs": r["scoreH"],
             "stadium": r.get("stadiumname") or "", "series": "regular", "_t": r.get("gameStart") or ""}
        cat = r.get("seasonCategoryName") or ""
        if cat and cat != "정규시즌": g["series"] = "post"; g["note"] = cat
        kbl.setdefault(day, []).append(g)
save("data/kbl-2026.json", kbl)

# ---- 배구 V리그 ----
LEAGUE = {"201": "", "204": "준PO", "202": "PO", "203": "챔결"}
for gender, out in (("1", "data/vleague-m-2026.json"), ("2", "data/vleague-w-2026.json")):
    vl = {}
    for path in sorted(glob.glob(f"data/raw/kovo-*-{gender}-*.json")):
        lc = path.rsplit("-", 1)[1].split(".")[0]
        data = json.load(open(path, encoding="utf-8"))
        for r in ((data.get("payload") or {}).get("content") or []):
            day = r.get("gdate") or ""
            if not day.startswith("2026"): continue
            if not (r.get("hspoint") or r.get("aspoint")): continue  # 아직 안 한 경기
            g = {"away": r["asname"], "home": r["hsname"], "as": r["aspoint"], "hs": r["hspoint"],
                 "stadium": r.get("place") or "", "series": "post" if LEAGUE.get(lc) else "regular", "_t": r.get("gstime") or ""}
            if LEAGUE.get(lc): g["note"] = LEAGUE[lc]
            vl.setdefault(day, []).append(g)
    save(out, vl)
