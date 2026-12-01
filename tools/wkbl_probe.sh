#!/bin/bash
# WKBL(여자프로농구) 일정 페이지가 어떻게 생겼는지 먼저 받아보는 스크립트 (한 번만 실행)
# 실행: bash tools/wkbl_probe.sh   → data/raw/wkbl-probe-*.html 생김
cd "$(dirname "$0")/.."
mkdir -p data/raw
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
curl -sL -m 30 -A "$UA" "https://www.wkbl.or.kr/game/sch/schedule1.asp" -o data/raw/wkbl-probe-schedule.html
echo "일정 페이지: $(wc -c < data/raw/wkbl-probe-schedule.html) bytes"
curl -sL -m 30 -A "$UA" "https://www.wkbl.or.kr/game/sch/schedule1.asp?ym=202601" -o data/raw/wkbl-probe-202601.html
echo "2026년 1월: $(wc -c < data/raw/wkbl-probe-202601.html) bytes"
curl -sL -m 30 -A "$UA" "https://www.wkbl.or.kr/main/main.asp" -o data/raw/wkbl-probe-main.html
echo "메인: $(wc -c < data/raw/wkbl-probe-main.html) bytes"
echo "끝! Claude한테 말해줘"
