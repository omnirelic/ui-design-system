import { test } from "vitest";
import assert from "node:assert/strict";
import { DEFAULT_SETTINGS, fakeChannel } from "./fixtures/channels";
import {
  actionsFor, anyCap, GUARD_GROUPS, capsReached, changeCount, diffSettings, extraPills, groupChannels, hasErrors, lastConnection, nameError, parseCount, percent,
  resolveSelected, statePill, timezoneOptions, toggleWarmup, validateDraft, warmupRows, withWindow, type Channel, type SendPolicyView,
} from "../src/web/channels/channels-model";

const ch = (id: string, o: Partial<Channel> = {}): Channel => fakeChannel({ id, name: id, ...o });
const policy = (o: { new_n?: number; new_cap?: number; total?: number; total_cap?: number; hour?: number; hourly?: number; stop?: boolean } = {}): SendPolicyView => ({
  channel_id: 'c', settings: { ...DEFAULT_SETTINGS, hourly_send_cap: o.hourly ?? 30, emergency_stop: o.stop ?? false },
  warmup: { started_at: null, day_index: null, warmup_step: null }, effective: { new_cap: o.new_cap ?? 20, total_cap: o.total_cap ?? 150 },
  today: { day_key: '2026-11-27', new_conversations: o.new_n ?? 0, replies: 0, total: o.total ?? 0, this_hour: o.hour ?? 0 },
});

test('liste groupée par type : WhatsApp et Site toujours, TikTok, SMS et E-mail « À venir » sans ligne, jamais de faux élément', () => {
  const g = groupChannels([ch('a'), ch('s', { kind: 'site' })]);
  assert.deepEqual(g.map((x) => [x.kind, x.soon, x.items.length]), [['whatsapp', false, 1], ['site', false, 1], ['tiktok', true, 0], ['sms', true, 0], ['email', true, 0]]);
  const empty = groupChannels([]);
  assert.equal(empty[0]!.soon, false);
  assert.equal(empty[1]!.soon, false);
  assert.equal(groupChannels([ch('t', { kind: 'tiktok' })]).find((x) => x.kind === 'tiktok')!.soon, false);
});

test('actions selon l\'état : tableau du cahier, le site n\'en a aucune', () => {
  const st = (state: Channel['state']) => actionsFor(ch('a', { state }));
  assert.deepEqual(st('connected'), ['disconnect', 'disable', 'unlink']);
  assert.deepEqual(st('disconnected'), ['reconnect', 'disable', 'unlink']);
  assert.deepEqual(st('pending'), ['showQr', 'unlink']);
  assert.deepEqual(st('disabled'), ['enable', 'unlink']);
  assert.deepEqual(actionsFor(ch('s', { kind: 'site' })), []);
});

test('pastilles : état, puis Arrêté (rouge) et Plafond (ambre) seulement si utiles', () => {
  assert.deepEqual(statePill('connected'), { tone: 'ok', label: 'Connecté' });
  assert.deepEqual(statePill('pending'), { tone: 'warn', label: 'En attente' });
  assert.equal(statePill('disabled').label, 'Désactivé');
  assert.deepEqual(extraPills(undefined), []);
  assert.deepEqual(extraPills(policy()), []);
  assert.deepEqual(extraPills(policy({ stop: true, new_n: 20 })).map((p) => p.label), ['Arrêté', 'Plafond']);
  assert.deepEqual(extraPills(policy({ hour: 30 })).map((p) => p.label), ['Plafond']);
});

test('plafonds atteints : nouvelles, total (plafonds en vigueur, montée en charge comprise), heure', () => {
  assert.deepEqual(capsReached(policy({ new_n: 19, total: 149, hour: 29 })), { new: false, total: false, hour: false });
  assert.deepEqual(capsReached(policy({ new_n: 10, new_cap: 10 })), { new: true, total: false, hour: false });
  assert.deepEqual(capsReached(policy({ total: 40, total_cap: 40 })), { new: false, total: true, hour: false });
  assert.equal(anyCap(capsReached(policy({ hour: 31 }))), true);
  assert.equal(anyCap(capsReached(undefined)), false);
});

test('sélection : identifiant inconnu retombe sur le premier canal à l\'ordinateur, sur la liste (null) au téléphone', () => {
  const list = [ch('s', { kind: 'site' }), ch('w1'), ch('w2')];
  assert.equal(resolveSelected(list, 'w2', true)!.id, 'w2');
  assert.equal(resolveSelected(list, 'zzz', true)!.id, 'w1');
  assert.equal(resolveSelected(list, null, false), null);
  assert.equal(resolveSelected(list, 'zzz', false), null);
  assert.equal(resolveSelected([], null, true), null);
});

test('nom d\'un numéro : requis, 40 caractères, jamais 7 chiffres de suite (miroir du schéma du kit)', () => {
  assert.equal(nameError('Cuisine'), null);
  assert.equal(nameError('   '), 'Nom requis');
  assert.equal(nameError('x'.repeat(41)), '40 caractères au plus');
  assert.equal(nameError('x'.repeat(40)), null);
  assert.equal(nameError('Ligne 690 39 74 89'), 'Pas de numéro dans le nom');
  assert.equal(nameError('+237 690-397-489'), 'Pas de numéro dans le nom');
  assert.equal(nameError('Ligne 123456'), null);
});

