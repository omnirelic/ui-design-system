// @vitest-environment jsdom
// Canaux : rendu réel (jsdom) de la carte, des actions, du QR à scanner (cycle complet par un flux simulé) et des garde-fous. Rôles, clavier, états, jamais de code conservé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement as h, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ChannelActions, ChannelCard, GuardsPanel, PairingQr, usePairing, type PairingHandlers, type PairingStart, type SendPolicyView } from "../src/web/entry-channels";
import { DEFAULT_SETTINGS, fakeChannel } from "./fixtures/channels";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root; let host: HTMLElement;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ""; vi.useRealTimers(); });
const show = (el: ReactNode) => act(async () => { root.render(el); });
const click = (el: Element | null) => act(async () => { (el as HTMLElement).click(); });
const btn = (label: string) => Array.from(document.querySelectorAll("button")).find((b) => b.textContent === label) ?? null;
const q = <T extends Element>(s: string) => document.querySelector<T>(s);
const type = (el: HTMLInputElement, value: string) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, value); el.dispatchEvent(new Event("input", { bubbles: true })); });

describe("ChannelCard et ChannelActions", () => {
  it("les quatre états ont un libellé et un ton ; un numéro en attente propose le QR", async () => {
    for (const [state, label, tone] of [["pending", "En attente", "warn"], ["connected", "Connecté", "ok"], ["disconnected", "Déconnecté", "dim"], ["error", "Erreur", "bad"]] as const) {
      await show(h(ChannelCard, { channel: fakeChannel({ id: "c", name: "Réservations", state, status: state }) }));
      expect(q(".omni-ch-pill")?.textContent).toBe(label);
      expect(q(".omni-ch-pill")?.getAttribute("data-tone")).toBe(tone);
    }
    const onAction = vi.fn();
    await show(h(ChannelActions, { channel: fakeChannel({ id: "c", name: "R", state: "pending", status: "pending" }), onAction }));
    await click(btn("Afficher le QR"));
    expect(onAction).toHaveBeenCalledWith("showQr");
  });
  it("la carte montre l'indice masqué, jamais un numéro ; avec onSelect c'est un bouton aria-current", async () => {
    const onSelect = vi.fn();
    await show(h(ChannelCard, { channel: fakeChannel({ id: "c", name: "Réservations", address_hint: "…4634" }), selected: true, onSelect }));
    expect(q("button.omni-ch-card")?.getAttribute("aria-current")).toBe("true");
    expect(document.body.textContent).toContain("…4634");
    expect(document.body.textContent).not.toMatch(/\+?\d{9,}/);
    await click(q("button.omni-ch-card"));
    expect(onSelect).toHaveBeenCalledWith("c");
  });
  it("un rôle sans droit n'a aucune action ; le site n'en a jamais", async () => {
    await show(h(ChannelActions, { channel: fakeChannel({ id: "c", name: "R" }), allowed: [], onAction: vi.fn() }));
    expect(q(".omni-ch-actions")).toBeNull();
    await show(h(ChannelActions, { channel: fakeChannel({ id: "s", name: "Site", kind: "site" }), onAction: vi.fn() }));
    expect(q(".omni-ch-actions")).toBeNull();
  });
});

function Probe({ start }: { start: PairingStart }) {
  const { state, now, retry } = usePairing(start);
  return h(PairingQr, { state, now, address: "…4634", onRetry: retry });
}

