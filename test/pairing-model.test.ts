import { test } from 'vitest';
import assert from 'node:assert/strict';
import { countdown, initialPairing, PHASE_LABEL, QR_TTL_MS, reducePairing, type PairingEvent, type PairingState } from '../src/web/channels/pairing-model';

const run = (events: PairingEvent[], from: PairingState = initialPairing()): PairingState => events.reduce(reducePairing, from);
const T0 = 1_000_000;

test('attente : le code arrive, le compte à rebours part de sa réception', () => {
  const s = run([{ type: 'ready', state: 'pending' }, { type: 'code', code: 'QR1', now: T0 }]);
  assert.deepEqual(s, { phase: 'waiting', code: 'QR1', expiresAt: T0 + QR_TTL_MS, error: null });
  assert.equal(countdown(s.expiresAt, T0 + 12_000), '0:48');
  assert.equal(countdown(s.expiresAt, T0 + QR_TTL_MS + 5), '0:00');
  assert.equal(countdown(null, T0), '0:00');
});

test('un nouveau code du flux remet le compte à rebours à zéro', () => {
  const s = run([{ type: 'code', code: 'A', now: T0 }, { type: 'code', code: 'B', now: T0 + 20_000 }]);
  assert.deepEqual([s.code, s.expiresAt], ['B', T0 + 20_000 + QR_TTL_MS]);
});

test('le code est effacé dès qu\'il sert plus : scanné, connecté, expiré, échec', () => {
  const waiting = run([{ type: 'code', code: 'SECRET', now: T0 }]);
  for (const e of [{ type: 'scanned' }, { type: 'state', state: 'connected' }, { type: 'timeout' }, { type: 'error', message: 'x' }, { type: 'end' }, { type: 'tick', now: T0 + QR_TTL_MS }] as PairingEvent[]) {
    assert.equal(reducePairing(waiting, e).code, null, e.type);
  }
  assert.equal(JSON.stringify(reducePairing(waiting, { type: 'scanned' })).includes('SECRET'), false);
});

test('scanné puis connecté ; la connexion ne revient jamais en arrière', () => {
  const s = run([{ type: 'code', code: 'A', now: T0 }, { type: 'scanned' }]);
  assert.equal(s.phase, 'scanned');
  const c = reducePairing(s, { type: 'state', state: 'connected' });
  assert.equal(c.phase, 'connected');
  for (const e of [{ type: 'timeout' }, { type: 'error', message: 'x' }, { type: 'end' }, { type: 'code', code: 'Z', now: T0 }, { type: 'state', state: 'disconnected' }] as PairingEvent[]) assert.equal(reducePairing(c, e).phase, 'connected', e.type);
});

test('déjà connecté à l\'ouverture du flux : connecté sans QR', () => {
  assert.equal(run([{ type: 'ready', state: 'connected' }]).phase, 'connected');
  assert.equal(run([{ type: 'ready', state: 'pending' }]).phase, 'starting');
});

test('expiration : par le minuteur d\'affichage (une seule fois au bout) ou par l\'événement du serveur ; un nouveau code relance', () => {
  const w = run([{ type: 'code', code: 'A', now: T0 }]);
  assert.equal(reducePairing(w, { type: 'tick', now: T0 + QR_TTL_MS - 1 }).phase, 'waiting');
  const e = reducePairing(w, { type: 'tick', now: T0 + QR_TTL_MS });
  assert.equal(e.phase, 'expired');
  assert.equal(reducePairing(w, { type: 'timeout' }).phase, 'expired');
  assert.equal(reducePairing(e, { type: 'tick', now: T0 + QR_TTL_MS * 3 }).phase, 'expired');
  assert.equal(reducePairing(e, { type: 'code', code: 'B', now: T0 + 90_000 }).phase, 'waiting');
});

test('échec : erreur du flux, déconnexion ou désactivation pendant l\'attente, fin du flux sans événement terminal', () => {
  const w = run([{ type: 'code', code: 'A', now: T0 }]);
  assert.deepEqual([reducePairing(w, { type: 'error', message: 'Trop de flux ouverts pour ce canal.' }).phase, reducePairing(w, { type: 'error', message: 'Trop de flux ouverts pour ce canal.' }).error], ['failed', 'Trop de flux ouverts pour ce canal.']);
  assert.equal(reducePairing(w, { type: 'state', state: 'disconnected' }).error, 'Connexion impossible');
  assert.equal(reducePairing(w, { type: 'state', state: 'disabled' }).phase, 'failed');
  assert.equal(reducePairing(w, { type: 'end' }).phase, 'failed');
  assert.equal(reducePairing(initialPairing(), { type: 'end' }).phase, 'failed');
  assert.equal(reducePairing(w, { type: 'state', state: 'pending' }), w);
  const expired = reducePairing(w, { type: 'timeout' });
  assert.equal(reducePairing(expired, { type: 'end' }).phase, 'expired');
});

test('libellés de statut du cahier', () => {
  assert.equal(PHASE_LABEL.waiting, 'En attente du scan');
  assert.equal(PHASE_LABEL.scanned, 'Scanné');
  assert.equal(PHASE_LABEL.connected, 'Connecté');
  assert.equal(PHASE_LABEL.expired, 'QR expiré');
  assert.equal(PHASE_LABEL.failed, 'Connexion impossible');
});

test('connexion annoncée à l\'ouverture du flux : même un code encore présent est effacé ; le compte à rebours arrondit au-dessus', () => {
  const w = run([{ type: 'code', code: 'RESTE', now: T0 }]);
  assert.equal(reducePairing(w, { type: 'ready', state: 'connected' }).code, null);
  assert.equal(countdown(T0 + 47_500, T0), '0:48');
  assert.equal(countdown(T0 + 1, T0), '0:01');
});
