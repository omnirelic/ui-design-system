// Feuille des conversations (liste de fils, fil de messages, composeur, panneau client, sélecteur de canal de réponse), classes `omni-cv-*`. Couleurs = jetons du thème,
// cibles de 44 px, mobile d'abord : un seul volet à la fois sous 900 px, le panneau client en troisième colonne seulement si le CADRE fait 1100 px (liste 360 + fil 440 + panneau 300), sinon il passe au-dessus du fil : la largeur du cadre, pas celle de la fenêtre (le menu de gauche en prend une part). Posée une fois dans <head> au chargement du module.
import { ACCENT, BG, BG2, BORDER, BORDER_STRONG, CARD, CARD_ELEVATED, DIM, FONT_TITLE, FONT_UI, ON_ACCENT, TXT } from "../theme";
import { toneColor } from "../pastille-model";

const OK = toneColor("success"), WARN = toneColor("warning"), BAD = toneColor("danger");
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

export const CONVERSATIONS_CSS = `
.omni-cv{container:omni-cv/inline-size;display:grid;grid-template-columns:minmax(300px,360px) minmax(0,1fr);height:100%;min-height:0;background:${BG};color:${TXT};font-family:${FONT_UI};border:1px solid ${BORDER};border-radius:var(--o-radius-lg,12px);overflow:hidden}
@media (max-width:899px){.omni-cv{grid-template-columns:minmax(0,1fr)}.omni-cv[data-open="list"] .omni-cv-thread{display:none}.omni-cv[data-open="thread"] .omni-cv-list{display:none}}
.omni-cv :focus-visible{outline:2px solid ${ACCENT};outline-offset:2px}
.omni-cv-list{display:flex;flex-direction:column;min-width:0;min-height:0;background:${BG2};border-right:1px solid ${BORDER}}
.omni-cv-tools{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-bottom:1px solid ${BORDER}}
.omni-cv-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:${CARD};border:1px solid ${BORDER}}
.omni-cv-tabs button{flex:1;min-height:44px;border:0;border-radius:9px;background:transparent;color:${DIM};font:inherit;font-size:.9375rem;font-weight:700;cursor:pointer}
.omni-cv-tabs button:hover{background:${CARD_ELEVATED};color:${TXT}}
.omni-cv-tabs button[aria-selected="true"]{background:${mix(ACCENT, 14)};color:${TXT}}
.omni-cv-search{min-height:44px;box-sizing:border-box;width:100%;padding:0 12px;border-radius:10px;border:1px solid ${BORDER_STRONG};background:${BG};color:${TXT};font:inherit;font-size:1rem}
.omni-cv-rows{flex:1;min-height:0;overflow-y:auto}
.omni-cv-row{display:flex;gap:12px;align-items:center;width:100%;box-sizing:border-box;min-height:64px;padding:10px 14px;border:0;border-bottom:1px solid ${BORDER};background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .12s}
.omni-cv-row:hover{background:${CARD}}
.omni-cv-row[aria-current="true"]{background:${mix(ACCENT, 12)};box-shadow:inset 3px 0 0 ${ACCENT}}
.omni-cv-av{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:50%;background:${CARD_ELEVATED};color:${DIM};font-size:.875rem;font-weight:700}
.omni-cv-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.omni-cv-line{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}
.omni-cv-name{font-size:1rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.omni-cv-row[data-unread] .omni-cv-name{font-weight:800}
.omni-cv-time{flex:none;font-size:.8125rem;color:${DIM}}
.omni-cv-preview{font-size:.875rem;color:${DIM};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.omni-cv-badge{flex:none;min-width:22px;height:22px;box-sizing:border-box;padding:0 6px;display:inline-grid;place-items:center;border-radius:999px;background:${ACCENT};color:${ON_ACCENT};font-size:.75rem;font-weight:800}
.omni-cv-hidden{flex:none;font-size:.75rem;color:${DIM}}
.omni-cv-none{padding:24px 16px;text-align:center;color:${DIM}}
.omni-cv-more{padding:10px 12px}
.omni-cv-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:var(--o-radius-lg,12px);border:1px solid ${BORDER_STRONG};background:transparent;color:${TXT};font:inherit;font-size:.9375rem;font-weight:700;cursor:pointer}
.omni-cv-btn:hover:not(:disabled){background:${CARD_ELEVATED}}
.omni-cv-btn[data-tone="primary"]{background:${ACCENT};border-color:${ACCENT};color:${ON_ACCENT}}
.omni-cv-btn:disabled{opacity:.5;cursor:default}
.omni-cv-sk{display:block;border-radius:6px;background:${CARD_ELEVATED};animation:omni-cv-sk 1.4s ease-in-out infinite}
@keyframes omni-cv-sk{50%{opacity:.5}}
@media (prefers-reduced-motion:reduce){.omni-cv-sk{animation:none}}
.omni-cv-thread{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:"head" "body";min-width:0;min-height:0}
.omni-cv-thread[data-panel]{grid-template-columns:minmax(0,1fr) 300px}
.omni-cv-thread[data-panel]{grid-template-areas:"head head" "body side"}
@container omni-cv (max-width:1099px){.omni-cv-thread[data-panel]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);grid-template-areas:"head" "side" "body"}.omni-cv-thread[data-panel="closed"] .omni-cv-side{display:none}}
.omni-cv-head{grid-area:head;display:flex;align-items:center;gap:8px;min-height:60px;padding:8px 14px;border-bottom:1px solid ${BORDER};background:${BG2}}
.omni-cv-title{margin:0;flex:1;min-width:0;font-family:${FONT_TITLE};font-size:1.375rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.omni-cv-back,.omni-cv-sidebtn{min-height:44px}
@media (min-width:900px){.omni-cv-back{display:none}}
@container omni-cv (min-width:1100px){.omni-cv-sidebtn{display:none}}
.omni-cv-body{grid-area:body;display:flex;flex-direction:column;min-width:0;min-height:0}
.omni-cv-flow{flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:6px}
.omni-cv-day{align-self:center;padding:2px 10px;border-radius:999px;background:${CARD};color:${DIM};font-size:.8125rem;margin:8px 0}
.omni-cv-event{align-self:center;display:flex;gap:8px;color:${DIM};font-size:.875rem}
.omni-cv-bubble{max-width:min(80%,520px);padding:8px 12px;border-radius:16px;border:1px solid ${BORDER};background:${CARD};overflow-wrap:anywhere}
.omni-cv-bubble[data-dir="out"]{align-self:flex-end;background:${mix(ACCENT, 16)};border-color:${mix(ACCENT, 40)}}
.omni-cv-bubble p{margin:0;white-space:pre-wrap;line-height:1.4}
.omni-cv-bubble footer{display:flex;gap:8px;justify-content:flex-end;margin-top:2px;font-size:.75rem;color:${DIM}}
.omni-cv-composer{display:flex;flex-direction:column;gap:8px;padding:10px 14px;border-top:1px solid ${BORDER};background:${BG2}}
.omni-cv-composer textarea{width:100%;box-sizing:border-box;min-height:44px;max-height:160px;resize:none;padding:10px 12px;border-radius:12px;border:1px solid ${BORDER_STRONG};background:${BG};color:${TXT};font:inherit;font-size:1rem;line-height:1.4}
.omni-cv-composer textarea:disabled{opacity:.6}
.omni-cv-crow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.omni-cv-crow .omni-cv-grow{flex:1}
.omni-cv-lock{font-size:.875rem;color:${WARN}}
.omni-cv-err{font-size:.875rem;color:${BAD}}
.omni-cv-count{font-size:.8125rem;color:${DIM}}
.omni-cv-via{position:relative;display:inline-block}
.omni-cv-viabtn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid ${BORDER_STRONG};background:transparent;color:${TXT};font:inherit;font-size:.9375rem;font-weight:600;cursor:pointer}
.omni-cv-viabtn[data-override="true"]{border-color:${ACCENT};color:${ACCENT}}
.omni-cv-viapop{position:absolute;bottom:calc(100% + 6px);left:0;z-index:20;min-width:240px;max-width:calc(100vw - 32px);padding:4px;border-radius:12px;border:1px solid ${BORDER_STRONG};background:${CARD_ELEVATED};box-shadow:0 12px 32px ${mix("black", 40)}}
.omni-cv-viapop button{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:${TXT};font:inherit;font-size:.9375rem;text-align:left;cursor:pointer}
.omni-cv-viapop button:hover,.omni-cv-viapop button:focus-visible{background:${CARD}}
.omni-cv-viapop .omni-cv-grow{flex:1}
.omni-cv-tag{font-size:.75rem;color:${DIM}}
.omni-cv-side{grid-area:side;min-width:0;overflow-y:auto;padding:14px;border-left:1px solid ${BORDER};background:${BG2};display:flex;flex-direction:column;gap:14px}
@container omni-cv (max-width:1099px){.omni-cv-side{border-left:0;border-bottom:1px solid ${BORDER};max-height:40dvh}}
.omni-cv-side h3{margin:0 0 6px;font-family:${FONT_TITLE};font-size:.8125rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${DIM}}
.omni-cv-who{display:flex;align-items:center;gap:12px}
.omni-cv-who b{font-size:1.0625rem}
.omni-cv-facts{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:.9375rem}
.omni-cv-facts dt{color:${DIM}}
.omni-cv-facts dd{margin:0;overflow-wrap:anywhere}
.omni-cv-links{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.omni-cv-link{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;min-height:44px;padding:6px 10px;border-radius:10px;border:1px solid ${BORDER};background:${CARD};color:inherit;font:inherit;text-align:left;cursor:pointer}
button.omni-cv-link:hover{background:${CARD_ELEVATED}}
.omni-cv-link .omni-cv-grow{flex:1;min-width:0;display:flex;flex-direction:column}
.omni-cv-link small{color:${DIM}}
.omni-cv-state{flex:none;padding:2px 8px;border-radius:999px;font-size:.8125rem;font-weight:600;border:1px solid ${BORDER};color:${DIM}}
.omni-cv-state[data-tone="done"]{color:${OK};border-color:${mix(OK, 40)}}
.omni-cv-state[data-tone="bad"]{color:${BAD};border-color:${mix(BAD, 40)}}
.omni-cv-placeholder{display:grid;place-items:center;height:100%;color:${DIM}}
`;

if (typeof document !== "undefined" && !document.getElementById("omni-cv")) {
  const style = document.createElement("style");
  style.id = "omni-cv";
  style.textContent = CONVERSATIONS_CSS;
  document.head.appendChild(style);
}
