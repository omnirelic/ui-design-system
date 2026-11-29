// Cycle d'appariement d'un numéro (flux SSE de la ligne : ready, pairing, state, timeout). Le code (QR) n'existe que dans cet état React : jamais stocké, jamais journalisé,
// effacé dès qu'il est périmé, scanné, connecté ou en échec, et au démontage du dialogue. Réducteur pur, testé sans réseau ni minuteur.

export type PairingPhase = 'starting' | 'waiting' | 'scanned' | 'connected' | 'expired' | 'failed';
export interface PairingState { phase: PairingPhase; code: string | null; expiresAt: number | null; error: string | null }
export type PairingEvent =
  | { type: 'ready'; state: string }
  | { type: 'code'; code: string; now: number }
  | { type: 'scanned' }
  | { type: 'state'; state: string }
  | { type: 'timeout' }
  | { type: 'error'; message: string }
  | { type: 'end' }
  | { type: 'tick'; now: number };

/** Validité affichée d'un code (compte à rebours). Un nouveau code du flux la remet à zéro ; l'engine garde la main (événement `timeout`). */
export const QR_TTL_MS = 60_000;
export const PAIRING_FAILED_TEXT = 'Connexion impossible';
export const initialPairing = (): PairingState => ({ phase: 'starting', code: null, expiresAt: null, error: null });

const settled = (s: PairingState): boolean => s.phase === 'connected' || s.phase === 'failed' || s.phase === 'expired';

export function reducePairing(s: PairingState, e: PairingEvent): PairingState {
  switch (e.type) {
    case 'ready':
      return e.state === 'connected' ? { phase: 'connected', code: null, expiresAt: null, error: null } : s;
    case 'code':
      return settled(s) && s.phase !== 'expired' ? s : { phase: 'waiting', code: e.code, expiresAt: e.now + QR_TTL_MS, error: null };
    case 'scanned':
      return s.phase === 'waiting' ? { phase: 'scanned', code: null, expiresAt: null, error: null } : s;
    case 'state':
      if (e.state === 'connected') return { phase: 'connected', code: null, expiresAt: null, error: null };
      if ((e.state === 'disconnected' || e.state === 'disabled') && !settled(s)) return { phase: 'failed', code: null, expiresAt: null, error: PAIRING_FAILED_TEXT };
      return s;
    case 'timeout':
      return s.phase === 'connected' ? s : { phase: 'expired', code: null, expiresAt: null, error: null };
    case 'error':
      return s.phase === 'connected' ? s : { phase: 'failed', code: null, expiresAt: null, error: e.message };
    case 'end':
      return s.phase === 'starting' || s.phase === 'waiting' ? { phase: 'failed', code: null, expiresAt: null, error: PAIRING_FAILED_TEXT } : s;
    case 'tick':
      return s.phase === 'waiting' && s.expiresAt !== null && e.now >= s.expiresAt ? { phase: 'expired', code: null, expiresAt: null, error: null } : s;
  }
}

/** « 0:48 » : minutes et secondes restantes, jamais négatif. */
export function countdown(expiresAt: number | null, now: number): string {
  const left = expiresAt === null ? 0 : Math.max(0, Math.ceil((expiresAt - now) / 1000));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

/** Libellé de la pastille de statut du dialogue. */
export const PHASE_LABEL: Record<PairingPhase, string> = { starting: 'Préparation', waiting: 'En attente du scan', scanned: 'Scanné', connected: 'Connecté', expired: 'QR expiré', failed: PAIRING_FAILED_TEXT };
