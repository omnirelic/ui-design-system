// Modèle pur du canal de réponse et du verrou d'envoi du fil (extrait de omnirelic/web, omnichat W5) : options lues de `GET threads/:id/reply-channels` (engine, lot fusion), choix gardé pour la session du fil,
// verrous du composeur d'après la politique d'envoi du numéro (W4). Aucun numéro : les options ne portent que des références opaques et le nom de la ligne.
import { capsReached, type SendPolicyView } from '../channels/channels-model';

const REPLY_LABEL: Record<string, string> = { site: 'Site', whatsapp: 'WhatsApp', email: 'E-mail', sms: 'SMS', tiktok: 'TikTok' };
/** Nom d'un canal de réponse ; un genre inconnu s'affiche tel quel. */
export const replyChannelLabel = (channel: string): string => REPLY_LABEL[channel] ?? channel;

export interface ReplyOption {
  channel: string;
  channel_ref: string;
  channel_id: string | null;
  line_name: string | null;
  verified: boolean;
  is_default?: boolean;
}
export interface ReplyChannelsView { reply_channels: ReplyOption[]; default: ReplyOption | null }

/** Clé stable d'une option (garde du choix pendant la session du fil). */
export const optionKey = (o: ReplyOption): string => `${o.channel}|${o.channel_id ?? ''}|${o.channel_ref}`;
/** « WhatsApp · Cuisine » ; un canal sans ligne (site, e-mail) n'a que son genre. */
export const optionLabel = (o: ReplyOption): string => (o.line_name ? `${replyChannelLabel(o.channel)} · ${o.line_name}` : replyChannelLabel(o.channel));
/** Texte du bouton « Via Cuisine » : le nom de la ligne, sinon le genre. */
export const viaLabel = (o: ReplyOption): string => o.line_name ?? replyChannelLabel(o.channel);

/** L'option en vigueur : le choix de l'équipe s'il existe encore, sinon le défaut du serveur (canal du dernier message reçu), sinon la première option vérifiée. */
export function effectiveOption(view: ReplyChannelsView | null, pickedKey: string | null): ReplyOption | null {
  if (!view) return null;
  const usable = view.reply_channels.filter((o) => o.verified);
  const picked = pickedKey ? usable.find((o) => optionKey(o) === pickedKey) : undefined;
  return picked ?? view.default ?? usable[0] ?? null;
}
/** Vrai seulement si l'équipe a choisi autre chose que le défaut : le bouton passe en ciel et le choix part avec le message. */
export function isOverride(view: ReplyChannelsView | null, pickedKey: string | null): boolean {
  const o = effectiveOption(view, pickedKey);
  const d = view?.default ?? null;
  return o !== null && d !== null && optionKey(o) !== optionKey(d);
}
/** Charge du message : `via` et `via_channel_id` ne partent que pour un choix explicite (sinon le serveur applique son défaut). */
export function viaPayload(view: ReplyChannelsView | null, pickedKey: string | null): { via?: string; viaChannelId?: string } {
  if (!isOverride(view, pickedKey)) return {};
  const o = effectiveOption(view, pickedKey)!;
  return { via: o.channel, ...(o.channel_id ? { viaChannelId: o.channel_id } : {}) };
}
/** Genres de canaux de la personne, sans doublon, dans l'ordre du serveur : « WhatsApp, Site ». */
export const channelKinds = (view: ReplyChannelsView | null): string[] => [...new Set((view?.reply_channels ?? []).filter((o) => o.verified).map((o) => replyChannelLabel(o.channel)))];

// ── Verrous du composeur ───────────────────────────────────────────────────────────────────────────────────────────────────────
export type SendLock = { kind: 'stopped' } | { kind: 'window'; resume: string } | { kind: 'cap'; resume: string } | null;

const hourOf = (now: Date, tz: string): number => Number(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(now));
const at = (h: number): string => `${String(h % 24).padStart(2, '0')}:00`;
const insideWindow = (h: number, start: number | null, end: number | null): boolean => (start === null || end === null ? true : start < end ? h >= start && h < end : h >= start || h < end);

/** Verrou d'une réponse : arrêt d'urgence, hors fenêtre horaire, plafond de l'heure ou du jour (le plafond de nouvelles conversations ne bloque pas une réponse). Première règle qui échoue. */
export function sendLock(p: SendPolicyView | null | undefined, now: Date): SendLock {
  if (!p) return null;
  const s = p.settings;
  if (s.emergency_stop) return { kind: 'stopped' };
  const h = hourOf(now, s.timezone);
  if (!insideWindow(h, s.send_window_start_hour, s.send_window_end_hour)) return { kind: 'window', resume: at(s.send_window_start_hour!) };
  const caps = capsReached(p);
  if (caps.hour) return { kind: 'cap', resume: at(h + 1) };
  if (caps.total) return { kind: 'cap', resume: 'demain' };
  return null;
}
export function lockText(l: SendLock): string | null {
  if (!l) return null;
  if (l.kind === 'stopped') return 'Envois arrêtés';
  if (l.kind === 'window') return `Hors horaire · reprise à ${l.resume}`;
  return `Plafond atteint · reprise ${l.resume === 'demain' ? l.resume : `à ${l.resume}`}`;
}

/** Badge de canal d'un message : l'icône du canal d'origine et, quand le serveur la donne, le nom du numéro. */
export const messageBadge = (m: { origin_channel: string; channel_name?: string | null }): { channel: string; name: string | null } => ({ channel: m.origin_channel, name: m.channel_name?.trim() ? m.channel_name.trim() : null });
