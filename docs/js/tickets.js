// =====================================================
//  The two tickets inside the envelope (same design as the printed ones).
//  Drawn at 900 × 340 and scaled to fit. The words come from the locked config.
// =====================================================
const TICKET_DINO = `<svg aria-hidden="true" viewBox="0 0 400 290" style="position:absolute;right:12px;bottom:8px;width:400px;height:290px;opacity:.4" fill="none" stroke="#e9dcb0" stroke-linecap="round" stroke-linejoin="round">
<g stroke="#8a8068" stroke-width="2"><path d="M190 110 L190 282 M258 112 L258 282 M325 92 L325 140 L258 140"/><rect x="120" y="281" width="200" height="5" fill="#8a8068"/></g>
<g opacity=".55" stroke-width="6"><path d="M192 112 L212 168 L196 228 L206 262"/><path d="M206 262 L232 268 M206 262 L222 273 M206 262 L190 266" stroke-width="3"/></g>
<path d="M10 175 Q100 120 190 105 Q230 95 270 100 C290 98 300 85 305 72" stroke-width="5"/>
<g stroke-width="2.5"><path d="M28 164 l-1 -4 M46 155 l-1 -5 M64 146 l-1 -6 M82 137 l-1 -7 M100 130 l-1 -8 M118 123 l-1 -9 M136 118 l-1 -10 M154 113 l-1 -11 M172 108 l-1 -12"/><path d="M28 164 l2 4 M46 155 l2 5 M64 146 l2 6 M82 137 l2 7 M100 130 l2 8 M118 123 l2 9 M136 118 l2 9 M154 113 l2 9"/><path d="M205 101 l0 -14 M220 98 l0 -15 M235 97 l0 -15 M250 98 l0 -14 M264 99 l1 -12 M282 96 l3 -9 M294 88 l4 -8"/></g>
<g stroke-width="3"><path d="M205 103 Q214 128 202 152"/><path d="M220 100 Q232 130 219 160"/><path d="M235 99 Q248 130 236 162"/><path d="M250 100 Q262 128 253 157"/><path d="M263 101 Q273 124 267 146"/></g>
<path d="M168 102 Q190 84 216 98 Q202 114 176 113 Z" fill="#e9dcb0" stroke-width="2"/>
<path d="M198 112 L212 150 L222 155" stroke-width="5"/>
<path d="M196 110 L184 170 L200 230 L196 262" stroke-width="7"/>
<path d="M196 262 L224 268 M196 262 L214 274 M196 262 L178 267" stroke-width="3.5"/>
<circle cx="184" cy="170" r="5" fill="#e9dcb0"/><circle cx="200" cy="230" r="4" fill="#e9dcb0"/>
<path d="M268 118 L277 136 L286 139 M277 136 L282 144" stroke-width="2.5"/>
<path d="M302 70 L304 56 L330 46 L360 46 L382 52 L394 62 L394 74 L360 78 L330 80 L312 82 Z" fill="#e9dcb0" stroke-width="2"/>
<circle cx="340" cy="58" r="6" fill="#1b1a14" stroke="none"/><ellipse cx="364" cy="63" rx="9" ry="5" fill="#1b1a14" stroke="none"/><ellipse cx="318" cy="68" rx="6" ry="7" fill="#1b1a14" stroke="none"/>
<path d="M346 79 L349 87 L352 79 Z M356 78 L359 86 L362 78 Z M366 77 L369 85 L372 77 Z M376 76 L379 84 L382 76 Z M386 75 L388 82 L390 75 Z" fill="#e9dcb0" stroke-width="1"/>
<path d="M312 88 L336 95 L388 93 L386 101 L336 105 L316 98 Z" fill="#e9dcb0" stroke-width="2"/>
<path d="M350 94 L353 87 L356 94 Z M360 94 L363 87 L366 94 Z M370 94 L373 87 L376 94 Z M380 93 L383 87 L386 93 Z" fill="#e9dcb0" stroke-width="1"/>
</svg>`;

const TICKET_ICONS = {
  guest: `<path d="M3 21h18"/><path d="M5 21V10M9 21V10M15 21V10M19 21V10"/><path d="M2 10l10-6 10 6z"/>`,
  host: `<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>`
};

function ticketHTML(kind) {
  const tk = { icon: TICKET_ICONS[kind], ...ANNIV.tickets[kind] }, a = tk.accent;
  const field = ([k, v]) => `<div style="display:flex;flex-direction:column;gap:4px"><p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#a89d7c">${k}</p><p style="margin:0;font-size:18px;font-weight:700;white-space:nowrap">${v}</p></div>`;
  const code = tk.code ? `<div style="display:flex;flex-direction:column;gap:4px;padding:6px 12px;margin:-6px 0;border:1.5px solid ${a};border-radius:10px;background:rgba(27,26,20,.75)"><p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${a}">${t("accessCode")}</p><p style="margin:0;font-size:18px;font-weight:700;letter-spacing:1px;overflow-wrap:anywhere">${tk.code}</p></div>` : "";
  return `<div class="tk-card" style="width:900px;height:340px;box-sizing:border-box;display:flex;background:#1b1a14;border-radius:18px;overflow:hidden;font-family:'Space Mono','Fira Mono',monospace;color:#f3e9c6;position:relative;line-height:1.3">
  <div style="flex:1 1 auto;min-width:0;box-sizing:border-box;padding:34px 40px;display:flex;flex-direction:column;justify-content:space-between;position:relative;border-right:3px dashed ${a}">
    ${TICKET_DINO}
    <div style="display:flex;align-items:center;gap:12px"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${tk.icon}</svg><p style="margin:0;font-size:13px;letter-spacing:4px;text-transform:uppercase;color:${a};font-weight:700">${tk.kicker}</p></div>
    <div style="display:flex;flex-direction:column;gap:6px;position:relative"><p style="margin:0;font-family:'Abril Fatface','Noto Serif Display',serif;font-size:${t("museumSize")}px;line-height:1;white-space:nowrap;color:#f3e9c6">${t("museum")}</p><p style="margin:0;font-size:17px;color:#d8cba2">${tk.sub}</p></div>
    <div style="display:flex;flex-wrap:wrap;column-gap:${tk.code ? 26 : 40}px;row-gap:16px;position:relative">${tk.fields.map(field).join("")}${code}</div>
  </div>
  <div class="tk-stub" style="flex:0 0 210px;box-sizing:border-box;padding:30px 24px;background:${a};color:#1b1a14;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center">
    <p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;font-weight:700">${tk.noLabel}</p>
    <p style="margin:0;font-family:'Abril Fatface','Noto Serif Display',serif;font-size:48px;line-height:1">${tk.no}</p>
    <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><p style="margin:0;font-family:'Abril Fatface','Noto Serif Display',serif;font-size:22px;line-height:1">${t("scanMe")}</p>
      <div style="width:114px;height:114px;box-sizing:border-box;border-radius:57px;border:3px dashed #1b1a14;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1b1a14" stroke-width="2" stroke-linecap="round"><path d="M6 8.5a5 5 0 0 1 0 7"/><path d="M9.5 6a9 9 0 0 1 0 12"/><path d="M13 3.5a13 13 0 0 1 0 17"/></svg><p style="margin:0;font-size:11px;line-height:1.2">${t("nfc")}</p></div></div>
    <p style="margin:0;font-size:12px;line-height:1.5;font-weight:700">${tk.foot}</p>
  </div>
</div>`;
}
