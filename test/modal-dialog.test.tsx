// @vitest-environment jsdom
// Modal et ConfirmDialog : rôle `dialog`, modal, nommé par son titre (les confirmations de l'admin ne sont plus de simples blocs).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createElement as h } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ConfirmDialog } from "../src/web/ConfirmDialog";
import { Modal } from "../src/web/Modal";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root; let host: HTMLElement;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ""; });

it("la confirmation est un dialogue modal nommé par son titre ; Échap annule", async () => {
  const onCancel = vi.fn();
  await act(async () => { root.render(h(ConfirmDialog, { open: true, title: "Déconnecter le numéro ?", message: "Message.", onConfirm: vi.fn(), onCancel })); });
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  expect(dialog.getAttribute("aria-label")).toBe("Déconnecter le numéro ?");
  await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); });
  expect(onCancel).toHaveBeenCalled();
});

// Focus d'une fenêtre modale (verdict de Nadia sur blkwlkr/web#34, fenêtre « Déconnecter le numéro ? ») : le focus y entre, y boucle, et revient à l'ouvreur.
const page = (open: boolean, extra: { onClose?: () => void; returnFocusTo?: () => HTMLElement | null; opener?: boolean } = {}) => h("div", null,
  extra.opener === false ? null : h("button", { id: "opener" }, "Déconnecter"),
  h("main", { id: "behind" }, h("button", { id: "behind-btn" }, "derrière")),
  h(Modal, { open, onClose: extra.onClose ?? vi.fn(), title: "Déconnecter ?", returnFocusTo: extra.returnFocusTo, footer: h("button", { id: "ok" }, "Déconnecter") }, h("p", null, "Texte")));
const tab = (shiftKey = false) => act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey, bubbles: true, cancelable: true })); });

it("modale : le focus entre dans la fenêtre à l'ouverture (sur Fermer), la page derrière devient inerte", async () => {
  await act(async () => { root.render(page(false)); });
  document.getElementById("opener")!.focus();
  await act(async () => { root.render(page(true)); });
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Fermer");
  expect(document.getElementById("behind")!.hasAttribute("inert")).toBe(true);
});

it("modale : Tab et Maj+Tab bouclent dans la fenêtre", async () => {
  await act(async () => { root.render(page(true)); });
  const ok = document.getElementById("ok")!; ok.focus();
  await tab();
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Fermer");
  await tab(true);
  expect(document.activeElement).toBe(ok);
});

it("modale : à la fermeture, le focus revient au bouton qui l'a ouverte et la page redevient active", async () => {
  await act(async () => { root.render(page(false)); });
  document.getElementById("opener")!.focus();
  await act(async () => { root.render(page(true)); });
  await act(async () => { root.render(page(false)); });
  expect(document.activeElement?.id).toBe("opener");
  expect(document.getElementById("behind")!.hasAttribute("inert")).toBe(false);
});

it("modale : l'ouvreur a disparu (l'action le remplace) → le focus va à `returnFocusTo`, jamais perdu sur <body>", async () => {
  await act(async () => { root.render(page(false)); });
  document.getElementById("opener")!.focus();
  await act(async () => { root.render(page(true)); });
  await act(async () => { root.render(page(false, { opener: false, returnFocusTo: () => document.getElementById("behind-btn") })); });
  expect(document.activeElement?.id).toBe("behind-btn");
});

it("modale : le focus déjà posé ailleurs pendant la fermeture n'est pas repris", async () => {
  await act(async () => { root.render(page(false)); });
  document.getElementById("opener")!.focus();
  await act(async () => { root.render(page(true)); });
  document.getElementById("behind-btn")!.removeAttribute("inert");
  (document.getElementById("behind-btn") as HTMLElement).focus();
  await act(async () => { root.render(page(false)); });
  expect(document.activeElement?.id).toBe("behind-btn");
});

it("modale : Échap ferme sans doubler l'appel", async () => {
  const onClose = vi.fn();
  await act(async () => { root.render(page(true, { onClose })); });
  await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); });
  expect(onClose).toHaveBeenCalledTimes(1);
});
