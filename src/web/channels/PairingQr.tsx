// QR à scanner pour lier un numéro (flux d'appariement du serveur). Le code ne vit que dans l'état du hook : démonté, périmé, scanné, connecté ou en échec, il est effacé.
// `usePairing` pilote le réducteur (`pairing-model`) depuis une fonction `start` fournie par l'application ; le minuteur n'existe que pendant l'attente d'un scan.
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import "./channels-css";
import { countdown, initialPairing, PHASE_LABEL, reducePairing, type PairingEvent, type PairingPhase, type PairingState } from "./pairing-model";
import { ChannelPill } from "./ChannelCard";

export interface PairingHandlers {
  onReady: (state: string) => void;
  onCode: (code: string) => void;
  onScanned: () => void;
  onState: (state: string) => void;
  onTimeout: () => void;
  onError: (message: string) => void;
  /** Fin du flux sans événement terminal (coupure, serveur). */
  onEnd: () => void;
}
export interface PairingHandle { close: () => void }
/** Ouvre la connexion puis le flux ; rend sa poignée, ou un message d'échec. */
export type PairingStart = (h: PairingHandlers) => Promise<PairingHandle | { error: string }>;

export function usePairing(start: PairingStart | null): { state: PairingState; now: number; retry: () => void } {
  const [state, setState] = useState<PairingState>(initialPairing);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const feed = useCallback((e: PairingEvent) => setState((s) => reducePairing(s, e)), []);
  const startRef = useRef(start);
  startRef.current = start;
  const on = start !== null;

  useEffect(() => {
    if (!on) return;
    let cancelled = false;
    let handle: PairingHandle | null = null;
    setState(initialPairing());
    void (async () => {
      const r = await startRef.current!({
        onReady: (s) => feed({ type: "ready", state: s }),
        onCode: (code) => { const t = Date.now(); setNow(t); feed({ type: "code", code, now: t }); },
        onScanned: () => feed({ type: "scanned" }),
        onState: (s) => feed({ type: "state", state: s }),
        onTimeout: () => feed({ type: "timeout" }),
        onError: (message) => feed({ type: "error", message }),
        onEnd: () => feed({ type: "end" }),
      });
      if ("error" in r) { if (!cancelled) feed({ type: "error", message: r.error }); return; }
      if (cancelled) r.close(); else handle = r;
    })();
    return () => { cancelled = true; handle?.close(); setState(initialPairing()); };
  }, [on, attempt, feed]);

  useEffect(() => {
    if (state.phase !== "waiting") return;
    const id = setInterval(() => { const t = Date.now(); setNow(t); feed({ type: "tick", now: t }); }, 1000);
    return () => clearInterval(id);
  }, [state.phase, feed]);

  return { state, now, retry: () => setAttempt((n) => n + 1) };
}

const TONE: Record<PairingPhase, "ok" | "warn" | "bad" | "dim" | "acc"> = { starting: "dim", waiting: "warn", scanned: "acc", connected: "ok", expired: "dim", failed: "bad" };
const STEPS = ["Ouvrir WhatsApp sur le téléphone", "Appareils connectés, puis Connecter un appareil", "Scanner ce code"];

export type PairingQrProps = { state: PairingState; now: number; address?: string | null; onRetry: () => void; onDone?: () => void };

/** Ce que le lecteur d'écran entend : un message par ÉVÉNEMENT (nouveau code, scanné, connecté, expiré), jamais le décompte qui change chaque seconde. */
function announcement(phase: PairingPhase): string | null {
  return phase === "waiting" ? "Nouveau QR à scanner" : phase === "starting" || phase === "failed" ? null : PHASE_LABEL[phase];
}

export function PairingQr({ state, now, address, onRetry, onDone }: PairingQrProps) {
  const retry = state.phase === "expired" || state.phase === "failed";
  const boxRef = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  // Un nouveau code (WhatsApp en renouvelle un toutes les ~20 s) re-crée le nœud annoncé : la même phrase est relue.
  const [renewals, setRenewals] = useState(0);
  const lastCode = useRef<string | null>(null);
  useEffect(() => { if (state.code && state.code !== lastCode.current) setRenewals((n) => n + 1); lastCode.current = state.code; }, [state.code]);
  // « Nouveau QR » / « Réessayer » disparaissent au clic : sans cela le focus tombe sur <body>.
  useEffect(() => { if (refocus.current) { refocus.current = false; boxRef.current?.focus({ preventScroll: true }); } }, [state.phase]);
  const heard = announcement(state.phase);
  const onRetryClick = () => { refocus.current = true; onRetry(); };
  return (
    <div className="omni-ch-qrbox" ref={boxRef} tabIndex={-1}>
      <span className="omni-ch-sr" role="status" aria-live="polite">{heard ? <span key={`${state.phase}-${renewals}`}>{heard}</span> : null}</span>
      <ChannelPill pill={{ tone: TONE[state.phase], label: PHASE_LABEL[state.phase] }}>{state.phase === "waiting" ? <span role="timer" aria-live="off" aria-label="Temps restant"> · {countdown(state.expiresAt, now)}</span> : null}</ChannelPill>
      {state.phase === "connected" ? (
        <div className="omni-ch-done"><span className="omni-ch-tick" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>{address ? <span>{address}</span> : null}</div>
      ) : state.phase === "failed" ? (
        <div className="omni-ch-done" role="alert"><span className="omni-ch-tick" data-tone="bad" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 6v8M12 18v.5" /></svg></span><span>{state.error ?? PHASE_LABEL.failed}</span></div>
      ) : state.code ? (
        <div className="omni-ch-qr" role="img" aria-label="QR à scanner avec WhatsApp"><QRCode value={state.code} size={208} level="L" bgColor="white" fgColor="black" /></div>
      ) : (
        <div className="omni-ch-qr" data-ghost="true" data-old={state.phase === "expired" ? "true" : undefined} aria-busy={state.phase === "starting"}><span /></div>
      )}
      {state.phase === "waiting" ? <ol className="omni-ch-steps">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol> : null}
      {retry ? <button type="button" className="omni-ch-btn" data-tone="primary" onClick={onRetryClick}>{state.phase === "expired" ? "Nouveau QR" : "Réessayer"}</button> : null}
      {state.phase === "connected" && onDone ? <button type="button" className="omni-ch-btn" data-tone="primary" onClick={onDone}>Terminer</button> : null}
    </div>
  );
}
