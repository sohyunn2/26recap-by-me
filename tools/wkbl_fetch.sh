#!/bin/bash
# WKBL(여자프로농구) 2026년 경기 일정·결과 받기
# 실행: bash tools/wkbl_fetch.sh   → data/raw/wkbl-*.html
#  - 2025-2026 시즌(season_gu=046): 2026년 1~4월 정규리그 (플레이오프는 안 넣음)
#  - 2026-2027 시즌(season_gu=047): 2026년 11~12월
cd "$(dirname "$0")/.."
mkdir -p data/raw
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
get() { # $1 season  $2 ym  $3 gun (1=정규리그)
  out="data/raw/wkbl-$1-$2-g$3.html"
  curl -sL -m 30 -A "$UA" -e "https://www.wkbl.or.kr/game/sch/schedule1.asp" \
    "https://www.wkbl.or.kr/game/sch/inc_list_1_new.asp?season_gu=$1&ym=$2&viewType=2&gun=$3" -o "$out"
  echo "$1 $2 (gun$3): $(wc -c < "$out") bytes"
  sleep 1
}
for ym in 202601 202602 202603 202604; do get 046 $ym 1; done
for ym in 202611 202612; do get 047 $ym 1; done
