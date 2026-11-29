// @vitest-environment jsdom
// Lot 2 (spec admin DS / BW) : champs de la version améliorée de cuisines.cm, sur les jetons du thème.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { FormField, Input, RadioGroup, StatGrid, Switch, Textarea } from "../src/web";
import { THEMES } from "../src/themes";
import { contrastRatio } from "../src/web/legible-color";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root; let host: HTMLElement;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });
const show = (el: Parameters<Root["render"]>[0]) => act(() => { root.render(el); });

describe("Input", () => {
  it("préfixe, suffixe et erreur annoncée (aria-invalid, role alert)", () => {
    show(createElement(Input, { prefix: "Prix", suffix: "F CFA", error: "Montant invalide", defaultValue: "1" }));
    expect(host.textContent).toContain("Prix");
    expect(host.textContent).toContain("F CFA");
    expect(host.querySelector("[role=alert]")?.textContent).toBe("Montant invalide");
    expect(host.querySelector("input")?.getAttribute("aria-invalid")).toBe("true");
  });
  it("le focus pose la bordure d'accent du thème, l'erreur celle du danger", () => {
    show(createElement(Input, {}));
    const box = host.querySelector("input")!.parentElement as HTMLElement;
    expect(box.style.borderColor).toContain("var(--o-border");
    act(() => { host.querySelector("input")!.focus(); });
    expect(box.style.borderColor).toContain("var(--o-accent");
    show(createElement(Input, { error: "x" }));
    expect((host.querySelector("input")!.parentElement as HTMLElement).style.borderColor).toContain("var(--o-danger");
  });
  it("transmet la ref et les props natives", () => {
    const ref = createRef<HTMLInputElement>();
    show(createElement(Input, { ref, placeholder: "Nom", disabled: true }));
    expect(ref.current?.placeholder).toBe("Nom");
    expect(ref.current?.disabled).toBe(true);
  });
});

describe("Textarea", () => {
  it("erreur annoncée et champ natif", () => {
    show(createElement(Textarea, { error: "Trop long", defaultValue: "a" }));
    expect(host.querySelector("[role=alert]")?.textContent).toBe("Trop long");
    expect(host.querySelector("textarea")?.getAttribute("aria-invalid")).toBe("true");
  });
  it("bare : sans cadre de champ", () => {
    show(createElement(Textarea, { bare: true }));
    expect((host.querySelector("textarea")!.parentElement as HTMLElement).style.border).toBe("");
  });
});

describe("FormField", () => {
  it("libellé obligatoire marqué, erreur sous le champ", () => {
    show(createElement(FormField, { label: "Tarif", required: true, error: "Obligatoire" }, createElement(Input, {})));
    expect(host.querySelector("label")?.textContent).toBe("Tarif *");
    expect(host.textContent).toContain("Obligatoire");
  });

  it("libellé relié au champ : htmlFor = id, aria-describedby (aide, erreur), aria-required", () => {
    for (const [kind, field] of [["input", createElement(Input, {})], ["textarea", createElement(Textarea, {})]] as const) {
      show(createElement(FormField, { label: "Tarif", hint: "En F CFA", error: "Obligatoire", required: true }, field));
      const el = host.querySelector(kind)!;
      const label = host.querySelector("label")!;
      expect(el.id).toBeTruthy();
      expect(label.htmlFor).toBe(el.id);
      expect(el.getAttribute("aria-required")).toBe("true");
      const ids = el.getAttribute("aria-describedby")!.split(" ");
      expect(ids.map((i) => document.getElementById(i)?.textContent)).toEqual(["En F CFA", "Obligatoire"]);
      expect(el.getAttribute("aria-invalid")).toBe("true");
    }
  });
  it("Switch et RadioGroup : même liaison", () => {
    show(createElement(FormField, { label: "Visible", hint: "Côté client", required: true }, createElement(Switch, { checked: false, onChange: () => {} })));
    const sw = host.querySelector("input")!;
    expect(host.querySelector("label[for]")?.getAttribute("for")).toBe(sw.id);
    expect(sw.getAttribute("aria-required")).toBe("true");
    expect(document.getElementById(sw.getAttribute("aria-describedby")!)?.textContent).toBe("Côté client");
    show(createElement(FormField, { label: "Zone", required: true, error: "Choisir" }, createElement(RadioGroup<"a" | "b">, { ariaLabel: "Zone", value: "a", onChange: () => {}, options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] })));
    const group = host.querySelector("[role=radiogroup]")!;
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)?.textContent).toBe("Zone *");
    expect(group.getAttribute("aria-required")).toBe("true");
    expect(document.getElementById(group.getAttribute("aria-describedby")!)?.textContent).toBe("Choisir");
  });
  it("hint et tip restaurés : aide sous le champ, pastille d'aide à côté du libellé", () => {
    show(createElement(FormField, { label: "Tarif", hint: "En F CFA", tip: "Hors taxes" }, createElement(Input, {})));
    expect(host.textContent).toContain("En F CFA");
    expect(host.querySelector("[role=tooltip]")?.textContent).toBe("Hors taxes");
    expect(host.querySelector("[role=img]")?.getAttribute("aria-label")).toBe("Hors taxes");
  });
  it("un seul affichage d'erreur : FormField ou Input, jamais les deux", () => {
    show(createElement(FormField, { label: "Montant", error: "Montant invalide" }, createElement(Input, { error: "Montant invalide" })));
    expect(host.querySelectorAll("[role=alert]")).toHaveLength(1);
    expect(host.textContent!.split("Montant invalide")).toHaveLength(2);
    show(createElement(FormField, { label: "Montant" }, createElement(Input, { error: "Seul Input" })));
    expect(host.querySelectorAll("[role=alert]")).toHaveLength(1);
    expect(host.querySelector("input")!.getAttribute("aria-describedby")).toBe(host.querySelector("[role=alert]")!.id);
  });
  it("erreurs à 12 px (FormField et Input)", () => {
    show(createElement(FormField, { label: "A", error: "x" }, createElement(Input, {})));
    expect((host.querySelector("[role=alert]") as HTMLElement).style.fontSize).toBe("0.75rem");
    show(createElement(Input, { error: "x" }));
    expect((host.querySelector("[role=alert]") as HTMLElement).style.fontSize).toBe("0.75rem");
  });
});

