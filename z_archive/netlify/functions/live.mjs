/**
 * LIPAS Netlify function — public stub.
 * Production live.mjs proxies NOAA/NASA feeds and runs body-specific
 * nowcasts. Proprietary forecast / magnetosphere math is not published.
 */
const UA = "Mozilla/5.0 (compatible; LIPAS-public/3)";

export async function handler(event) {
  const path = (event.path || "").replace(/^\/\.netlify\/functions\/live/, "") || "/";
  if (path.endsWith("/health") || event.rawQuery === "health") {
    return json({ ok: true, public_mirror: true, ua: UA });
  }
  return json(
    {
      error: "forecast_engine_private",
      message:
        "This GitHub mirror does not include the production live forecast engine. Use https://lipas.netlify.app",
      path,
    },
    501
  );
}

function json(body, status = 200) {
  return {
    statusCode: status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
    },
    body: JSON.stringify(body),
  };
}
