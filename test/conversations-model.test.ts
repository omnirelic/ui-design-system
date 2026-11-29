import { describe, expect, it } from "vitest";
import { appendThreads, eventText, type ThreadMessageInterface, hiddenLabel, statusLabel, statusTone, threadName, timeLabel, timelineOf } from "../src/web/conversations/conversations-model";


const NOW = new Date("2026-11-20T15:00:00");
const msg = (id: string, at: string, over: Partial<ThreadMessageInterface> = {}): ThreadMessageInterface =>
  ({ id, direction: "in", kind: "text", body: "Bonjour", order_ref: null, order_event: null, created_at: at, ...over });

describe("vue Conversations de la cuisine : modèle", () => {
  it("statuts en français, jamais un code brut ; inconnu = En cours", () => {
    expect(statusLabel("queued")).toBe("En file");
    expect(statusLabel("processing")).toBe("En préparation");
    expect(statusLabel("ready_for_pickup")).toBe("Prête");
    expect(statusLabel("zzz_inconnu")).toBe("En cours");
    expect(statusTone("delivered")).toBe("done");
    expect(statusTone("cancelled")).toBe("bad");
    expect(statusTone("queued")).toBe("open");
  });
  it("nom : le prénom du moteur, sinon Client (jamais un numéro)", () => {
    expect(threadName("Carine")).toBe("Carine");
    expect(threadName(null)).toBe("Client");
    expect(threadName("  ")).toBe("Client");
  });
  it("heure aujourd'hui, date courte sinon, vide sans date", () => {
    expect(timeLabel("2026-11-20T14:38:00", NOW)).toMatch(/14[:h]38/);
    expect(timeLabel("2026-11-03T12:10:00", NOW)).toMatch(/3 nov/);
    expect(timeLabel(null, NOW)).toBe("");
    expect(timeLabel("pas une date", NOW)).toBe("");
  });
  it("compteur de masqués : accordé, absent à zéro", () => {
    expect(hiddenLabel(undefined)).toBeNull();
    expect(hiddenLabel(0)).toBeNull();
    expect(hiddenLabel(1)).toBe("1 masqué");
    expect(hiddenLabel(3)).toBe("3 masqués");
  });
  it("événements de commande en une ligne : statut ou paiement avec montant", () => {
    expect(eventText({ event: "status", status: "processing", amount: null })).toBe("En préparation");
    expect(eventText({ event: "status", status: null, amount: null })).toBe("Commande");
    expect(eventText({ event: "payment", status: null, amount: null })).toBe("Paiement");
    expect(eventText({ event: "payment", status: null, amount: 6500 })).toBe("Paiement · 6 500 F");
  });
  it("fil : ordre chronologique, un séparateur par jour, événement sans bulle, pièce jointe nommée", () => {
    const out = timelineOf([
      msg("c", "2026-11-20T13:12:00", { body: null, order_event: { event: "status", status: "queued", amount: null } }),
      msg("a", "2026-11-19T18:02:00", { body: "Un poulet DG svp" }),
      msg("b", "2026-11-20T13:05:00", { direction: "out", body: "C'est noté" }),
      msg("d", "2026-11-20T13:20:00", { body: null, kind: "image" }),
      msg("e", "2026-11-20T13:21:00", { body: " ", kind: "audio" }),
    ], NOW);
    expect(out.map(e => e.type)).toEqual(["day", "message", "day", "message", "event", "message", "message"]);
    expect(out.filter(e => e.type === "day").map(e => (e as { label: string }).label)).toEqual(["19 novembre", "Aujourd'hui"]);
    const texts = out.flatMap(e => (e.type === "message" ? [e.text] : []));
    expect(texts).toEqual(["Un poulet DG svp", "C'est noté", "Photo", "Pièce jointe"]);
    expect(out.find(e => e.type === "event")).toMatchObject({ text: "En file" });
  });
  it("page suivante : ajoutée à la suite, sans doublon", () => {
    const t = (id: string) => ({ thread_id: id, display_name: null, last_message_at: null, last_direction: null, preview: null, unread_count: 0 });
    expect(appendThreads([t("a"), t("b")], [t("b"), t("c")]).map(i => i.thread_id)).toEqual(["a", "b", "c"]);
  });
});

import { filterThreads, initialsOf, parseTab, threadPaneState } from "../src/web/conversations/conversations-model";
import type { ThreadListItemInterface } from "../src/web/conversations/conversations-model";

const row = (over: Partial<ThreadListItemInterface>): ThreadListItemInterface => ({ thread_id: "t", display_name: "Carine", last_message_at: null, last_direction: "in", preview: "Un ndolé svp", unread_count: 0, ...over });

describe("parité Conversations : avatar, filtres, volet de droite", () => {
  it("initiales : deux lettres au plus, « C » sans prénom", () => {
    expect(initialsOf("Marie Claire Nguema")).toBe("MC");
    expect(initialsOf("éric")).toBe("É");
    expect(initialsOf(null)).toBe("C");
  });
  it("onglet Non lus : seulement les fils non lus ; onglet inconnu = Tout", () => {
    const items = [row({ thread_id: "a", unread_count: 2 }), row({ thread_id: "b" })];
    expect(filterThreads(items, "unread", "").map(i => i.thread_id)).toEqual(["a"]);
    expect(filterThreads(items, "all", "")).toHaveLength(2);
    expect(parseTab("unread")).toBe("unread");
    expect(parseTab("nimporte")).toBe("all");
    expect(parseTab(null)).toBe("all");
  });
  it("recherche : prénom ou aperçu, accents et casse ignorés ; sans prénom, « Client »", () => {
    const items = [row({ thread_id: "a", display_name: "Éric", preview: "Bonjour" }), row({ thread_id: "b", display_name: null, preview: "Merci" })];
    expect(filterThreads(items, "all", "eric").map(i => i.thread_id)).toEqual(["a"]);
    expect(filterThreads(items, "all", "MERCI").map(i => i.thread_id)).toEqual(["b"]);
    expect(filterThreads(items, "all", "client").map(i => i.thread_id)).toEqual(["b"]);
    expect(filterThreads(items, "all", "zzz")).toEqual([]);
  });
  it("volet de droite : jamais vide sans raison (rien de choisi, chargement, échec, fil)", () => {
    expect(threadPaneState(null, false, false)).toBe("none");
    expect(threadPaneState("t1", false, false)).toBe("loading");
    expect(threadPaneState("t1", false, true)).toBe("failed");
    expect(threadPaneState("t1", true, true)).toBe("ready"); // une copie connue reste affichée même si la relecture échoue
    expect(threadPaneState("t1", true, false)).toBe("ready");
  });
});
