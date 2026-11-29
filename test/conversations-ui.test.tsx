// @vitest-environment jsdom
// Conversations : rendu réel (jsdom) de la liste, du fil, du composeur, du sélecteur de canal, du panneau client et du cadre. Rôles, clavier, états.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement as h, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ThreadList, ThreadFlow, Composer, ReplyViaSelect, ClientPanel, ConversationsLayout, type ThreadListItemInterface, type ThreadMessageInterface, type ReplyChannelsView, type ReplyOption } from "../src/web/entry-conversations";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root; let host: HTMLElement;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ""; });
const show = (el: ReactNode) => act(async () => { root.render(el); });
const click = (el: Element | null) => act(async () => { (el as HTMLElement).click(); });
const type = (el: HTMLTextAreaElement | HTMLInputElement, value: string) => act(async () => {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => act(async () => { el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init })); });
const q = <T extends Element>(s: string) => document.querySelector<T>(s);

const th = (id: string, over: Partial<ThreadListItemInterface> = {}): ThreadListItemInterface => ({ thread_id: id, display_name: `Client ${id}`, last_message_at: null, last_direction: "in", preview: `aperçu ${id}`, unread_count: 0, ...over });

describe("ThreadList", () => {
  const base = { selectedId: null, tab: "all" as const, query: "", onTab: vi.fn(), onQuery: vi.fn(), onSelect: vi.fn() };

  it("une ligne est un bouton nommé, la ligne choisie est aria-current, les non lus ont une pastille", async () => {
    const onSelect = vi.fn();
    await show(h(ThreadList, { ...base, onSelect, selectedId: "b", items: [th("a", { unread_count: 3 }), th("b")] }));
    const rows = Array.from(document.querySelectorAll<HTMLButtonElement>(".omni-cv-row"));
    expect(rows).toHaveLength(2);
    expect(rows[1]!.getAttribute("aria-current")).toBe("true");
    expect(rows[0]!.querySelector(".omni-cv-badge")?.getAttribute("aria-label")).toBe("3 non lus");
    await click(rows[0]!);
    expect(onSelect).toHaveBeenCalledWith("a");
  });

  it("onglets en tablist : « Non lus » ne garde que les non lus ; la recherche ignore accents et casse", async () => {
    const items = [th("a", { unread_count: 1, display_name: "Éric" }), th("b", { display_name: "Marie" })];
    await show(h(ThreadList, { ...base, tab: "unread", items }));
    expect(q('[role="tablist"]')).not.toBeNull();
    expect(document.querySelectorAll(".omni-cv-row")).toHaveLength(1);
    await show(h(ThreadList, { ...base, query: "eric", items }));
    expect(document.querySelector(".omni-cv-name")?.textContent).toBe("Éric");
    await show(h(ThreadList, { ...base, query: "zzz", items }));
    expect(document.body.textContent).toContain("Aucun résultat");
  });

  it("chargement, vide, échec avec Réessayer, et Plus", async () => {
    await show(h(ThreadList, { ...base, items: null }));
    expect(q('[aria-busy="true"]')).not.toBeNull();
    await show(h(ThreadList, { ...base, items: [] }));
    expect(document.body.textContent).toContain("Aucune conversation");
    const onRetry = vi.fn();
    await show(h(ThreadList, { ...base, items: null, error: "Chargement impossible", onRetry }));
    expect(q('[role="alert"]')?.textContent).toContain("Chargement impossible");
    await click(Array.from(document.querySelectorAll("button")).find((b) => b.textContent === "Réessayer") ?? null);
    expect(onRetry).toHaveBeenCalled();
    const onMore = vi.fn();
    await show(h(ThreadList, { ...base, items: [th("a")], hasMore: true, onMore }));
    await click(Array.from(document.querySelectorAll("button")).find((b) => b.textContent === "Plus") ?? null);
    expect(onMore).toHaveBeenCalled();
  });

  it("le contact n'est jamais montré : seul le prénom et l'aperçu", async () => {
    await show(h(ThreadList, { ...base, items: [th("a", { display_name: null })] }));
    expect(document.querySelector(".omni-cv-name")?.textContent).toBe("Client");
  });
});