describe("états et contrastes", () => {
  it("champ désactivé : estompé, curseur interdit", () => {
    show(createElement(Input, { disabled: true }));
    const box = host.querySelector("input")!.parentElement as HTMLElement;
    expect(box.style.opacity).toBe("0.5");
    expect(box.style.cursor).toBe("not-allowed");
    show(createElement(Textarea, { disabled: true }));
    expect((host.querySelector("textarea")!.parentElement as HTMLElement).style.opacity).toBe("0.5");
  });
  it("bord de champ, piste éteinte et rond de radio sur border-strong, ≥ 3:1 sur chaque fond de chaque thème", () => {
    for (const t of Object.values(THEMES)) for (const v of [t.dark, t.light]) {
      const k = v.tokens as Record<string, string>;
      for (const bg of [k.bg!, k.bg2!, k.card!]) expect(contrastRatio(k["border-strong"]!, bg)).toBeGreaterThanOrEqual(3);
    }
    show(createElement(Input, {}));
    expect((host.querySelector("input")!.parentElement as HTMLElement).style.borderColor).toContain("var(--o-border-strong");
    const css = document.getElementById("omni-switch")!.textContent! + document.getElementById("omni-radio-group")!.textContent!;
    expect(css).toMatch(/omni-switch-track\{[^}]*background:var\(--o-border-strong/);
    expect(css).toMatch(/omni-radio-dot\{[^}]*border:2px solid var\(--o-border-strong/);
  });
  it("cibles tactiles 44 px : zone étendue de l'interrupteur, hauteur mini des radios sur mobile", () => {
    const css = document.getElementById("omni-switch")!.textContent! + document.getElementById("omni-radio-group")!.textContent!;
    expect(css).toContain(".omni-switch::before{content:\"\";position:absolute;inset:-10px -4px}");
    expect(css).toMatch(/pointer:coarse\)\{\.omni-radio-opt\{min-height:44px/);
  });
  it("lueur du Switch allumé identique à cuisines.cm (0 0 10px -1px, accent à 55 %)", () => {
    const css = document.getElementById("omni-switch")!.textContent!;
    expect(css).toContain("0 0 10px -1px color-mix(in srgb, var(--o-accent");
    expect(css).toContain("55%");
    expect(css).toContain("linear-gradient(to bottom,#fdfdfd,#dcdcdc)");
  });
  it("tuile : libellé 12 px, chiffre 21 px, fond bg2", () => {
    show(createElement(StatGrid, { stats: [{ label: "Annulées", value: 1, hint: "jour" }] }));
    const spans = [...host.querySelectorAll<HTMLElement>("span")];
    expect(spans.find((x) => x.textContent === "Annulées")!.style.fontSize).toBe("0.75rem");
    expect(spans.find((x) => x.textContent === "1")!.style.fontSize).toBe("1.3125rem");
    expect((spans[0]!.parentElement as HTMLElement).style.background).toContain("var(--o-bg2");
  });
});

describe("Switch", () => {
  it("bascule par la coche native et porte le rôle switch", () => {
    const onChange = vi.fn();
    show(createElement(Switch, { checked: false, onChange, label: "Visible" }));
    const input = host.querySelector("input")!;
    expect(input.getAttribute("role")).toBe("switch");
    act(() => { input.click(); });
    expect(onChange).toHaveBeenCalledWith(true);
  });
  it("désactivé : aucun appel", () => {
    const onChange = vi.fn();
    show(createElement(Switch, { checked: true, onChange, disabled: true }));
    act(() => { host.querySelector("input")!.click(); });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("RadioGroup", () => {
  it("un seul choisi, le changement remonte la valeur", () => {
    const onChange = vi.fn();
    show(createElement(RadioGroup<"in" | "out">, { ariaLabel: "Zone", value: "in", onChange, options: [{ value: "in", label: "Dans la ville" }, { value: "out", label: "Hors de la ville" }] }));
    const radios = [...host.querySelectorAll<HTMLInputElement>("input[type=radio]")];
    expect(radios.map((r) => r.checked)).toEqual([true, false]);
    act(() => { radios[1]!.click(); });
    expect(onChange).toHaveBeenCalledWith("out");
    expect(host.querySelector("[role=radiogroup]")?.getAttribute("aria-label")).toBe("Zone");
  });
});

describe("StatGrid", () => {
  it("une tuile par statistique, ton sur le chiffre", () => {
    show(createElement(StatGrid, { stats: [{ label: "À confirmer", value: 3, tone: "warning", hint: "aujourd'hui" }, { label: "Annulées", value: 0 }] }));
    expect(host.textContent).toContain("À confirmer");
    expect(host.textContent).toContain("aujourd'hui");
    const first = [...host.querySelectorAll<HTMLElement>("span")].find((s) => s.textContent === "3")!;
    expect(first.style.color).toContain("var(--o-warning");
  });
});
