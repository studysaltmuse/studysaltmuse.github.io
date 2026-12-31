/* Museの工房 評価ボタン — 全作品共通
   評価は localStorage "muse-workshop-ratings-v1" に {slug:"up"|"down"} で保存され、
   工房ハブ（https://studysaltmuse.github.io/）の件数・絞り込みと共有される。 */
(() => {
  "use strict";
  const KEY = "muse-workshop-ratings-v1";
  // 評価受け口（Cloudflare Workers）のデプロイ先。空の間は送信しない。
  // デプロイしたら "https://<worker>.workers.dev/rate" を入れる（RATINGS.md参照）。
  const ENDPOINT = "https://muse-workshop-ratings.studysaltmuse.workers.dev/rate";
  const CLIENT_KEY = "muse-workshop-client-v1";
  let ephemeralId = "";
  function newClientId() {
    return (crypto.randomUUID ? crypto.randomUUID()
      : "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14)).replace(/-/g, "");
  }
  function clientId() {
    try {
      let id = localStorage.getItem(CLIENT_KEY);
      if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
        id = newClientId();
        localStorage.setItem(CLIENT_KEY, id);
      }
      return id;
    } catch (_) {
      // 保存できない環境では固定値を共有せず、このページ限りの固有IDを使う
      if (!ephemeralId) ephemeralId = newClientId();
      return ephemeralId;
    }
  }
  const slug = location.pathname.split("/").filter(Boolean)[0] || "";
  if (!slug || document.getElementById("muse-rating")) return;

  let ratings = {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (typeof k === "string" && (v === "up" || v === "down")) ratings[k] = v;
      }
    }
  } catch (_) { ratings = {}; }

  const style = document.createElement("style");
  style.textContent = `
    #muse-rating{position:fixed;right:max(12px,env(safe-area-inset-right));
      bottom:max(12px,env(safe-area-inset-bottom));z-index:9999;
      display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:6px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:6px 8px 6px 14px;
      background:rgba(15,23,42,.88);color:#f4f7ff;border:1px solid rgba(255,255,255,.22);
      border-radius:999px;box-shadow:0 12px 32px rgba(0,0,0,.35);
      backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
      font-family:system-ui,-apple-system,"Hiragino Sans",sans-serif;font-size:13px;font-weight:800}
    #muse-rating .label{white-space:nowrap;opacity:.92}
    #muse-rating button{box-sizing:border-box;min-width:52px;min-height:48px;padding:8px 10px;border-radius:999px;
      border:1px solid rgba(255,255,255,.28);background:transparent;color:#f4f7ff;
      font:inherit;cursor:pointer;transition:transform .12s ease,background .12s ease}
    #muse-rating button:hover{background:rgba(255,255,255,.14)}
    #muse-rating button:active{transform:scale(.96)}
    #muse-rating button:focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}
    #muse-rating button.up[aria-pressed="true"]{background:rgba(52,211,153,.32);border-color:#34d399}
    #muse-rating button.down[aria-pressed="true"]{background:rgba(251,113,133,.32);border-color:#fb7185}
    #muse-rating a{color:#7dd3fc;text-decoration:none;white-space:nowrap;padding:6px 8px;min-height:48px;box-sizing:border-box;display:inline-flex;align-items:center}
    #muse-rating a:focus-visible{outline:3px solid #7dd3fc;outline-offset:2px;border-radius:8px}
    @media (prefers-reduced-motion:reduce){#muse-rating button{transition:none}}
  `;
  document.head.appendChild(style);

  const box = document.createElement("div");
  box.id = "muse-rating";
  box.setAttribute("aria-label", "この作品の評価");
  box.innerHTML =
    '<span class="label">この作品</span>' +
    '<button type="button" class="up" aria-pressed="false" aria-label="高評価">👍 高</button>' +
    '<button type="button" class="down" aria-pressed="false" aria-label="低評価">👎 低</button>' +
    '<a href="https://studysaltmuse.github.io/#projects" aria-label="工房ハブで評価一覧を見る">工房</a>';
  document.body.appendChild(box);

  const upBtn = box.querySelector(".up");
  const downBtn = box.querySelector(".down");
  const label = box.querySelector(".label");
  function render() {
    upBtn.setAttribute("aria-pressed", String(ratings[slug] === "up"));
    downBtn.setAttribute("aria-pressed", String(ratings[slug] === "down"));
    const base = ratings[slug] === "up" ? "👍 高評価済み"
      : ratings[slug] === "down" ? "👎 低評価済み" : "この作品";
    // 受け口未接続の間は、送信済みと誤解されないよう端末保存であることを出す
    label.textContent = ENDPOINT ? base : base + "（端末保存）";
  }
  for (const [btn, value] of [[upBtn, "up"], [downBtn, "down"]]) {
    btn.addEventListener("click", () => {
      const before = ratings[slug];
      if (before === value) delete ratings[slug];
      else ratings[slug] = value;
      try {
        localStorage.setItem(KEY, JSON.stringify(ratings));
      } catch (_) {
        if (before) ratings[slug] = before; else delete ratings[slug];
        render();
        label.textContent = "保存できませんでした";
        return;
      }
      render();
      if (ENDPOINT) {
        // 受け口へ自動送信。失敗しても端末内の評価は残し、成功したように見せない。
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, rating: ratings[slug] || null, clientId: clientId() }),
          keepalive: true,
        }).then((res) => {
          if (!res.ok) label.textContent = "送信できませんでした（端末には保存済み）";
        }).catch(() => {
          label.textContent = "送信できませんでした（端末には保存済み）";
        });
      }
    });
  }
  render();
})();
