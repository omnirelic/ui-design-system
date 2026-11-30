// @vitest-environment jsdom
// Accessibilité de la coque d'admin (verdict Nadia sur blkwlkr/web#27-#31) : tiroir modal, menu mobile modal, onglets de hub en tablist complet,
// police d'interface sur les jetons du thème, hauteur de champ posée par le thème. Chaque règle est rejouée sur le rendu réel (jsdom), pas sur le code.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Drawer } from "../src/web/Drawer";
import { AdminSidebar } from "../src/web/AdminSidebar";
import { AdminHubTabs } from "../src/web/AdminHubTabs";
import { AdminViewHost } from "../src/web/AdminViewHost";
import { Select } from "../src/web/Select";
import { Input } from "../src/web/Input";
import { Alert } from "../src/web/Alert";
import { Switch } from "../src/web/Switch";
import { DATA_TABLE_CSS } from "../src/web/data-table-css";
import { AdminPageHeader } from "../src/web/AdminPageHeader";
import { FIELD_HEIGHT, FONT_TITLE, FONT_UI, MONO, TITLE_WEIGHT } from "../src/web/theme";
import { clpGateOk, clpRegistry } from "./fixtures/clp-admin";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const r = clpRegistry();
let root: Root; let host: HTMLElement;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ""; vi.unstubAllGlobals(); });
const show = (el: ReactNode) => act(async () => { root.render(el); });
const settle = () => act(async () => { await new Promise(res => setTimeout(res, 40)); });
const press = (k: string, init: KeyboardEventInit = {}) => act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init })); });
const stubNarrow = (matches: boolean) => vi.stubGlobal("matchMedia", (q: string) => ({ matches, media: q, addEventListener() {}, removeEventListener() {} }));

