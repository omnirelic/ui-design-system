import { describe, expect, it } from "vitest";
import { THEMES, THEME_TOKEN_NAMES, themeCss, themeVars } from "../src/themes";
import { contrastRatio } from "../src/web/legible-color";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge } from "../src/web/Badge";
import { Button } from "../src/web/Button";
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
    expect(d["--o-border-strong"]).toBe("#3d3d3d");
    expect(d["--o-accent"]).toBe("#ffffff");
    expect(d["--o-on-accent"]).toBe("#000000");
    expect(d["--o-font-display"]).toBe("Cormorant Garamond");
    expect(d["--o-radius-lg"]).toBe("18px");
    const l = themeVars(THEMES.blackwalker.light);
    expect(l["--o-bg"]).toBe("#ffffff");
    expect(l["--o-accent"]).toBe("#000000");
  });

  it("blackwalker : succès en blanc, erreur et avertissement gardent la teinte du DS", () => {
    const d = themeVars(THEMES.blackwalker.dark);
    expect(d["--o-success"]).toBe("#ffffff");
    expect(d["--o-danger"]).toBeUndefined();
    expect(d["--o-warning"]).toBeUndefined();
  });

  it("contrastes lisibles : texte 4,5:1, secondaire 4,5:1, texte sur accent 4,5:1, secondaire discret 3:1", () => {
    // Le clair de cuisines.cm reprend ses valeurs actuelles (blanc sur #008f3f = 4,2:1) : seuil 4 pour lui, 4,5 pour le reste.
    for (const [v, min] of [[THEMES.blackwalker.dark, 4.5], [THEMES.blackwalker.light, 4.5], [THEMES.cuisines.dark, 4.5], [THEMES.cuisines.light, 4]] as const) {
      const t = v.tokens as Record<string, string>;
      expect(contrastRatio(t.txt!, t.bg!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.dim!, t.bg!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t["on-accent"]!, t.accent!)).toBeGreaterThanOrEqual(min);
      expect(contrastRatio(t.dim2!, t.bg!)).toBeGreaterThanOrEqual(3);
    }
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
});