describe("ThreadFlow", () => {
  const m = (id: string, at: string, over: Partial<ThreadMessageInterface> = {}): ThreadMessageInterface => ({ id, direction: "in", kind: "text", body: `msg ${id}`, created_at: at, ...over });
  it("journal de messages : jour séparé, sens de la bulle, canal seulement si demandé", async () => {
    const msgs = [m("1", "2026-11-20T09:00:00", { origin_channel: "whatsapp" }), m("2", "2026-11-21T10:00:00", { direction: "out" })];
    await show(h(ThreadFlow, { messages: msgs, now: new Date("2026-11-21T12:00:00") }));
    expect(q('[role="log"]')?.getAttribute("aria-label")).toBe("Messages");
    expect(document.querySelectorAll(".omni-cv-day")).toHaveLength(2);
    expect(document.querySelectorAll('.omni-cv-bubble[data-dir="out"]')).toHaveLength(1);
    expect(document.body.textContent).not.toContain("WhatsApp");
    await show(h(ThreadFlow, { messages: msgs, showChannel: true }));
    expect(document.body.textContent).toContain("WhatsApp");
  });
  it("un événement de commande est en ligne, sans bulle", async () => {
    await show(h(ThreadFlow, { messages: [m("e", "2026-11-20T09:00:00", { body: null, order_event: { event: "status", status: "confirmed", amount: null } })] }));
    expect(document.querySelectorAll(".omni-cv-bubble")).toHaveLength(0);
    expect(document.querySelector(".omni-cv-event")?.textContent).toContain("Confirmée");
  });
  it("les messages écartés sont comptés, jamais montrés", async () => {
    await show(h(ThreadFlow, { messages: [], hidden: 2 }));
    expect(document.body.textContent).toContain("2 masqués");
  });
});

