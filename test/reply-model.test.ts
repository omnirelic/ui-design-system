import { test } from 'vitest';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from './fixtures/channels';
import type { SendPolicyView } from '../src/web/channels/channels-model';
import { channelKinds, effectiveOption, isOverride, lockText, messageBadge, optionKey, optionLabel, sendLock, viaLabel, viaPayload, type ReplyChannelsView, type ReplyOption } from '../src/web/conversations/reply-model';

const opt = (o: Partial<ReplyOption> & { channel: string }): ReplyOption => ({ channel_ref: `ref-${o.channel}-${o.channel_id ?? 'k'}`, channel_id: null, line_name: null, verified: true, ...o });
const cuisine = opt({ channel: 'whatsapp', channel_id: 'l1', line_name: 'Cuisine' });
const livraison = opt({ channel: 'whatsapp', channel_id: 'l2', line_name: 'Livraison' });
const site = opt({ channel: 'site' });
const view = (def: ReplyOption | null = cuisine, extra: ReplyOption[] = [livraison, site]): ReplyChannelsView => ({ reply_channels: [cuisine, ...extra].map((o) => ({ ...o, is_default: def !== null && o === def })), default: def });

test('libellés : « WhatsApp · Cuisine », le site n\'a que son genre, le bouton dit « Via » la ligne', () => {
  assert.equal(optionLabel(cuisine), 'WhatsApp · Cuisine');
  assert.equal(optionLabel(site), 'Site');
  assert.equal(viaLabel(cuisine), 'Cuisine');
  assert.equal(viaLabel(site), 'Site');
});

test('par défaut : le canal du dernier message reçu ; le choix de l\'équipe prime tant qu\'il existe encore', () => {
  const v = view();
  assert.equal(effectiveOption(v, null), v.default);
  assert.equal(effectiveOption(v, optionKey(livraison))!.line_name, 'Livraison');
  assert.equal(effectiveOption(v, 'zzz'), v.default);
  assert.equal(effectiveOption(null, null), null);
  const noDefault = view(null);
  assert.equal(effectiveOption(noDefault, null)!.line_name, 'Cuisine');
  const unverified = { reply_channels: [{ ...cuisine, verified: false }], default: null };
  assert.equal(effectiveOption(unverified, null), null);
});

test('choix explicite : seul un écart au défaut part avec le message (via + ligne), sinon le serveur applique son défaut', () => {
  const v = view();
  assert.equal(isOverride(v, null), false);
  assert.equal(isOverride(v, optionKey(cuisine)), false);
  assert.equal(isOverride(v, optionKey(livraison)), true);
  assert.deepEqual(viaPayload(v, null), {});
  assert.deepEqual(viaPayload(v, optionKey(livraison)), { via: 'whatsapp', viaChannelId: 'l2' });
  assert.deepEqual(viaPayload(v, optionKey(site)), { via: 'site' });
  assert.equal(isOverride(null, 'x'), false);
});

test('genres de canaux de la personne, sans doublon : « WhatsApp, Site »', () => {
  assert.deepEqual(channelKinds(view()), ['WhatsApp', 'Site']);
  assert.deepEqual(channelKinds(null), []);
});

const policy = (o: { stop?: boolean; hour?: number; total?: number; start?: number | null; end?: number | null; tz?: string } = {}): SendPolicyView => ({
  channel_id: 'l1',
  settings: { ...DEFAULT_SETTINGS, emergency_stop: o.stop ?? false, send_window_start_hour: o.start === undefined ? 8 : o.start, send_window_end_hour: o.end === undefined ? 20 : o.end, timezone: o.tz ?? 'Africa/Douala' },
  warmup: { started_at: null, day_index: null, warmup_step: null }, effective: { new_cap: 20, total_cap: 150 },
  today: { day_key: '2026-11-27', new_conversations: 0, replies: 0, total: o.total ?? 0, this_hour: o.hour ?? 0 },
});
const NOON = new Date('2026-11-27T11:00:00Z'); // 12 h à Douala (UTC+1)

test('verrous du composeur : arrêt, hors horaire, plafond de l\'heure puis du jour ; jamais le plafond de nouvelles conversations', () => {
  assert.equal(sendLock(undefined, NOON), null);
  assert.equal(sendLock(policy(), NOON), null);
  assert.deepEqual(sendLock(policy({ stop: true, hour: 99 }), NOON), { kind: 'stopped' });
  assert.deepEqual(sendLock(policy({ hour: 30 }), NOON), { kind: 'cap', resume: '13:00' });
  assert.deepEqual(sendLock(policy({ total: 150 }), NOON), { kind: 'cap', resume: 'demain' });
  assert.deepEqual(sendLock(policy({ start: 13, end: 20 }), NOON), { kind: 'window', resume: '13:00' });
  assert.equal(sendLock(policy({ start: null, end: null, tz: 'UTC' }), new Date('2026-11-27T03:00:00Z')), null);
  const full = policy(); full.today.new_conversations = 20;
  assert.equal(sendLock(full, NOON), null);
});

test('fenêtre qui passe minuit et fuseau de la ligne (pas celui du navigateur)', () => {
  const night = policy({ start: 20, end: 6, tz: 'UTC' });
  assert.equal(sendLock(night, new Date('2026-11-27T22:00:00Z')), null);
  assert.equal(sendLock(night, new Date('2026-11-27T12:00:00Z'))!.kind, 'window');
  assert.equal(sendLock(policy({ start: 8, end: 20, tz: 'Africa/Douala' }), new Date('2026-11-27T19:30:00Z'))!.kind, 'window'); // 20 h 30 à Douala
});

test('textes des verrous du cahier', () => {
  assert.equal(lockText(null), null);
  assert.equal(lockText({ kind: 'stopped' }), 'Envois arrêtés');
  assert.equal(lockText({ kind: 'cap', resume: '15:00' }), 'Plafond atteint · reprise à 15:00');
  assert.equal(lockText({ kind: 'cap', resume: 'demain' }), 'Plafond atteint · reprise demain');
  assert.equal(lockText({ kind: 'window', resume: '08:00' }), 'Hors horaire · reprise à 08:00');
});

test('badge de canal d\'un message : icône du canal, nom du numéro seulement si le serveur le donne', () => {
  assert.deepEqual(messageBadge({ origin_channel: 'whatsapp', channel_name: ' Cuisine ' }), { channel: 'whatsapp', name: 'Cuisine' });
  assert.deepEqual(messageBadge({ origin_channel: 'site' }), { channel: 'site', name: null });
  assert.deepEqual(messageBadge({ origin_channel: 'whatsapp', channel_name: '  ' }), { channel: 'whatsapp', name: null });
});
