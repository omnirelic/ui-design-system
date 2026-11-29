import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Check, Plus } from "@phosphor-icons/react";
import { Icon as LeanIcon, createIconSet } from "../src/web/entry-icon";
import { Icon as RootIcon } from "../src/web";
import { ICONS } from "../src/web/icon-registry";

describe("Icon léger (/icon) : le glyphe vient de l'hôte, aucun registre embarqué", () => {
  it("rend le glyphe reçu avec les défauts du registre (taille 20, trait light, flexShrink 0)", () => {
    const html = renderToStaticMarkup(<LeanIcon icon={Check} />);
    expect(html).toContain('width="20"');
    expect(html).toContain("flex-shrink:0");
    expect(html).toBe(renderToStaticMarkup(<RootIcon name="status-check" />));
  });

  it("un glyphe avec ton prend la variable du thème, `color` la surcharge", () => {
    const html = renderToStaticMarkup(<LeanIcon icon={{ icon: Check, tone: "danger" }} />);
    expect(html).toContain("var(--o-danger");
    expect(renderToStaticMarkup(<LeanIcon icon={{ icon: Check, tone: "danger" }} color="#123456" />)).toContain("#123456");
  });

  it("createIconSet : composant à noms sémantiques, rendu identique à celui du registre complet", () => {
    const Icon = createIconSet({ "status-check": Check, "action-add": Plus });
    expect(renderToStaticMarkup(<Icon name="status-check" size={18} weight="bold" />)).toBe(renderToStaticMarkup(<RootIcon name="status-check" size={18} weight="bold" />));
    expect(renderToStaticMarkup(<Icon name="action-add" />)).toBe(renderToStaticMarkup(<RootIcon name="action-add" />));
  });

  it("createIconSet : un nom hors de la liste échoue bruyamment, jamais une icône vide", () => {
    const Icon = createIconSet({ "status-check": Check });
    expect(() => renderToStaticMarkup(<Icon name={"nope" as "status-check"} />)).toThrow(/nope/);
  });

  it("racine rétro-compatible : `Icon name` et `ICONS` fonctionnent comme avant", () => {
    expect(Object.keys(ICONS).length).toBeGreaterThan(150);
    expect(renderToStaticMarkup(<RootIcon name="action-close" size={14} />)).toContain('width="14"');
  });
});
