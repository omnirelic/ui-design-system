// Modèle pur des conversations d'une entreprise (extrait de la vue Messages de cuisines.cm, rétro-compatible) : libellés français, fil groupé par jour, compteur de masqués,
// filtre de la liste, état du volet. Formes lues telles que la messagerie omnirelic les rend (snake_case) ; aucune dépendance React, aucun réseau.

export interface ThreadListItemInterface {
  thread_id: string;
  display_name: string | null;
  last_message_at: string | null;
  last_direction: "in" | "out" | null;
  preview: string | null;
  unread_count: number;
  hidden?: number;
}
export interface OrderEventInterface { event: "status" | "payment"; status: string | null; amount: number | null }
export interface ThreadMessageInterface {
  id: string;
  direction: "in" | "out";
  kind: string;
  body: string | null;
  order_ref?: string | null;
  order_event?: OrderEventInterface | null;
  /** Canal d'origine (`whatsapp`, `site`…) quand le serveur le donne. */
  origin_channel?: string;
  created_at: string;
}

const STATUS_LABEL: Readonly<Record<string, string>> = {
  created: "Reçue", reserved: "Réservée", scheduled: "Programmée", pending_payment: "Paiement", confirmed: "Confirmée", queued: "En file", processing: "En préparation", preparing: "En préparation",
  ready_for_pickup: "Prête", assigned_courier: "Livreur assigné", assigned_driver: "Livreur assigné", picked_up: "Récupérée",
  on_the_way: "En route", arrived: "Arrivée", delivered: "Livrée", cancelled: "Annulée",
};
export const statusLabel = (status: string): string => STATUS_LABEL[status] ?? "En cours";

/** Couleur du point de statut : fini = vert, annulé = rouge, le reste = neutre. */
export type StatusTone = "done" | "bad" | "open";
export const statusTone = (status: string): StatusTone => (status === "delivered" ? "done" : status === "cancelled" ? "bad" : "open");

export const threadName = (name: string | null): string => (name?.trim() ? name.trim() : "Client");

const SAME_DAY = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString();

/** « 14:38 » aujourd'hui, « 3 nov. » sinon ; vide si la date est absente ou illisible. */
export function timeLabel(iso: string | null, now: Date = new Date()): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return SAME_DAY(d, now)
    ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

const dayLabel = (d: Date, now: Date): string => (SAME_DAY(d, now) ? "Aujourd'hui" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }));

export const money = (n: number): string => `${n.toLocaleString("fr-FR").replace(/[  ]/g, " ")} F`;

export function eventText(e: OrderEventInterface): string {
  if (e.event === "status") return e.status ? statusLabel(e.status) : "Commande";
  return e.amount !== null ? `Paiement · ${money(e.amount)}` : "Paiement";
}

export type TimelineEntry =
  | { type: "day"; key: string; label: string }
  | { type: "event"; key: string; text: string; time: string }
  | { type: "message"; key: string; direction: "in" | "out"; text: string; time: string; channel: string | null };

export const channelLabel = (channel: string | undefined): string | null => (channel ? ({ site: "Site", whatsapp: "WhatsApp", whatsapp_legacy: "WhatsApp", email: "E-mail", sms: "SMS", tiktok: "TikTok" } as Record<string, string>)[channel] ?? null : null);

const mediaText = (m: ThreadMessageInterface): string => (/image|photo/.test(m.kind) ? "Photo" : "Pièce jointe");

/** Fil dans l'ordre chronologique, un séparateur à chaque changement de jour ; événements de commande en ligne, sans bulle. */
export function timelineOf(messages: readonly ThreadMessageInterface[], now: Date = new Date()): TimelineEntry[] {
  const sorted = [...messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const out: TimelineEntry[] = [];
  let lastDay = "";
  for (const m of sorted) {
    const d = new Date(m.created_at);
    if (!Number.isNaN(d.getTime()) && d.toDateString() !== lastDay) {
      lastDay = d.toDateString();
      out.push({ type: "day", key: `day-${lastDay}`, label: dayLabel(d, now) });
    }
    const time = timeLabel(m.created_at, d);
    if (m.order_event) out.push({ type: "event", key: m.id, text: eventText(m.order_event), time });
    else out.push({ type: "message", key: m.id, direction: m.direction, text: m.body?.trim() ? m.body : mediaText(m), time, channel: channelLabel(m.origin_channel) });
  }
  return out;
}

/** « 3 masqués » : messages du fil qui ne concernent pas cette cuisine ; rien à zéro. */
export const hiddenLabel = (n: number | undefined): string | null => (n && n > 0 ? `${n} ${n > 1 ? "masqués" : "masqué"}` : null);


/** Page suivante ajoutée à la liste, sans doublon (un fil déjà présent garde sa place). */
export const appendThreads = (prev: readonly ThreadListItemInterface[], next: readonly ThreadListItemInterface[]): ThreadListItemInterface[] => {
  const seen = new Set(prev.map(i => i.thread_id));
  return [...prev, ...next.filter(i => !seen.has(i.thread_id))];
};

/** Initiales de l'avatar (deux lettres au plus) ; « C » pour un client sans prénom. */
export const initialsOf = (name: string | null): string => threadName(name).split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join("").toUpperCase() || "C";

export type MessagesTab = "all" | "unread";
export const TABS: readonly { id: MessagesTab; label: string }[] = [{ id: "all", label: "Tout" }, { id: "unread", label: "Non lus" }];
export const parseTab = (value: string | null): MessagesTab => (value === "unread" ? "unread" : "all");

const fold = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Filtre de la liste côté page : onglet « Non lus » et recherche sur le prénom et l'aperçu (accents et casse ignorés). */
export function filterThreads(items: readonly ThreadListItemInterface[], tab: MessagesTab, query: string): ThreadListItemInterface[] {
  const q = fold(query.trim());
  return items.filter(i => (tab === "all" || i.unread_count > 0) && (q === "" || fold(`${threadName(i.display_name)} ${i.preview ?? ""}`).includes(q)));
}

/** Ce que montre le volet de droite : rien de choisi, chargement (sans copie), échec (sans copie), ou le fil (copie ou fraîche). */
export type ThreadPaneState = "none" | "loading" | "failed" | "ready";
export const threadPaneState = (openId: string | null, hasThread: boolean, failed: boolean): ThreadPaneState =>
  openId === null ? "none" : hasThread ? "ready" : failed ? "failed" : "loading";
