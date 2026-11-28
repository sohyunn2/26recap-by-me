#!/bin/bash
# KBO 2026 경기 결과 원본 받아오기 (한 번만 실행하면 됨)
# 실행: 프로젝트 폴더에서  bash tools/kbo_fetch.sh
# 결과: data/raw/ 폴더에 월별 JSON 저장 → Claude가 읽어서 data/kbo-2026.json으로 정리

cd "$(dirname "$0")/.." || exit 1
mkdir -p data/raw
URL="https://www.koreabaseball.com/ws/Schedule.asmx/GetScheduleList"

fetch() { # $1 = 파일 이름, $2 = 시리즈 코드, $3 = 월
  curl -s -m 30 -X POST "$URL" \
    -H "Content-Type: application/x-www-form-urlencoded; charset=UTF-8" \
    -H "X-Requested-With: XMLHttpRequest" \
    -H "Referer: https://www.koreabaseball.com/Schedule/Schedule.aspx" \
    -H "User-Agent: Mozilla/5.0" \
    --data "leId=1&srIdList=$2&seasonId=2026&gameMonth=$3&teamId=" \
    -o "data/raw/$1-$3.json"
  echo "$1 $3월: $(wc -c < "data/raw/$1-$3.json") bytes"
  sleep 1
}

for m in 03 04 05 06 07 08 09 10; do fetch regular "0,9,6" "$m"; done   # 정규시즌
for m in 10 11; do fetch post "3,4,5,7" "$m"; done                    # 포스트시즌
echo "끝! Claude한테 다 받았다고 말해줘"