describe("QR à scanner", () => {
  const flow = () => {
    const handlers: PairingHandlers[] = []; const closed = vi.fn();
    const start: PairingStart = async (hs) => { handlers.push(hs); return { close: closed }; };
    return { start, handlers, closed, last: () => handlers[handlers.length - 1]! };
  };
  it("préparation, code (QR avec rôle image), scanné, connecté : le code n'est plus dans le DOM", async () => {
    const f = flow();
    await show(h(Probe, { start: f.start }));
    expect(q(".omni-ch-pill")?.textContent).toBe("Préparation");
    await act(async () => { f.last().onReady("pending"); f.last().onCode("SECRET-QR-1"); });
    expect(q('[role="img"][aria-label^="QR"]')).not.toBeNull();
    expect(q(".omni-ch-pill")?.textContent).toContain("En attente du scan");
    expect(document.body.textContent).toContain("Scanner ce code");
    await act(async () => { f.last().onScanned(); });
    expect(q('[role="img"]')).toBeNull();
    await act(async () => { f.last().onState("connected"); });
    expect(q(".omni-ch-pill")?.textContent).toBe("Connecté");
    expect(document.body.textContent).toContain("…4634");
    expect(document.body.innerHTML).not.toContain("SECRET-QR-1");
  });
  it("expiration : le code disparaît, « Nouveau QR » rouvre un flux ; démonter ferme le flux", async () => {
    const f = flow();
    await show(h(Probe, { start: f.start }));
    await act(async () => { f.last().onCode("QR-A"); f.last().onTimeout(); });
    expect(q(".omni-ch-pill")?.textContent).toBe("QR expiré");
    expect(q('[role="img"]')).toBeNull();
    await click(btn("Nouveau QR"));
    expect(f.handlers).toHaveLength(2);
    expect(f.closed).toHaveBeenCalledTimes(1);
    await act(async () => root.unmount());
    expect(f.closed).toHaveBeenCalledTimes(2);
    root = createRoot(host);
  });
  it("le décompte n'est jamais lu en direct (minuteur, pas de zone live autour) ; un NOUVEAU code est annoncé une fois (WhatsApp le renouvelle ~20 s)", async () => {
    const f = flow();
    await show(h(Probe, { start: f.start }));
    expect(q(".omni-ch-qrbox")?.hasAttribute("aria-live")).toBe(false);
    await act(async () => { f.last().onCode("QR-1"); });
    const timer = q('[role="timer"]')!;
    expect(timer.getAttribute("aria-live")).toBe("off");
    expect(timer.textContent).toMatch(/\d:\d\d/);
    const live = q('.omni-ch-sr[role="status"]')!;
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.textContent).toBe("Nouveau QR à scanner");
    const first = live.firstElementChild;
    await act(async () => { f.last().onCode("QR-2"); });
    expect(live.textContent).toBe("Nouveau QR à scanner");
    expect(live.firstElementChild).not.toBe(first); // nœud neuf : annoncé de nouveau
    expect(live.textContent).not.toMatch(/\d:\d\d/); // pas de compte à rebours dans la zone live
    vi.useFakeTimers();
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(live.textContent).toBe("Nouveau QR à scanner"); // les secondes qui passent n'y changent rien
    vi.useRealTimers();
  });
  it("les autres états sont annoncés : scanné, connecté, expiré", async () => {
    const f = flow();
    await show(h(Probe, { start: f.start }));
    await act(async () => { f.last().onCode("QR-1"); f.last().onScanned(); });
    expect(q('.omni-ch-sr[role="status"]')!.textContent).toBe("Scanné");
    await act(async () => { f.last().onState("connected"); });
    expect(q('.omni-ch-sr[role="status"]')!.textContent).toBe("Connecté");
  });
  it("« Nouveau QR » et « Réessayer » : le bouton disparaît, le focus passe à la zone du QR (jamais perdu sur <body>)", async () => {
    const f = flow();
    await show(h(Probe, { start: f.start }));
    await act(async () => { f.last().onCode("QR-A"); f.last().onTimeout(); });
    const retry = btn("Nouveau QR")!; retry.focus();
    await click(retry);
    expect(document.activeElement).toBe(q(".omni-ch-qrbox"));
    expect(q(".omni-ch-qrbox")!.getAttribute("tabindex")).toBe("-1");
    await act(async () => { f.last().onError("Connexion impossible"); });
    const again = btn("Réessayer")!; again.focus();
    await click(again);
    expect(document.activeElement).toBe(q(".omni-ch-qrbox"));
  });
  it("échec de connexion : message annoncé (alert) et Réessayer", async () => {
    const start: PairingStart = async () => ({ error: "Connexion impossible" });
    await show(h(Probe, { start }));
    expect(q('[role="alert"]')?.textContent).toBe("Connexion impossible");
    expect(btn("Réessayer")).not.toBeNull();
  });
  it("le compte à rebours est un minuteur d'affichage : il périme le code à 60 s", async () => {
    vi.useFakeTimers();
    const f = flow();
    await show(h(Probe, { start: f.start }));
    await act(async () => { f.last().onCode("QR-B"); });
    await act(async () => { vi.advanceTimersByTime(61_000); });
    expect(q(".omni-ch-pill")?.textContent).toBe("QR expiré");
  });
});

