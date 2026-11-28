# data/raw/*.json (KBO 일정 원본) → data/kbo-2026.json (사이트에서 쓰는 경기 결과)
# 실행: python3 tools/kbo_build.py
import json, re, glob, os
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
strip = lambda h: re.sub(r"<[^>]+>", "", h or "").strip()
games = {}
for path in sorted(glob.glob("data/raw/*.json")):
    series = "post" if "post" in os.path.basename(path) else "regular"
    data = json.load(open(path, encoding="utf-8"))
    day = None
    for r in data.get("rows", []):
        cells = r["row"]
        for c in cells:
            if c.get("Class") == "day":
                m = re.match(r"(\d\d)\.(\d\d)", strip(c["Text"]))
                if m: day = f"2026-{m.group(1)}-{m.group(2)}"
        play = next((c for c in cells if c.get("Class") == "play"), None)
        if not play or not day: continue
        spans = re.findall(r"<span[^>]*>(.*?)</span>", play["Text"])
        teams = re.findall(r"^<span>(.*?)</span>|<span>([^<]*)</span>$", play["Text"])
        away = strip(re.match(r"<span>(.*?)</span>", play["Text"]).group(1))
        home = strip(re.search(r"<span>([^<]*)</span>$", play["Text"]).group(1))
        score = re.search(r"<em>(.*?)</em>", play["Text"])
        nums = re.findall(r">(\d+)<", score.group(1)) if score else []
        gid = re.search(r"gameId=(\w+)", json.dumps(cells, ensure_ascii=False))
        g = {"away": away, "home": home, "stadium": strip(cells[-2]["Text"]), "series": series}
        if len(nums) == 2: g["as"], g["hs"] = int(nums[0]), int(nums[1])
        note = strip(cells[-1]["Text"])
        if note and note != "-": g["note"] = note
        if gid and gid.group(1)[-1] in "12": g["dh"] = int(gid.group(1)[-1])  # 더블헤더 1·2차전
        games.setdefault(day, []).append(g)
json.dump(games, open("data/kbo-2026.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
total = sum(len(v) for v in games.values()); played = sum(1 for v in games.values() for g in v if "as" in g)
print(f"날짜 {len(games)}일, 경기 {total}개 (점수 있는 경기 {played}개)")
