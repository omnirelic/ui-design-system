// Modèle pur des canaux de messagerie (extrait de omnirelic/web, vue Canaux) : formes lues de `v1/admin/message-channels`, libellés français, groupes, pastilles,
// brouillon des garde-fous, bornes (miroir des CHECK du serveur : le serveur fait foi). Aucun numéro en clair : le serveur ne rend qu'un indice masqué.
// Aucun réseau, aucun routeur : l'application fournit les données et branche les actions.

export type ChannelKind = 'whatsapp' | 'sms' | 'site' | 'tiktok' | 'email';
/** `error` : état d'affichage quand la lecture de la ligne échoue (le serveur n'en rend pas) ou que l'adaptateur signale une panne. */
export type ChannelState = 'connected' | 'disconnected' | 'pending' | 'disabled' | 'error';

export interface Channel {
  id: string;
  kind: ChannelKind;
  name: string;
  owner_kind: 'network' | 'provider';
  provider_slug: string | null;
  status: ChannelState;
  state: ChannelState;
  enabled: boolean;
  address_hint: string | null;
  has_address: boolean;
  last_connected_at: string | null;
  created_at: string;
  adapter_available: boolean;
  connectable: boolean;
}

export interface ChannelSettings {
  daily_new_conversation_cap: number;
  reply_first: boolean;
  pause_min_seconds: number;
  pause_max_seconds: number;
  hourly_send_cap: number;
  daily_send_cap: number;
  warmup_steps: number[];
  send_window_start_hour: number | null;
  send_window_end_hour: number | null;
  timezone: string;
  emergency_stop: boolean;
}

export interface SendPolicyView {
  channel_id: string;
  settings: ChannelSettings;
  warmup: { started_at: string | null; day_index: number | null; warmup_step: number | null };
  /** Plafonds en vigueur AUJOURD'HUI (montée en charge comprise). */
  effective: { new_cap: number; total_cap: number };
  today: { day_key: string; new_conversations: number; replies: number; total: number; this_hour: number };
}

/** Bornes des réglages : celles des CHECK de W4 (décision de Diego du 2026-11-27), l'engine reste l'autorité. */
export const SETTINGS_BOUNDS = { new_max: 1000, hourly_max: 1000, daily_max: 5000, pause_max: 3600, steps_max_count: 30, step_max: 5000, hour_max: 23 } as const;
/** Paliers rendus à l'activation de la montée en charge : défaut du kit (`CHANNEL_SETTINGS_DEFAULTS.warmup_steps`). */
export const DEFAULT_WARMUP_STEPS: readonly number[] = [10, 20, 40, 70, 100];
export const CHANNEL_NAME_MAX = 40;

export const STATE_LABEL: Record<ChannelState, string> = { connected: 'Connecté', disconnected: 'Déconnecté', pending: 'En attente', disabled: 'Désactivé', error: 'Erreur' };
export const isChannelState = (v: unknown): v is ChannelState => v === 'connected' || v === 'disconnected' || v === 'pending' || v === 'disabled' || v === 'error';

export interface ChannelGroup { kind: ChannelKind; label: string; soon: boolean; items: Channel[] }
const GROUPS: { kind: ChannelKind; label: string; always: boolean }[] = [
  { kind: 'whatsapp', label: 'WhatsApp', always: true },
  { kind: 'site', label: 'Site', always: true },
  { kind: 'tiktok', label: 'TikTok', always: false },
  { kind: 'sms', label: 'SMS', always: false },
  { kind: 'email', label: 'E-mail', always: false },
];
/** Liste groupée par type ; un type sans ligne et sans transport (TikTok, SMS, E-mail) n'est qu'un titre « À venir », jamais une ligne ni un bouton. */
export function groupChannels(list: Channel[]): ChannelGroup[] {
  return GROUPS.map((g) => {
    const items = list.filter((c) => c.kind === g.kind);
    return { kind: g.kind, label: g.label, soon: !g.always && items.length === 0, items };
  });
}

/** Les lignes pour lesquelles un QR a un sens : un numéro, pas le site. */
export const canPair = (c: Channel): boolean => c.kind !== 'site' && c.connectable;