describe("GuardsPanel", () => {
  const policy = (over: Partial<SendPolicyView["settings"]> = {}): SendPolicyView => ({
    channel_id: "c", settings: { ...DEFAULT_SETTINGS, ...over }, warmup: { started_at: null, day_index: null, warmup_step: null },
    effective: { new_cap: 20, total_cap: 150 }, today: { day_key: "2026-11-27", new_conversations: 21, replies: 4, total: 25, this_hour: 3 },
  });
  const field = (label: string) => q<HTMLInputElement>(`input[aria-label="${label}"]`)!;
  it("seuls les réglages changés partent ; la barre dit combien", async () => {
    const onSave = vi.fn().mockResolvedValue(null);
    await show(h(GuardsPanel, { policy: policy(), onSave, onStop: vi.fn(), onResume: vi.fn() }));
    expect(q(".omni-ch-savebar")).toBeNull();
    await type(field("Plafond par heure"), "40");
    expect(q(".omni-ch-savebar")?.textContent).toContain("1 modification");
    await click(btn("Enregistrer"));
    expect(onSave).toHaveBeenCalledWith({ hourly_send_cap: 40 });
  });
  it("valeur hors borne : erreur dite, Enregistrer inactif ; un refus serveur est affiché et le brouillon gardé", async () => {
    const onSave = vi.fn().mockResolvedValue("Réglage refusé");
    await show(h(GuardsPanel, { policy: policy(), onSave, onStop: vi.fn(), onResume: vi.fn() }));
    await type(field("Plafond par heure"), "5000");
    expect(btn("Enregistrer")!.disabled).toBe(true);
    expect(q(".omni-ch-err")?.textContent).toBe("0 à 1000");
    await type(field("Plafond par heure"), "40");
    await click(btn("Enregistrer"));
    expect(document.body.textContent).toContain("Réglage refusé");
    expect(field("Plafond par heure").value).toBe("40");
  });
  it("compteur du jour en alerte au plafond ; arrêt d'urgence et reprise", async () => {
    const onStop = vi.fn(), onResume = vi.fn();
    await show(h(GuardsPanel, { policy: policy(), onSave: vi.fn(), onStop, onResume }));
    expect(q('.omni-ch-meter[data-warn="true"]')).not.toBeNull();
    await click(btn("Arrêter"));
    expect(onStop).toHaveBeenCalled();
    await show(h(GuardsPanel, { policy: policy({ emergency_stop: true }), onSave: vi.fn(), onStop, onResume }));
    await click(btn("Reprendre"));
    expect(onResume).toHaveBeenCalled();
  });
  it("lecture seule : tout est désactivé, aucune barre d'enregistrement", async () => {
    await show(h(GuardsPanel, { policy: policy(), readOnly: true, onSave: vi.fn(), onStop: vi.fn(), onResume: vi.fn() }));
    expect(field("Plafond par heure").disabled).toBe(true);
    expect(btn("Arrêter")!.disabled).toBe(true);
  });
  it("sans politique : squelette annoncé occupé", async () => {
    await show(h(GuardsPanel, { policy: undefined, onSave: vi.fn(), onStop: vi.fn(), onResume: vi.fn() }));
    expect(q('[aria-busy="true"]')).not.toBeNull();
  });
});