test('garde-fous : seuls les réglages changés partent, le nombre de modifications suit', () => {
  const base = { ...DEFAULT_SETTINGS };
  assert.deepEqual(diffSettings(base, base), {});
  const d = { ...base, hourly_send_cap: 40, warmup_steps: [5, 10] };
  assert.deepEqual(diffSettings(base, d), { hourly_send_cap: 40, warmup_steps: [5, 10] });
  assert.equal(changeCount(base, d), 2);
  assert.equal(changeCount(base, { ...base, warmup_steps: [...base.warmup_steps] }), 0);
});

test('bornes = CHECK de W4 : heure 0-1000, jour 0-5000, nouvelles 0-1000, pauses 0-3600 ; Min supérieur à max ; fenêtre', () => {
  const d = DEFAULT_SETTINGS;
  assert.deepEqual(validateDraft(d), {});
  assert.equal(validateDraft({ ...d, hourly_send_cap: 1001 }).hourly_send_cap, '0 à 1000');
  assert.equal(validateDraft({ ...d, hourly_send_cap: 1000 }).hourly_send_cap, undefined);
  assert.equal(validateDraft({ ...d, daily_send_cap: 5001 }).daily_send_cap, '0 à 5000');
  assert.equal(validateDraft({ ...d, daily_new_conversation_cap: 1001 }).daily_new_conversation_cap, '0 à 1000');
  assert.equal(validateDraft({ ...d, pause_max_seconds: 3601 }).pause_max_seconds, '0 à 3600');
  assert.equal(validateDraft({ ...d, daily_send_cap: -1 }).daily_send_cap, '0 à 5000');
  assert.equal(validateDraft({ ...d, daily_send_cap: Number.NaN }).daily_send_cap, '0 à 5000');
  assert.equal(validateDraft({ ...d, pause_min_seconds: 13 }).pause_min_seconds, 'Min supérieur à max');
  assert.equal(validateDraft({ ...d, pause_min_seconds: 12 }).pause_min_seconds, undefined);
  assert.equal(validateDraft({ ...d, send_window_start_hour: 8, send_window_end_hour: 8 }).send_window_end_hour, 'Début égal à la fin');
  assert.equal(hasErrors({ ...d, pause_min_seconds: 99 }), true);
  assert.equal(hasErrors(d), false);
});

test('saisie d\'un nombre : chiffres seulement, le vide n\'est jamais un 0 silencieux', () => {
  assert.equal(parseCount(' 25 '), 25);
  assert.equal(Number.isNaN(parseCount('')), true);
  assert.equal(Number.isNaN(parseCount('2a')), true);
  assert.equal(Number.isNaN(parseCount('-3')), true);
});

test('montée en charge : paliers passés, courant, à venir ; l\'interrupteur rend les paliers du kit ; le palier est en lecture seule', () => {
  assert.deepEqual(warmupRows([10, 20, 40], 1).map((r) => r.state), ['done', 'current', 'next']);
  assert.deepEqual(warmupRows([10, 20], null).map((r) => r.state), ['done', 'done']);
  assert.deepEqual(toggleWarmup({ ...DEFAULT_SETTINGS, warmup_steps: [] }).warmup_steps, [10, 20, 40, 70, 100]);
  assert.deepEqual(toggleWarmup(DEFAULT_SETTINGS).warmup_steps, []);
});

test('fenêtre horaire : les deux ou aucune (l\'engine l\'exige)', () => {
  const none = { ...DEFAULT_SETTINGS, send_window_start_hour: null, send_window_end_hour: null };
  assert.deepEqual([withWindow(none, 'start', 9).send_window_start_hour, withWindow(none, 'start', 9).send_window_end_hour], [9, 20]);
  assert.deepEqual([withWindow(none, 'end', 18).send_window_start_hour, withWindow(none, 'end', 18).send_window_end_hour], [8, 18]);
  const cleared = withWindow(DEFAULT_SETTINGS, 'end', null);
  assert.deepEqual([cleared.send_window_start_hour, cleared.send_window_end_hour], [null, null]);
});

test('compteur : jamais au-delà de 100 %, plafond nul = plein', () => {
  assert.equal(percent(7, 20), 35);
  assert.equal(percent(30, 20), 100);
  assert.equal(percent(0, 0), 100);
});

test('fuseau : la valeur courante inconnue reste choisissable', () => {
  assert.equal(timezoneOptions('Africa/Douala').length, 3);
  assert.equal(timezoneOptions('Asia/Tokyo').at(-1)!.value, 'Asia/Tokyo');
});

test('dernière connexion : jamais si nulle', () => {
  assert.equal(lastConnection(null), 'Jamais');
  assert.match(lastConnection('2026-11-27T08:12:00Z'), /27 nov\.?,? 09:12/);
});

test('garde-fous : six groupes dans l\'ordre de la maquette', () => {
  assert.deepEqual(GUARD_GROUPS, ['Aujourd’hui', 'Envoi', 'Plafonds', 'Montée en charge', 'Horaires', 'Urgence']);
});