export type ChannelAction = 'disconnect' | 'reconnect' | 'showQr' | 'disable' | 'enable' | 'unlink';
/** Actions du détail selon l'état (tableau du cahier). Le site n'a ni QR ni déconnexion : aucune action. */
export function actionsFor(c: Channel): ChannelAction[] {
  if (c.kind === 'site') return [];
  switch (c.state) {
    case 'connected': return ['disconnect', 'disable', 'unlink'];
    case 'disconnected': return ['reconnect', 'disable', 'unlink'];
    case 'pending': return ['showQr', 'unlink'];
    case 'disabled': return ['enable', 'unlink'];
    case 'error': return ['reconnect', 'unlink'];
  }
}
export const ACTION_LABEL: Record<ChannelAction, string> = { disconnect: 'Déconnecter', reconnect: 'Reconnecter', showQr: 'Afficher le QR', disable: 'Désactiver', enable: 'Réactiver', unlink: 'Délier' };

export interface Pill { tone: 'ok' | 'warn' | 'bad' | 'dim' | 'acc'; label: string }
export interface CapsReached { new: boolean; total: boolean; hour: boolean }
export function capsReached(p: SendPolicyView | undefined): CapsReached {
  if (!p) return { new: false, total: false, hour: false };
  return { new: p.today.new_conversations >= p.effective.new_cap, total: p.today.total >= p.effective.total_cap, hour: p.today.this_hour >= p.settings.hourly_send_cap };
}
export const anyCap = (c: CapsReached): boolean => c.new || c.total || c.hour;

export function statePill(state: ChannelState): Pill {
  return { tone: state === 'connected' ? 'ok' : state === 'pending' ? 'warn' : state === 'error' ? 'bad' : 'dim', label: STATE_LABEL[state] };
}
/** Pastilles supplémentaires seulement si utiles : Plafond (ambre) et Arrêté (rouge). */
export function extraPills(p: SendPolicyView | undefined): Pill[] {
  const out: Pill[] = [];
  if (p?.settings.emergency_stop) out.push({ tone: 'bad', label: 'Arrêté' });
  if (p && anyCap(capsReached(p))) out.push({ tone: 'warn', label: 'Plafond' });
  return out;
}

const STAMP = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Douala', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const lastConnection = (iso: string | null): string => (iso ? STAMP.format(new Date(iso)) : 'Jamais');

/** Un identifiant inconnu ou périmé retombe sur le défaut : le premier canal à l'ordinateur, la liste sur mobile (`null`). */
export function resolveSelected(list: Channel[], id: string | null, wide: boolean): Channel | null {
  const hit = id ? list.find((c) => c.id === id) : undefined;
  if (hit) return hit;
  return wide ? (groupChannels(list).flatMap((g) => g.items)[0] ?? null) : null;
}

// ── Nom d'un numéro (miroir du schéma du kit : 1-40 caractères, jamais 7 chiffres de suite) ───────────────────────────────────────
export function nameError(raw: string): string | null {
  const v = raw.trim();
  if (v.length === 0) return 'Nom requis';
  if (v.length > CHANNEL_NAME_MAX) return `${CHANNEL_NAME_MAX} caractères au plus`;
  if (/\d{7}/.test(v.replace(/[\s().+-]/g, ''))) return 'Pas de numéro dans le nom';
  return null;
}

// ── Garde-fous : brouillon, écarts, validation ──────────────────────────────────────────────────────────────────────────────────
export type GuardField = 'daily_new_conversation_cap' | 'hourly_send_cap' | 'daily_send_cap' | 'pause_min_seconds' | 'pause_max_seconds' | 'send_window_end_hour';

const KEYS: (keyof ChannelSettings)[] = ['daily_new_conversation_cap', 'reply_first', 'pause_min_seconds', 'pause_max_seconds', 'hourly_send_cap', 'daily_send_cap', 'warmup_steps', 'send_window_start_hour', 'send_window_end_hour', 'timezone', 'emergency_stop'];
/** Seuls les réglages changés partent (l'engine fusionne puis valide l'ensemble). */
export function diffSettings(base: ChannelSettings, draft: ChannelSettings): Partial<ChannelSettings> {
  const out: Record<string, unknown> = {};
  for (const k of KEYS) if (JSON.stringify(base[k]) !== JSON.stringify(draft[k])) out[k] = draft[k];
  return out as Partial<ChannelSettings>;
}
export const changeCount = (base: ChannelSettings, draft: ChannelSettings): number => Object.keys(diffSettings(base, draft)).length;

