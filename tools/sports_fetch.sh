#!/bin/bash
# 농구(KBL) · 배구(V리그 남/여) 경기 결과 원본 받아오기
# 실행: 프로젝트 폴더에서  bash tools/sports_fetch.sh
# 26-27 시즌은 진행 중이라, 나중에 최신 결과로 바꾸고 싶을 때 다시 실행하면 됨
cd "$(dirname "$0")/.." || exit 1
mkdir -p data/raw

echo "== 농구 KBL (2026년 1~12월) =="
for m in 01 02 03 04 05 06 07 08 09 10 11 12; do
  last=$(date -j -v+1m -v-1d -f "%Y%m%d" "2026${m}01" "+%d" 2>/dev/null || echo 31)
  curl -s -m 30 -G "https://api.kbl.or.kr/match/list" \
    --data-urlencode "fromDate=2026${m}01" --data-urlencode "toDate=2026${m}${last}" \
    --data-urlencode "tcodeList=all" --data-urlencode "seasonGrade=1" \
    -H "Accept: application/json, text/plain, */*" -H "Accept-Language: ko-KR" \
    -H "channel: WEB" -H "teamcode: XX" -H "lang: ko" -H "X-Requested-With: XMLHttpRequest" \
    -H "Origin: https://www.kbl.or.kr" -H "Referer: https://www.kbl.or.kr/" -H "User-Agent: Mozilla/5.0" \
    -o "data/raw/kbl-$m.json"
  echo "KBL ${m}월: $(wc -c < "data/raw/kbl-$m.json") bytes"
  sleep 1
done

echo "== 배구 V리그 (25-26, 26-27 시즌 / 남·여 / 정규·준PO·PO·챔결) =="
for sc in 022 023; do            # 022 = 2025-26, 023 = 2026-27
  for g in 1 2; do               # 1 = 남자부, 2 = 여자부
    for lc in 201 204 202 203; do  # 201 정규, 204 준PO, 202 PO, 203 챔결
      curl -s -m 30 -G "https://user-api.kovo.co.kr/stat/game-schedule" \
        --data-urlencode "gcode=001" --data-urlencode "seasonCode=$sc" --data-urlencode "leagueCode=$lc" \
        --data-urlencode "gender=$g" --data-urlencode "size=500" \
        -H "Accept: application/json, text/plain, */*" -H "Accept-Language: ko-KR" \
        -H "Origin: https://kovo.co.kr" -H "Referer: https://kovo.co.kr/" -H "User-Agent: Mozilla/5.0" \
        -o "data/raw/kovo-$sc-$g-$lc.json"
      echo "V리그 $sc 시즌 / 성별 $g / 리그 $lc: $(wc -c < "data/raw/kovo-$sc-$g-$lc.json") bytes"
      sleep 1
    done
  done
done
echo "== 축구 K리그1 (2026 시즌, 2~12월) =="
for lg in 1; do                  # 1 = K리그1 (2부 K리그2는 2로 바꾸면 됨)
  for m in 02 03 04 05 06 07 08 09 10 11 12; do
    curl -s -m 30 -X POST "https://www.kleague.com/getScheduleList.do" \
      -H "Content-Type: application/json; charset=utf-8" -H "Accept: application/json, text/plain, */*" \
      -H "Accept-Language: ko-KR" -H "Origin: https://www.kleague.com" -H "Referer: https://www.kleague.com/schedule.do" \
      -H "User-Agent: Mozilla/5.0" \
      --data "{\"year\":\"2026\",\"month\":\"$m\",\"leagueId\":\"$lg\"}" \
      -o "data/raw/kleague-$lg-$m.json"
    echo "K리그$lg ${m}월: $(wc -c < "data/raw/kleague-$lg-$m.json") bytes"
    sleep 1
  done
done
echo "끝! Claude한테 다 받았다고 말해줘"
