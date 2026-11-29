// Méta-spec des conversations et des canaux : jetons de thème seulement (aucune couleur en dur, aucun emoji), moteur sans réseau ni stockage ni routeur,
// aucune infobulle `title`, un nom accessible sur chaque bouton icône seule, entrées et sideEffects déclarés.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { codeLines } from "../src/web/entity-graph";

const SRC = join(__dirname, "../src/web");
const files = (dir: string) => readdirSync(join(SRC, dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`);
const ALL = [...files("conversations"), ...files("channels"), "entry-conversations.ts", "entry-channels.ts"];
const read = (f: string) => readFileSync(join(SRC, f), "utf8");
const HEX = /#[0-9a-fA-F]{3,8}\b/, FUNC = /\b(rgb|rgba|hsl|hsla)\(/, EMOJI = /\p{Extended_Pictographic}/u;

describe("conversations et canaux : jetons de thème, rien d'autre", () => {
  for (const f of ALL) it(`${f} : aucune couleur en dur, aucun emoji`, () => {
    const bad = codeLines(read(f)).flatMap((l, i) => (HEX.test(l) || FUNC.test(l) || EMOJI.test(l) ? [`${f}:${i + 1}  ${l.trim().slice(0, 80)}`] : []));
    expect(bad).toEqual([]);
  });
  it("aucun réseau, aucun stockage, aucun routeur, aucun minuteur hors du hook de compte à rebours", () => {
    const BAD = /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|document\.cookie|react-router|import\.meta\.env|process\.env/;
    expect(ALL.filter((f) => codeLines(read(f)).some((l) => BAD.test(l)))).toEqual([]);
    const timers = ALL.filter((f) => codeLines(read(f)).some((l) => /setInterval\(/.test(l)));
    expect(timers).toEqual(["channels/PairingQr.tsx"]);
  });
  it("aucune infobulle `title` ; les boutons à symbole seul portent un aria-label", () => {
    expect(ALL.filter((f) => codeLines(read(f)).some((l) => /<(button|span|a|div|input|section|time|select|textarea|nav|aside)\b[^>]*\stitle=/.test(l)))).toEqual([]);
    const g = codeLines(read("channels/GuardsPanel.tsx")).join("\n");
    expect(g).toContain("aria-label={`Moins : ${label}`}");
    expect(g).toContain("aria-label={`Plus : ${label}`}");
  });
  it("les deux sous-exports et les feuilles injectées sont déclarés dans package.json", () => {
    const pkg = JSON.parse(readFileSync(join(__dirname, "../package.json"), "utf8")) as { exports: Record<string, unknown>; sideEffects: string[] };
    expect(Object.keys(pkg.exports)).toEqual(expect.arrayContaining(["./conversations", "./channels"]));
    expect(pkg.sideEffects).toEqual(expect.arrayContaining(["./dist/web/channels/channels-css.js", "./dist/web/conversations/conversations-css.js"]));
  });
  it("la feuille ne nomme aucune couleur de marque", () => {
    for (const f of ["conversations/conversations-css.ts", "channels/channels-css.ts"]) expect(codeLines(read(f)).join("\n")).not.toMatch(/\b(gold|orange|red|green|blue)\b/i);
  });
});
