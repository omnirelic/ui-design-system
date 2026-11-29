// @vitest-environment jsdom
// Modal et ConfirmDialog : rôle `dialog`, modal, nommé par son titre (les confirmations de l'admin ne sont plus de simples blocs).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createElement as h } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ConfirmDialog } from "../src/web/ConfirmDialog";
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
  await act(async () => { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
  expect(onCancel).toHaveBeenCalled();
});
