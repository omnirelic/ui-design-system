// Cadre des conversations : largeur (verdict de Nadia sur blkwlkr/web#34 : fil de 199 px à 1100 px, le menu de gauche prenant sa part).
import { describe, expect, it } from "vitest";
import { CONVERSATIONS_CSS } from "../src/web/conversations/conversations-css";

describe("cadre des conversations : largeur", () => {
  it("le panneau client passe en troisième colonne selon la largeur du CADRE (container query), jamais celle de la fenêtre", () => {
    expect(CONVERSATIONS_CSS).toContain(".omni-cv{container:omni-cv/inline-size;");
    expect(CONVERSATIONS_CSS).toContain("@container omni-cv (max-width:1099px){.omni-cv-thread[data-panel]{");
    expect(CONVERSATIONS_CSS).toContain("@container omni-cv (min-width:1100px){.omni-cv-sidebtn{display:none}}");
    expect(CONVERSATIONS_CSS).not.toMatch(/@media \((?:max|min)-width:(?:1099|1100)px\)/);
  });
  it("à 1100 px de cadre, le fil garde au moins 440 px (liste 360 max + panneau 300)", () => {
    const list = Number(/\.omni-cv\{[^}]*grid-template-columns:minmax\(\d+px,(\d+)px\)/.exec(CONVERSATIONS_CSS)![1]);
    const panel = Number(/\.omni-cv-thread\[data-panel\]\{grid-template-columns:minmax\(0,1fr\) (\d+)px\}/.exec(CONVERSATIONS_CSS)![1]);
    expect(1100 - list - panel).toBeGreaterThanOrEqual(440);
  });
});
