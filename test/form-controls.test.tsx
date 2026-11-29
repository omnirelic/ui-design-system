// @vitest-environment jsdom
// Lot 2 (spec admin DS / BW) : champs de la version améliorée de cuisines.cm, sur les jetons du thème.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { FormField, Input, RadioGroup, StatGrid, Switch, Textarea } from "../src/web";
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