const range = (v: number, max: number): string | null => (Number.isInteger(v) && v >= 0 && v <= max ? null : `0 à ${max}`);
export function validateDraft(d: ChannelSettings): Partial<Record<GuardField, string>> {
  const e: Partial<Record<GuardField, string>> = {};
  const set = (k: GuardField, m: string | null): void => { if (m) e[k] = m; };
  set('daily_new_conversation_cap', range(d.daily_new_conversation_cap, SETTINGS_BOUNDS.new_max));
  set('hourly_send_cap', range(d.hourly_send_cap, SETTINGS_BOUNDS.hourly_max));
  set('daily_send_cap', range(d.daily_send_cap, SETTINGS_BOUNDS.daily_max));
  set('pause_min_seconds', range(d.pause_min_seconds, SETTINGS_BOUNDS.pause_max));
  set('pause_max_seconds', range(d.pause_max_seconds, SETTINGS_BOUNDS.pause_max));
  if (!e.pause_min_seconds && !e.pause_max_seconds && d.pause_min_seconds > d.pause_max_seconds) e.pause_min_seconds = 'Min supérieur à max';
  if (d.send_window_start_hour !== null && d.send_window_start_hour === d.send_window_end_hour) e.send_window_end_hour = 'Début égal à la fin';
  return e;
}
export const hasErrors = (d: ChannelSettings): boolean => Object.keys(validateDraft(d)).length > 0;

/** Saisie d'un nombre : vide ou illisible devient NaN (refusé par la validation), jamais un 0 silencieux. */
export const parseCount = (raw: string): number => (/^\d+$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN);

export type StepState = 'done' | 'current' | 'next';
export function warmupRows(steps: number[], dayIndex: number | null): { value: number; state: StepState }[] {
  return steps.map((value, i) => ({ value, state: dayIndex === null ? 'done' : i < dayIndex ? 'done' : i === dayIndex ? 'current' : 'next' }));
}
export const warmupOn = (s: ChannelSettings): boolean => s.warmup_steps.length > 0;
export const toggleWarmup = (s: ChannelSettings): ChannelSettings => ({ ...s, warmup_steps: warmupOn(s) ? [] : [...DEFAULT_WARMUP_STEPS] });
/** Début → fin par défaut 20 h ; « Aucune » d'un côté efface les deux (l'engine exige les deux ou aucun). */
export function withWindow(s: ChannelSettings, side: 'start' | 'end', hour: number | null): ChannelSettings {
  if (hour === null) return { ...s, send_window_start_hour: null, send_window_end_hour: null };
  const other = side === 'start' ? s.send_window_end_hour ?? 20 : s.send_window_start_hour ?? 8;
  return side === 'start' ? { ...s, send_window_start_hour: hour, send_window_end_hour: other } : { ...s, send_window_start_hour: other, send_window_end_hour: hour };
}
export const hourLabel = (h: number): string => `${String(h).padStart(2, '0')}:00`;
export const percent = (n: number, cap: number): number => (cap <= 0 ? 100 : Math.min(100, Math.round((n / cap) * 100)));

export const TIMEZONES: { value: string; label: string }[] = [{ value: 'Africa/Douala', label: 'Douala (UTC+1)' }, { value: 'Europe/Paris', label: 'Paris' }, { value: 'UTC', label: 'UTC' }];
export const timezoneOptions = (current: string): { value: string; label: string }[] => (TIMEZONES.some((t) => t.value === current) ? TIMEZONES : [...TIMEZONES, { value: current, label: current }]);

/** Ton du bouton de confirmation : neutre, avertissement (réversible avec effort), destructif. */
export const CONFIRM_TONE = { disconnect: 'warn', disable: 'neutral', unlink: 'bad', stop: 'bad' } as const;
export type ConfirmTone = 'neutral' | 'warn' | 'bad';
export const actionTone = (a: ChannelAction): ConfirmTone => (a === 'unlink' ? 'bad' : 'neutral');

/** Groupes de l'onglet Garde-fous, dans l'ordre d'affichage. */
export const GUARD_GROUPS = ['Aujourd’hui', 'Envoi', 'Plafonds', 'Montée en charge', 'Horaires', 'Urgence'] as const;
