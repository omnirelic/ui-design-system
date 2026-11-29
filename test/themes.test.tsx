import { describe, expect, it } from "vitest";
import { THEMES, THEME_TOKEN_NAMES, themeCss, themeVars } from "../src/themes";
import { contrastRatio } from "../src/web/legible-color";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge } from "../src/web/Badge";
import { Button } from "../src/web/Button";
import { Text } from "../src/web/Text";
import { Reactive } from "../src/web/Reactive";
import { BORDER_STRONG, CARD_ELEVATED, ON_ACCENT } from "../src/web/theme";

const HEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

describe("thèmes : jeux de jetons", () => {
  it("chaque valeur est un hexadécimal et chaque nom est un jeton connu", () => {
    for (const t of Object.values(THEMES)) for (const v of [t.dark, "light" in t ? t.light : undefined]) {
      if (!v) continue;
      for (const [name, value] of Object.entries(v.tokens)) {
        expect(THEME_TOKEN_NAMES).toContain(name);
        expect(value).toMatch(HEX);
      }
    }
  });

  it("blackwalker reprend bw.css (noir/blanc, polices, rayon)", () => {
    const d = themeVars(THEMES.blackwalker.dark);
    expect(d["--o-bg"]).toBe("#000000");
    expect(d["--o-card"]).toBe("#141414");
    expect(d["--o-border"]).toBe("#262626");
    expect(d["--o-border-strong"]).toBe("#757575"); // écart voulu avec bw.css (3:1 sur les bords de champ)
    expect(d["--o-accent"]).toBe("#ffffff");
    expect(d["--o-on-accent"]).toBe("#000000");
    expect(d["--o-font-display"]).toBe("Cormorant Garamond");
    expect(d["--o-radius-lg"]).toBe("18px");
    const l = themeVars(THEMES.blackwalker.light);
    expect(l["--o-bg"]).toBe("#ffffff");
    expect(l["--o-accent"]).toBe("#000000");
  });

  it("blackwalker : succès en blanc, info en gris, erreur et avertissement gardent la teinte du DS en sombre", () => {
    const d = themeVars(THEMES.blackwalker.dark);
    expect(d["--o-success"]).toBe("#ffffff");
    expect(d["--o-info"]).toBe("#a6a6a6");
    expect(themeVars(THEMES.blackwalker.light)["--o-info"]).toBe("#555555");
    expect(d["--o-danger"]).toBeUndefined();
    expect(d["--o-warning"]).toBeUndefined();
  });

  it("textes secondaires AA (4,5:1) sur fond, carte et carte élevée, BW sombre et clair", () => {
    for (const v of [THEMES.blackwalker.dark, THEMES.blackwalker.light]) {
      const t = v.tokens as Record<string, string>;
      for (const bg of [t.bg!, t.bg2!, t.card!]) expect(contrastRatio(t.dim2!, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.info!, t.card!)).toBeGreaterThanOrEqual(4.5);
    }
    expect(THEMES.blackwalker.dark.tokens["dim2"]).toBe("#8c8c8c");
    expect(THEMES.blackwalker.light.tokens["dim2"]).toBe("#6b6b6b");
  });

  it("BW clair : danger et avertissement lisibles (4,5:1) sur blanc et sur carte", () => {
    const t = THEMES.blackwalker.light.tokens as Record<string, string>;
    for (const c of [t.danger!, t.warning!]) for (const bg of ["#ffffff", t.bg2!, t.card!]) expect(contrastRatio(c, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("contrastes lisibles : texte 4,5:1, secondaire 4,5:1, texte sur accent 4,5:1, secondaire discret 3:1", () => {
    // L'accent clair de cuisines (#00803a, 5,06:1 avec du blanc) remplace l'ancien #008f3f (4,2:1, sous le seuil AA).
    for (const [v, min] of [[THEMES.blackwalker.dark, 4.5], [THEMES.blackwalker.light, 4.5], [THEMES.cuisines.dark, 4.5], [THEMES.cuisines.light, 4.5]] as const) {
      const t = v.tokens as Record<string, string>;
      expect(contrastRatio(t.txt!, t.bg!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.dim!, t.bg!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t["on-accent"]!, t.accent!)).toBeGreaterThanOrEqual(min);
      expect(contrastRatio(t.dim2!, t.bg!)).toBeGreaterThanOrEqual(3);
    }
  });

  it("cuisines clair : un jeton success propre (la coche blanche de « Payé » tient 3:1, pas la menthe par défaut)", () => {
    const t = THEMES.cuisines.light.tokens as Record<string, string>;
    expect(t.success).toBeDefined();
    expect(contrastRatio(t["on-accent"]!, t.success!)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(t.accent!, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("themeCss pose le thème sur data-theme, le clair sur data-mode", () => {
    const css = themeCss(THEMES.blackwalker);
    expect(css).toContain('[data-theme="blackwalker"]{color-scheme:dark;');
    expect(css).toContain('[data-theme="blackwalker"][data-mode="light"]{color-scheme:light;');
    expect(css).not.toContain(":root");
  });

  it("les trois jetons nouveaux ont un repli égal à l'existant (aucun changement hors thème)", () => {
    expect(CARD_ELEVATED).toBe("var(--o-card-elevated, #20202B)");
    expect(BORDER_STRONG).toBe("var(--o-border-strong, var(--o-border, #26262b))");
    expect(ON_ACCENT).toBe("var(--o-on-accent, #0a0a0b)");
  });

  it("blackwalker : bouton plein sans dégradé de teinte (fin du dégradé = accent)", () => {
    const d = themeVars(THEMES.blackwalker.dark);
    expect(d["--o-accent-end"]).toBe(d["--o-accent"]);
    expect(themeVars(THEMES.cuisines.dark)["--o-accent-end"]).toBeUndefined();
  });

  it("Button et Badge lisent les jetons, avec la valeur du DS en repli", () => {
    const html = renderToStaticMarkup(<><Button>Plein</Button><Badge variant="success">Ok</Badge></>);
    expect(html).toContain("var(--o-accent-end, #22b8a0)");
    expect(html).toContain("var(--o-on-accent, #04211c)");
    expect(html).toContain("var(--o-success, #34D399)");
  });

  it("Button lit le rayon et l'erreur du thème (repli : valeurs d'avant)", () => {
    const html = renderToStaticMarkup(<><Button>Plein</Button><Button variant="danger">Supprimer</Button></>);
    expect(html).toContain("border-radius:var(--o-radius-lg, 12px)");
    expect(html).toContain("var(--o-danger, #F43F5E)");
    expect(html).not.toContain("rgba(244,63,94");
  });

  it("Text lit les polices du thème (affichage et texte), repli : valeurs d'avant", () => {
    const html = renderToStaticMarkup(<><Text variant="display2">12</Text><Text variant="base">a</Text></>);
    expect(html).toContain("var(--o-font-display, Space Grotesk)");
    expect(html).toContain("var(--o-font-body, inherit)");
  });

  it("survol et focus des boutons contour et icône : jetons, plus de turquoise codé en dur", () => {
    for (const variant of ["ghost", "icon", "card", "chip"] as const) {
      const html = renderToStaticMarkup(<Reactive variant={variant}>x</Reactive>);
      expect(html).toContain("var(--o-accent");
      if (variant !== "chip") expect(html).toContain("var(--o-border-strong, #5eead488)");
      expect(html.replace(/var\([^)]*\)/g, "")).not.toContain("#5eead4");
    }
    const ghost = renderToStaticMarkup(<Reactive variant="ghost">x</Reactive>);
    expect(ghost).toContain("color: var(--o-txt, #5eead4)");
  });

  it("anneau de focus du bouton plein = accent, jamais currentColor", () => {
    const html = renderToStaticMarkup(<Button>Plein</Button>);
    expect(html).toMatch(/focus-visible \{ outline: 2px solid var\(--o-accent/);
    expect(html).not.toContain("currentColor");
  });

  it("le souffle continu : absent du Button, réservé à no-preference ailleurs", () => {
    expect(renderToStaticMarkup(<Button>Plein</Button>)).not.toContain("infinite");
    const marketing = renderToStaticMarkup(<Reactive variant="primary">Go</Reactive>);
    expect(marketing).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{ \.[^ ]+ \{ animation: [^}]*infinite/);
    expect(renderToStaticMarkup(<Reactive variant="primary" breathe={false}>Go</Reactive>)).not.toContain("infinite");
  });
});
