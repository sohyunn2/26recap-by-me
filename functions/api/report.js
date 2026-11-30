// Cloudflare Pages Functions: POST /api/report
// 사이트의 "오류 신고" 팝업 → 이 함수 → 디스코드 채널로 전달
// 디스코드 웹후크 주소는 코드에 안 쓰고, Cloudflare 설정의 환경 변수 DISCORD_WEBHOOK_URL 에 넣어둠 (밖에 노출 X)

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

// 우리 사이트에서 온 요청만 받기 (다른 사이트에서 몰래 보내는 거 막기)
const ALLOWED = ["https://26recap-by-me.pages.dev", "http://localhost"];
const allowedOrigin = (origin) =>
  !origin || ALLOWED.some((a) => origin === a || origin.startsWith(a + ":")) || /^https:\/\/[a-z0-9-]+\.26recap-by-me\.pages\.dev$/.test(origin);

export async function onRequestPost({ request, env }) {
  if (!env.DISCORD_WEBHOOK_URL) return json({ ok: false, error: "not_configured" }, 500);
  if (!allowedOrigin(request.headers.get("origin"))) return json({ ok: false, error: "forbidden" }, 403);

  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  if (d.website) return json({ ok: true }); // 봇만 채우는 숨은 칸 → 조용히 무시

  const clip = (v, n) => String(v ?? "").trim().slice(0, n);
  const message = clip(d.message, 1000);
  if (message.length < 2) return json({ ok: false, error: "empty" }, 400);
  if (clip(d.device, 100).length < 2) return json({ ok: false, error: "no_device" }, 400);

  const or = (v) => v || "-"; // 디스코드는 빈 칸을 못 받음
  const mode = d.mode === "sports" ? "스포츠" : "덕질";
  const fields = [
    { name: "버전", value: mode, inline: true },
    { name: "직접 쓴 기기·브라우저", value: or(clip(d.device, 100)), inline: true },
    { name: "화면 크기", value: or(clip(d.screen, 40)), inline: true },
    { name: "나라", value: or(request.headers.get("cf-ipcountry")), inline: true },
    { name: "자동 기기 정보 (User-Agent)", value: "```" + or(clip(d.ua, 900)) + "```" },
  ];

  const res = await fetch(env.DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username: "연말결산 오류 신고",
      allowed_mentions: { parse: [] }, // 신고 내용에 @everyone 써도 알림 폭탄 안 가게
      embeds: [
        {
          title: `🛠 ${mode} 버전 오류 신고`,
          description: message,
          color: d.mode === "sports" ? 0x6fa8ef : 0xf2a7c3,
          fields,
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });
  if (!res.ok) return json({ ok: false, error: "discord_" + res.status }, 502);
  return json({ ok: true });
}

// POST 말고 다른 방식으로 오면 거절
export const onRequest = () => json({ ok: false, error: "method" }, 405);
