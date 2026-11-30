// Composeur de réponse : zone de texte, Envoyer, Ctrl/Cmd + Entrée, plafond de 4000 caractères, verrou d'envoi (arrêt, horaire, plafond) dit en une ligne.
// `onSend` rend le message d'erreur du serveur ou nul : le texte n'est vidé qu'après un envoi réussi, jamais perdu sur un échec. Le sélecteur de canal arrive en `via`.
import { useRef, useState, type ReactNode } from "react";
import "./conversations-css";

export const COMPOSER_MAX = 4000;

export type ComposerProps = {
  onSend: (text: string) => Promise<string | null>;
  /** Phrase du verrou (voir `lockText`) : le composeur reste lisible mais n'envoie plus. */
  lock?: string | null;
  disabled?: boolean;
  via?: ReactNode;
  placeholder?: string;
};

export function Composer({ onSend, lock, disabled, via, placeholder = "Écrire un message" }: ComposerProps) {
  const [text, setText] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const blocked = Boolean(lock) || Boolean(disabled);
  const body = text.trim();
  const can = !blocked && !busy && body.length > 0 && text.length <= COMPOSER_MAX;

  async function send() {
    if (!can) return;
    setBusy(true);
    setError(null);
    const failure = await onSend(body);
    setBusy(false);
    if (failure) setError(failure); else setText("");
    area.current?.focus({ preventScroll: true }); // le bouton s'est désactivé pendant l'envoi : le focus revient à la zone de texte, jamais perdu
  }
  return (
    <form className="omni-cv-composer" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <textarea ref={area} aria-label="Message" rows={2} placeholder={placeholder} value={text} disabled={blocked} maxLength={COMPOSER_MAX + 200}
        onChange={(e) => { setText(e.target.value); setError(null); }}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send(); } }} />
      <div className="omni-cv-crow">
        {via}
        {lock ? <span className="omni-cv-lock" role="status">{lock}</span> : null}
        {error ? <span className="omni-cv-err" role="alert">{error}</span> : null}
        {text.length > COMPOSER_MAX - 200 ? <span className="omni-cv-count">{text.length} / {COMPOSER_MAX}</span> : null}
        <span className="omni-cv-grow" />
        <button type="submit" className="omni-cv-btn" data-tone="primary" disabled={!can}>{busy ? "Envoi…" : "Envoyer"}</button>
      </div>
    </form>
  );
}
