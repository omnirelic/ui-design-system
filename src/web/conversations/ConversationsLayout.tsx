// Cadre des conversations : liste à gauche, fil à droite, panneau client en troisième colonne dès 1100 px, repliable en dessous. Sous 900 px un seul volet à la fois (`open`),
// avec « Conversations » pour revenir. Le contenu du fil (flux, composeur) arrive en enfants ; le cadre ne connaît ni réseau ni routeur.
import { useState, type ReactNode } from "react";
import "./conversations-css";

export type ConversationsLayoutProps = {
  open: "list" | "thread";
  list: ReactNode;
  /** Titre du fil ouvert ; sans fil ouvert, `placeholder` occupe le volet. */
  title?: string | null;
  placeholder?: ReactNode;
  onBack: () => void;
  panel?: ReactNode;
  panelLabel?: string;
  children?: ReactNode;
};

export function ConversationsLayout({ open, list, title, placeholder = "Choisir une conversation", onBack, panel, panelLabel = "Client", children }: ConversationsLayoutProps) {
  const [side, setSide] = useState(false);
  return (
    <div className="omni-cv" data-open={open}>
      {list}
      <section className="omni-cv-thread" aria-label="Conversation" data-panel={panel && title ? (side ? "open" : "closed") : undefined}>
        {title ? (
          <>
            <header className="omni-cv-head">
              <button type="button" className="omni-cv-btn omni-cv-back" onClick={onBack}>Conversations</button>
              <h2 className="omni-cv-title">{title}</h2>
              {panel ? <button type="button" className="omni-cv-btn omni-cv-sidebtn" aria-expanded={side} onClick={() => setSide((v) => !v)}>{panelLabel}</button> : null}
            </header>
            <div className="omni-cv-body">{children}</div>
            {panel ? <aside className="omni-cv-side" aria-label={panelLabel}>{panel}</aside> : null}
          </>
        ) : <div className="omni-cv-placeholder" style={{ gridArea: "body" }}>{placeholder}</div>}
      </section>
    </div>
  );
}
