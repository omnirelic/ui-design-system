// Sélecteur du canal de réponse : « Via Cuisine » (nom de la ligne, sinon le genre). Le défaut est le canal du dernier message reçu ; un autre choix passe en accent.
// Menu au clavier : flèches, Entrée, Échap (focus rendu au bouton), clic extérieur ferme. L'icône d'un canal est fournie par l'application (`renderIcon`).
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./conversations-css";
import { optionKey, optionLabel, viaLabel, type ReplyChannelsView, type ReplyOption } from "./reply-model";

export type ReplyViaSelectProps = {
  view: ReplyChannelsView;
  current: ReplyOption;
  override: boolean;
  onPick: (key: string) => void;
  renderIcon?: (channel: string) => ReactNode;
};

export function ReplyViaSelect({ view, current, override, onPick, renderIcon }: ReplyViaSelectProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const usable = view.reply_channels.filter((o) => o.verified);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); setOpen(false); button.current?.focus(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <span className="omni-cv-via" ref={root} onKeyDown={key}>
      <button ref={button} type="button" className="omni-cv-viabtn" data-override={override ? "true" : undefined} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {renderIcon?.(current.channel)}Via {viaLabel(current)}
      </button>
      {open ? (
        <div className="omni-cv-viapop" role="menu" aria-label="Canal de réponse">
          {usable.map((o) => (
            <button key={optionKey(o)} type="button" role="menuitemradio" aria-checked={optionKey(o) === optionKey(current)} onClick={() => { setOpen(false); onPick(optionKey(o)); button.current?.focus(); }}>
              {renderIcon?.(o.channel)}
              <span className="omni-cv-grow">{optionLabel(o)}</span>
              {view.default && optionKey(o) === optionKey(view.default) ? <span className="omni-cv-tag">Dernier message</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}
