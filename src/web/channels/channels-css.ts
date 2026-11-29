// Feuille des canaux de messagerie (carte de canal, QR à scanner, garde-fous), classes `omni-ch-*`. Couleurs = jetons du thème (`--o-*`) et teintes sémantiques,
// jamais une valeur en dur ; cibles de 44 px ; aucun mouvement sous `prefers-reduced-motion`. Posée une fois dans <head> au chargement du module.
import { ACCENT, BG, BG2, BORDER, BORDER_STRONG, CARD, CARD_ELEVATED, DIM, FONT_TITLE, FONT_UI, ON_ACCENT, TXT } from "../theme";
import { toneColor } from "../pastille-model";

const OK = toneColor("success"), WARN = toneColor("warning"), BAD = toneColor("danger");
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

export const CHANNELS_CSS = `
.omni-ch-card{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;min-height:64px;padding:10px 14px;border:1px solid ${BORDER};border-radius:var(--o-radius-lg,12px);background:${CARD};color:${TXT};font-family:${FONT_UI};text-align:left}
button.omni-ch-card{cursor:pointer;transition:background .12s,border-color .12s}
button.omni-ch-card:hover{background:${CARD_ELEVATED}}
.omni-ch-card[aria-current="true"]{border-color:${ACCENT};background:${mix(ACCENT, 10)}}
.omni-ch-card:focus-visible,.omni-ch-btn:focus-visible,.omni-ch-stepper button:focus-visible,.omni-ch-stepper input:focus-visible,.omni-ch-sel:focus-visible,.omni-ch-sw:focus-visible{outline:2px solid ${ACCENT}!important;outline-offset:2px}
.omni-ch-ico{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:10px;background:${CARD_ELEVATED};color:${DIM}}
.omni-ch-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;line-height:1.3}
.omni-ch-name{font-family:${FONT_TITLE};font-size:1rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.omni-ch-sub{font-size:.875rem;color:${DIM};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.omni-ch-pills{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}
.omni-ch-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;font-size:.875rem;font-weight:600;border:1px solid ${BORDER};color:${DIM};white-space:nowrap}
.omni-ch-pill[data-tone="ok"]{color:${OK};border-color:${mix(OK, 40)};background:${mix(OK, 12)}}
.omni-ch-pill[data-tone="warn"]{color:${WARN};border-color:${mix(WARN, 40)};background:${mix(WARN, 12)}}
.omni-ch-pill[data-tone="bad"]{color:${BAD};border-color:${mix(BAD, 40)};background:${mix(BAD, 12)}}
.omni-ch-pill[data-tone="acc"]{color:${ACCENT};border-color:${mix(ACCENT, 40)};background:${mix(ACCENT, 12)}}
.omni-ch-dot{width:8px;height:8px;border-radius:50%;background:currentColor}
.omni-ch-pill[data-live="true"] .omni-ch-dot{animation:omni-ch-pulse 1.8s ease-in-out infinite}
@keyframes omni-ch-pulse{50%{opacity:.35;transform:scale(.8)}}
@media (prefers-reduced-motion:reduce){.omni-ch-pill[data-live="true"] .omni-ch-dot{animation:none}}
.omni-ch-actions{display:flex;flex-wrap:wrap;gap:8px}
.omni-ch-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:var(--o-radius-lg,12px);border:1px solid ${BORDER_STRONG};background:transparent;color:${TXT};font:inherit;font-size:.9375rem;font-weight:700;cursor:pointer}
.omni-ch-btn:hover:not(:disabled){background:${CARD_ELEVATED}}
.omni-ch-btn[data-tone="primary"]{background:${ACCENT};border-color:${ACCENT};color:${ON_ACCENT}}
.omni-ch-btn[data-tone="danger"]{color:${BAD};border-color:${mix(BAD, 55)}}
.omni-ch-btn:disabled{opacity:.5;cursor:default}
.omni-ch-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.omni-ch-qrbox:focus{outline:none}.omni-ch-qrbox:focus-visible{outline:2px solid ${ACCENT};outline-offset:4px;border-radius:12px}
.omni-ch-qrbox{display:flex;flex-direction:column;align-items:center;gap:16px;padding:8px 0}
.omni-ch-qr{display:grid;place-items:center;width:240px;height:240px;border-radius:16px;background:white;padding:16px;box-sizing:border-box}
.omni-ch-qr svg{display:block;width:100%;height:100%}
.omni-ch-qr[data-ghost="true"]{background:${CARD_ELEVATED};border:1px dashed ${BORDER_STRONG}}
.omni-ch-qr[data-ghost="true"][data-old="true"]{opacity:.5}
.omni-ch-qr[data-ghost="true"] span{width:32px;height:32px;border-radius:50%;border:3px solid ${BORDER_STRONG};border-top-color:${ACCENT};animation:omni-ch-spin 1s linear infinite}
@keyframes omni-ch-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.omni-ch-qr[data-ghost="true"] span{animation:none}}
.omni-ch-done{display:flex;flex-direction:column;align-items:center;gap:10px;min-height:240px;justify-content:center;font-weight:700;text-align:center}
.omni-ch-tick{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;color:${OK};background:${mix(OK, 14)}}
.omni-ch-tick[data-tone="bad"]{color:${BAD};background:${mix(BAD, 14)}}
.omni-ch-steps{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:.9375rem;color:${DIM};max-width:320px}
.omni-ch-guards{display:flex;flex-direction:column;gap:20px;font-family:${FONT_UI};color:${TXT}}
.omni-ch-sec h3{margin:0 0 8px;font-family:${FONT_TITLE};font-size:.875rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${DIM}}
.omni-ch-panel{border:1px solid ${BORDER};border-radius:var(--o-radius-lg,12px);background:${CARD};padding:4px 14px}
.omni-ch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:6px 0;border-bottom:1px solid ${BORDER}}
.omni-ch-row:last-child{border-bottom:0}
.omni-ch-row>label,.omni-ch-row>span.omni-ch-lbl{font-size:.9375rem;font-weight:600}
.omni-ch-ctl{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.omni-ch-stepper{display:flex;align-items:center;gap:6px}
.omni-ch-stepper button{width:44px;height:44px;border-radius:50%;border:1px solid ${BORDER_STRONG};background:${CARD_ELEVATED};color:${TXT};font-size:1.25rem;cursor:pointer}
.omni-ch-stepper button:disabled{opacity:.4;cursor:default}
.omni-ch-stepper input{width:72px;height:44px;box-sizing:border-box;text-align:center;border-radius:10px;border:1px solid ${BORDER_STRONG};background:${BG};color:${TXT};font:inherit;font-size:1rem}
.omni-ch-stepper input[aria-invalid="true"]{border-color:${BAD}}
.omni-ch-unit{font-size:.875rem;color:${DIM};min-width:2em}
.omni-ch-err{font-size:.875rem;color:${BAD}}
.omni-ch-sel{min-height:44px;padding:0 10px;border-radius:10px;border:1px solid ${BORDER_STRONG};background:${BG};color:${TXT};font:inherit;font-size:1rem}
.omni-ch-sw{position:relative;width:52px;height:44px;border:0;background:transparent;cursor:pointer;padding:0}
.omni-ch-sw::before{content:"";position:absolute;left:0;top:10px;width:52px;height:24px;border-radius:999px;background:${BORDER_STRONG};transition:background .2s}
.omni-ch-sw[aria-checked="true"]::before{background:${ACCENT}}
.omni-ch-sw i{position:absolute;left:4px;top:14px;width:16px;height:16px;border-radius:50%;background:${BG};transition:transform .2s;box-shadow:0 0 0 1px ${BORDER}}
.omni-ch-sw[aria-checked="true"] i{transform:translateX(28px);background:${ON_ACCENT}}
.omni-ch-sw:disabled{opacity:.5;cursor:default}
@media (prefers-reduced-motion:reduce){.omni-ch-sw::before,.omni-ch-sw i{transition:none}}
.omni-ch-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.omni-ch-meter{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid ${BORDER};border-radius:var(--o-radius-lg,12px);background:${CARD};font-size:.875rem;color:${DIM}}
.omni-ch-meter b{font-size:1.125rem;color:${TXT};font-variant-numeric:tabular-nums}
.omni-ch-meter[data-warn="true"]{border-color:${mix(WARN, 55)}}
.omni-ch-meter[data-warn="true"] b{color:${WARN}}
.omni-ch-meter i{display:block;height:4px;border-radius:2px;background:${BORDER};overflow:hidden}
.omni-ch-meter u{display:block;height:100%;background:${ACCENT};text-decoration:none}
.omni-ch-meter[data-warn="true"] u{background:${WARN}}
.omni-ch-chips{display:flex;flex-wrap:wrap;gap:6px}
.omni-ch-chip{min-width:44px;height:32px;display:inline-grid;place-items:center;padding:0 10px;border-radius:999px;border:1px solid ${BORDER};font-size:.875rem;font-variant-numeric:tabular-nums;color:${DIM}}
.omni-ch-chip[data-state="current"]{border-color:${ACCENT};color:${TXT};font-weight:700}
.omni-ch-chip[data-state="done"]{background:${BG2}}
.omni-ch-savebar{position:sticky;bottom:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;border:1px solid ${BORDER_STRONG};border-radius:var(--o-radius-lg,12px);background:${CARD_ELEVATED}}
.omni-ch-savebar b{margin-right:auto}
@media (max-width:640px){.omni-ch-card{flex-wrap:wrap}.omni-ch-pills{flex-direction:row;flex-wrap:wrap}.omni-ch-meters{grid-template-columns:minmax(0,1fr)}.omni-ch-row{flex-wrap:wrap}}
`;

if (typeof document !== "undefined" && !document.getElementById("omni-ch")) {
  const style = document.createElement("style");
  style.id = "omni-ch";
  style.textContent = CHANNELS_CSS;
  document.head.appendChild(style);
}