describe("Drawer : dialogue modal", () => {
  const page = (open: boolean, onClose = vi.fn(), extra: { veil?: boolean; child?: ReactNode } = {}) => createElement("div", null,
    createElement("button", { id: "row", tabIndex: 0 }, "ligne"),
    createElement("main", { id: "behind" }, "derrière"),
    createElement(Drawer, { open, onClose, title: "Fiche", veil: extra.veil, children: extra.child ?? createElement("input", { id: "name", "aria-label": "Nom" }), footer: createElement("button", { id: "save" }, "Enregistrer") }));

  it("role=dialog, aria-modal, nommé par son titre", async () => {
    await show(page(true)); await settle();
    const d = document.querySelector<HTMLElement>("[data-drawer-panel]")!;
    expect(d.getAttribute("role")).toBe("dialog");
    expect(d.getAttribute("aria-modal")).toBe("true");
    expect(document.getElementById(d.getAttribute("aria-labelledby")!)?.textContent).toBe("Fiche");
  });
  it("le focus entre sur Fermer à l'ouverture", async () => {
    await show(page(true)); await settle();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Fermer");
  });
  it("un champ déjà focalisé (autoFocus) garde le focus", async () => {
    await show(page(true, vi.fn(), { child: createElement("input", { id: "auto", autoFocus: true, "aria-label": "Nom" }) })); await settle();
    expect(document.activeElement?.id).toBe("auto");
  });
  it("Tab et Maj+Tab bouclent dans le tiroir", async () => {
    await show(page(true)); await settle();
    const save = document.getElementById("save")!; save.focus();
    await press("Tab");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Fermer");
    await press("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(save);
  });
  it("le reste de la page est inerte tant qu'il est ouvert, et le redevient après", async () => {
    await show(page(true)); await settle();
    expect(document.getElementById("behind")!.hasAttribute("inert")).toBe(true);
    expect(document.querySelector("[data-drawer-panel]")!.closest("[inert]")).toBeNull();
    await show(page(false)); await settle();
    expect(document.getElementById("behind")!.hasAttribute("inert")).toBe(false);
  });
  it("Échap ferme et le focus revient à la ligne d'origine", async () => {
    const onClose = vi.fn();
    await show(page(false, onClose));
    document.getElementById("row")!.focus();
    await show(page(true, onClose)); await settle();
    expect(document.activeElement?.id).not.toBe("row");
    await press("Escape");
    expect(onClose).toHaveBeenCalled();
    await show(page(false, onClose)); await settle();
    expect(document.activeElement?.id).toBe("row");
  });
  it("même avec un champ autoFocus, le focus revient à la ligne (pas au champ)", async () => {
    await show(page(false));
    document.getElementById("row")!.focus();
    await show(page(true, vi.fn(), { child: createElement("input", { id: "auto", autoFocus: true, "aria-label": "Nom" }) })); await settle();
    await show(page(false)); await settle();
    expect(document.activeElement?.id).toBe("row");
  });
  it("sans voile la vue derrière reste utilisable : ni aria-modal, ni inertie, ni vol de focus", async () => {
    await show(page(false)); document.getElementById("row")!.focus();
    await show(page(true, vi.fn(), { veil: false })); await settle();
    const d = document.querySelector<HTMLElement>("[data-drawer-panel]")!;
    expect(d.getAttribute("role")).toBe("dialog");
    expect(d.hasAttribute("aria-modal")).toBe(false);
    expect(document.getElementById("behind")!.hasAttribute("inert")).toBe(false);
    expect(document.activeElement?.id).toBe("row");
  });
});

describe("Menu mobile : modal sous 900 px", () => {
  const menu = (open: boolean, onClose = vi.fn()) => createElement("div", { className: "omni-shell-root" },
    createElement(AdminSidebar, { registry: r, navGroups: r.buildNavGroups({ canSee: () => true, gateOk: clpGateOk("superadmin", true), badges: {} }), activeView: "queue", setView: vi.fn(), logout: vi.fn(), mobileOpen: open, onMobileClose: onClose }),
    createElement("div", { className: "omni-shell-backdrop", id: "backdrop" }),
    createElement("div", { className: "omni-shell-main", id: "main" }, createElement("button", { id: "burger" }, "Menu")));

  it("ouvert : role=dialog, focus sur le premier lien, page derrière inerte, fond cliquable", async () => {
    stubNarrow(true);
    await show(menu(false)); document.getElementById("burger")!.focus();
    await show(menu(true)); await settle();
    const side = document.querySelector<HTMLElement>(".omni-shell-sidebar")!;
    expect(side.getAttribute("role")).toBe("dialog");
    expect(side.getAttribute("aria-modal")).toBe("true");
    expect(side.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.classList.contains("omni-shell-navitem")).toBe(true);
    expect(document.getElementById("main")!.hasAttribute("inert")).toBe(true);
    expect(document.getElementById("backdrop")!.hasAttribute("inert")).toBe(false);
  });
  it("Tab boucle dans le menu, Échap le ferme, le focus revient au bouton Menu", async () => {
    stubNarrow(true);
    const onClose = vi.fn();
    await show(menu(false, onClose)); document.getElementById("burger")!.focus();
    await show(menu(true, onClose)); await settle();
    const side = document.querySelector<HTMLElement>(".omni-shell-sidebar")!;
    const all = [...side.querySelectorAll<HTMLElement>("button")];
    all[all.length - 1].focus();
    await press("Tab");
    expect(document.activeElement).toBe(all[0]);
    await press("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(all[all.length - 1]);
    await press("Escape");
    expect(onClose).toHaveBeenCalledTimes(1);
    await show(menu(false, onClose)); await settle();
    expect(document.getElementById("main")!.hasAttribute("inert")).toBe(false);
    expect(document.activeElement?.id).toBe("burger");
  });
  it("fermé sous 900 px : inerte (Tab n'entre pas dans un menu hors-champ)", async () => {
    stubNarrow(true);
    await show(menu(false));
    expect(document.querySelector(".omni-shell-sidebar")!.hasAttribute("inert")).toBe(true);
  });
  it("sur grand écran : jamais inerte ni modal, même avec mobileOpen", async () => {
    stubNarrow(false);
    await show(menu(true)); await settle();
    const side = document.querySelector<HTMLElement>(".omni-shell-sidebar")!;
    expect(side.hasAttribute("inert")).toBe(false);
    expect(side.hasAttribute("role")).toBe(false);
    expect(document.getElementById("main")!.hasAttribute("inert")).toBe(false);
  });
});

describe("AdminHubTabs : tablist complet", () => {
  const hub = r.config.hubs.find(h => h.id === "orders")!;
  const mountTabs = (view: string, setView = vi.fn()) => show(createElement(AdminHubTabs, { registry: r, hub, view, canSee: () => true, setView }));
  const tabs = () => [...host.querySelectorAll<HTMLElement>('[role="tab"]')];

  it("aucun aria-pressed (interdit sur un onglet), tabindex itinérant 0 sur l'actif et -1 sur les autres", async () => {
    await mountTabs("queue");
    expect(tabs().some(t => t.hasAttribute("aria-pressed"))).toBe(false);
    expect(tabs().map(t => t.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
  });
  it("la tablist ne contient que des onglets ; chaque onglet a un id et aria-controls", async () => {
    await mountTabs("orders");
    const list = host.querySelector('[role="tablist"]')!;
    expect([...list.children].every(c => c.getAttribute("role") === "tab")).toBe(true);
    expect(tabs().every(t => t.id && t.getAttribute("aria-controls"))).toBe(true);
  });
  it("← → Début Fin déplacent le focus ET ouvrent la vue, avec retour circulaire", async () => {
    const setView = vi.fn();
    await mountTabs("orders", setView);
    tabs()[0].focus();
    await press("ArrowRight");
    expect(document.activeElement).toBe(tabs()[1]); expect(setView).toHaveBeenLastCalledWith("queue");
    await press("End");
    expect(document.activeElement).toBe(tabs()[4]);
    await press("ArrowRight");
    expect(document.activeElement).toBe(tabs()[0]);
    await press("ArrowLeft");
    expect(document.activeElement).toBe(tabs()[4]);
    await press("Home");
    expect(document.activeElement).toBe(tabs()[0]); expect(setView).toHaveBeenLastCalledWith("orders");
  });
  it("AdminViewHost : un tabpanel dont aria-labelledby est l'onglet actif et que les onglets contrôlent", async () => {
    await show(createElement(AdminViewHost, { registry: r, view: "queue", setView: vi.fn(), canSee: () => true, children: createElement("p", null, "contenu") }));
    const panel = host.querySelector<HTMLElement>('[role="tabpanel"]')!;
    expect(panel.textContent).toContain("contenu");
    const labelled = document.getElementById(panel.getAttribute("aria-labelledby")!)!;
    expect(labelled.getAttribute("role")).toBe("tab");
    expect(labelled.getAttribute("aria-selected")).toBe("true");
    expect(tabs().every(t => t.getAttribute("aria-controls") === panel.id)).toBe(true);
  });
  it("un seul onglet visible : pas de tabpanel (rien à relier)", async () => {
    await show(createElement(AdminViewHost, { registry: r, view: "queue", setView: vi.fn(), canSee: v => v === "queue", children: createElement("p", null, "contenu") }));
    expect(host.querySelector('[role="tabpanel"]')).toBeNull();
  });
});

describe("police d'interface sur les jetons du thème", () => {
  it("sans thème : même rendu qu'avant (Space Grotesk puis chasse fixe) ; avec thème : --o-font-body", () => {
    expect(MONO).toBe("Space Grotesk, monospace");
    expect(FONT_UI).toBe("var(--o-font-body, Space Grotesk), monospace");
    expect(FONT_TITLE).toBe("var(--o-font-display, Space Grotesk), sans-serif");
    expect(TITLE_WEIGHT).toBe("var(--o-title-weight, 300)");
  });
  it("le chrome rendu (bouton, Select, Alert, titre) lit les jetons et plus la constante", async () => {
    await show(createElement("div", null,
      createElement(Select, { options: [{ value: "a", label: "A" }], value: "a", onChange: vi.fn(), ariaLabel: "Choix" }),
      createElement(Alert, { type: "info", message: "Note" }),
      createElement(AdminPageHeader, { title: "Titre" })));
    const sel = host.querySelector<HTMLElement>(".omni-select-btn")!;
    expect(sel.style.fontFamily).toContain("--o-font-body");
    const h2 = host.querySelector<HTMLElement>("h2")!;
    expect(h2.style.fontFamily).toContain("--o-font-display");
    expect(h2.style.fontFamily).not.toContain("monospace");
    expect(h2.style.fontWeight).toContain("--o-title-weight");
  });
  it("le CSS des boutons lit --o-font-body", async () => {
    const css = document.getElementById("omni-controls")?.textContent ?? "";
    expect(css).toContain(`font-family:${FONT_UI}`);
  });
  it("règle : la police à chasse fixe (MONO) n'est plus lue par le chrome d'admin ; typography.fontDisplay reste dans theme.ts", () => {
    const web = resolve(dirname(fileURLToPath(import.meta.url)), "../src/web");
    const files = readdirSync(web).filter(f => /\.tsx?$/.test(f));
    const chrome = ["controls.tsx", "AdminSidebar.tsx", "AdminTopbar.tsx", "AdminSearchTrigger.tsx", "AdminCommandPalette.tsx", "AdminBreadcrumbs.tsx", "AdminPageHeader.tsx", "Select.tsx", "SearchableSelect.tsx", "Drawer.tsx", "Alert.tsx", "Pagination.tsx", "ConfirmDialog.tsx", "FloatingTooltip.tsx", "clp-text.ts"];
    for (const f of chrome) expect(readFileSync(resolve(web, f), "utf8"), f).not.toMatch(/\bMONO\b/);
    const direct = files.filter(f => f !== "theme.ts" && readFileSync(resolve(web, f), "utf8").includes("typography.fontDisplay"));
    expect(direct).toEqual([]);
  });
});

describe("hauteur de champ posée par le thème", () => {
  it("Select (taille normale) et Input lisent --o-field-height ; sans thème aucune hauteur minimale ; la petite taille (taille du texte) n'est pas touchée", async () => {
    expect(FIELD_HEIGHT).toBe("var(--o-field-height, auto)");
    await show(createElement("div", null,
      createElement(Select, { options: [{ value: "a", label: "A" }], value: "a", onChange: vi.fn(), ariaLabel: "Normal" }),
      createElement(Select, { options: [{ value: "a", label: "A" }], value: "a", onChange: vi.fn(), ariaLabel: "Petit", uiSize: "sm" }),
      createElement(Input, { "aria-label": "Nom" })));
    const [normal, small] = [...host.querySelectorAll<HTMLElement>(".omni-select-btn")];
    expect(normal.style.minHeight).toContain("--o-field-height");
    expect(small.style.minHeight).toBe("");
    expect(host.querySelector<HTMLElement>("input")!.parentElement!.style.minHeight).toContain("--o-field-height");
  });
});

describe("Switch : libellé dans la zone cliquable", () => {
  it("avec `text`, cliquer le texte bascule, le texte nomme le champ, la zone fait 44 px de haut", async () => {
    const onChange = vi.fn();
    await show(createElement(Switch, { checked: false, onChange, text: "Disponible" }));
    const input = host.querySelector<HTMLInputElement>('input[role="switch"]')!;
    const label = input.closest("label")!;
    expect(label.textContent).toBe("Disponible");
    expect(label.querySelector("label")).toBeNull();
    await act(async () => { (label.querySelectorAll("span")[label.querySelectorAll("span").length - 1] as HTMLElement).click(); });
    expect(onChange).toHaveBeenCalledWith(true);
    expect(document.getElementById("omni-switch")?.textContent).toContain("min-height:44px");
  });
  it("sans `text` : rendu historique (piste seule nommée par aria-label)", async () => {
    await show(createElement(Switch, { checked: true, onChange: vi.fn(), label: "Actif" }));
    expect(host.querySelector("label.omni-switch")?.getAttribute("aria-label")).toBe("Actif");
    expect(host.querySelector(".omni-switch-row")).toBeNull();
  });
});

describe("tableau : colonne masquée sur téléphone", () => {
  it("`hideOnMobile` l'emporte sur l'affichage en flex des cellules étiquetées (sinon la carte garde toutes les lignes)", () => {
    const css = DATA_TABLE_CSS;
    expect(css).toContain(".omni-dt-cell[data-label]{display:flex");
    // (0,3,0) contre (0,2,0) : le masquage gagne quel que soit l'ordre
    expect(css).toContain(".omni-dt-cell.omni-dt-hide-sm[data-label]{display:none}");
  });
});