describe("Composer", () => {
  const send = async (text: string) => { const ta = q<HTMLTextAreaElement>("textarea")!; await type(ta, text); await key(ta, "Enter", { ctrlKey: true }); };
  it("Ctrl+Entrée envoie le texte rogné puis vide la zone", async () => {
    const onSend = vi.fn().mockResolvedValue(null);
    await show(h(Composer, { onSend }));
    await send("  Bonjour  ");
    expect(onSend).toHaveBeenCalledWith("Bonjour");
    expect(q<HTMLTextAreaElement>("textarea")!.value).toBe("");
  });
  it("après « Envoyer » (cliqué), le focus revient dans la zone de texte, réussite comme échec (le bouton se désactive, le focus ne se perd pas)", async () => {
    for (const result of [null, "Envoi impossible"]) {
      const onSend = vi.fn().mockResolvedValue(result);
      await show(h(Composer, { onSend }));
      const ta = q<HTMLTextAreaElement>("textarea")!;
      await type(ta, "Bonjour");
      const submit = q<HTMLButtonElement>('button[type="submit"]')!;
      submit.focus();
      await click(submit);
      expect(onSend).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(q("textarea"));
      await act(async () => root.unmount()); root = createRoot(host);
    }
  });
  it("un échec garde le texte et l'annonce", async () => {
    const onSend = vi.fn().mockResolvedValue("Envoi impossible");
    await show(h(Composer, { onSend }));
    await send("Bonjour");
    expect(q<HTMLTextAreaElement>("textarea")!.value).toBe("Bonjour");
    expect(q('[role="alert"]')?.textContent).toBe("Envoi impossible");
  });
  it("Envoyer est inactif sans texte ; le verrou dit pourquoi et bloque", async () => {
    const onSend = vi.fn();
    await show(h(Composer, { onSend }));
    expect(q<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
    await show(h(Composer, { onSend, lock: "Envois arrêtés" }));
    expect(q<HTMLTextAreaElement>("textarea")!.disabled).toBe(true);
    expect(q('[role="status"]')?.textContent).toBe("Envois arrêtés");
    expect(onSend).not.toHaveBeenCalled();
  });
  it("au-delà de 4000 caractères, l'envoi est refusé", async () => {
    const onSend = vi.fn();
    await show(h(Composer, { onSend }));
    const ta = q<HTMLTextAreaElement>("textarea")!;
    await type(ta, "a".repeat(4001));
    expect(q<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });
});

describe("ReplyViaSelect", () => {
  const opt = (channel: string, id: string | null, line: string | null): ReplyOption => ({ channel, channel_ref: `r-${channel}-${id}`, channel_id: id, line_name: line, verified: true });
  const cuisine = opt("whatsapp", "l1", "Cuisine"), site = opt("site", null, null);
  const view: ReplyChannelsView = { reply_channels: [cuisine, site], default: cuisine };
  it("menu au clavier : ouvre sur le choix courant, flèche, Échap rend le focus au bouton, choix = onPick", async () => {
    const onPick = vi.fn();
    await show(h(ReplyViaSelect, { view, current: cuisine, override: false, onPick }));
    const btn = q<HTMLButtonElement>(".omni-cv-viabtn")!;
    expect(btn.textContent).toContain("Via Cuisine");
    await click(btn);
    const items = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
    expect(items).toHaveLength(2);
    expect(document.activeElement).toBe(items[0]);
    await key(items[0]!, "ArrowDown");
    expect(document.activeElement).toBe(items[1]);
    await key(items[1]!, "Escape");
    expect(q('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(btn);
    await click(btn);
    await click(document.querySelectorAll('[role="menuitemradio"]')[1]!);
    expect(onPick).toHaveBeenCalledWith("site||r-site-null");
  });
  it("un autre choix que le défaut est marqué", async () => {
    await show(h(ReplyViaSelect, { view, current: site, override: true, onPick: vi.fn() }));
    expect(q(".omni-cv-viabtn")?.getAttribute("data-override")).toBe("true");
  });
});

describe("ConversationsLayout et ClientPanel", () => {
  it("un seul volet à la fois (data-open), retour par « Conversations », panneau client repliable", async () => {
    const onBack = vi.fn();
    await show(h(ConversationsLayout, { open: "thread", list: h("nav", null, "liste"), title: "Awa", onBack, panel: h("p", null, "fiche") }, h("div", null, "fil")));
    expect(q(".omni-cv")?.getAttribute("data-open")).toBe("thread");
    await click(Array.from(document.querySelectorAll("button")).find((b) => b.textContent === "Conversations") ?? null);
    expect(onBack).toHaveBeenCalled();
    const toggle = Array.from(document.querySelectorAll("button")).find((b) => b.textContent === "Client")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(q(".omni-cv-thread")?.getAttribute("data-panel")).toBe("open");
    expect(q("aside")?.getAttribute("aria-label")).toBe("Client");
  });
  it("sans fil ouvert, l'espace réservé occupe le volet", async () => {
    await show(h(ConversationsLayout, { open: "list", list: h("nav", null, "liste"), onBack: vi.fn() }));
    expect(document.body.textContent).toContain("Choisir une conversation");
  });
  it("panneau client : prénom, indice masqué, canaux, objets liés cliquables ; sans lien, pas de section", async () => {
    const onOpenLink = vi.fn();
    await show(h(ClientPanel, { name: "Awa", hint: "…8975", channels: ["WhatsApp"], links: [{ id: "r1", label: "Réservation #12", status: "Confirmée", tone: "open" }], onOpenLink }));
    expect(document.body.textContent).toContain("…8975");
    await click(q(".omni-cv-link"));
    expect(onOpenLink).toHaveBeenCalledWith("r1");
    await show(h(ClientPanel, { name: "Awa" }));
    expect(q("section")).toBeNull();
  });
});
