// Panneau client d'un fil : prénom, indice masqué du contact (jamais un numéro en clair), canaux, quelques faits, puis les objets liés (réservations, commandes) avec leur état.
// Générique : l'application dit quoi lier ; un lien cliquable s'ouvre par `onOpenLink`. Sans lien, la section n'apparaît pas.
import type { ReactNode } from "react";
import "./conversations-css";
import { initialsOf, threadName } from "./conversations-model";

export type ClientLink = { id: string; label: string; meta?: string; status?: string; tone?: "done" | "bad" | "open" };
export type ClientPanelProps = {
  name: string | null;
  /** Indice masqué du contact : l'application ne passe jamais un numéro complet. */
  hint?: string | null;
  channels?: readonly string[];
  facts?: readonly { label: string; value: string }[];
  linksTitle?: string;
  links?: readonly ClientLink[];
  onOpenLink?: (id: string) => void;
  children?: ReactNode;
};

export function ClientPanel({ name, hint, channels, facts, linksTitle = "Réservations", links, onOpenLink, children }: ClientPanelProps) {
  const rows = [...(hint ? [{ label: "Contact", value: hint }] : []), ...(channels && channels.length > 0 ? [{ label: "Canaux", value: channels.join(", ") }] : []), ...(facts ?? [])];
  return (
    <>
      <div className="omni-cv-who"><span className="omni-cv-av" aria-hidden="true">{initialsOf(name)}</span><b>{threadName(name)}</b></div>
      {rows.length > 0 ? <dl className="omni-cv-facts">{rows.map((r) => <div key={r.label} style={{ display: "contents" }}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl> : null}
      {links && links.length > 0 ? (
        <section aria-label={linksTitle}>
          <h3>{linksTitle}</h3>
          <ul className="omni-cv-links">
            {links.map((l) => {
              const inner = <><span className="omni-cv-grow"><span>{l.label}</span>{l.meta ? <small>{l.meta}</small> : null}</span>{l.status ? <span className="omni-cv-state" data-tone={l.tone}>{l.status}</span> : null}</>;
              return <li key={l.id}>{onOpenLink ? <button type="button" className="omni-cv-link" onClick={() => onOpenLink(l.id)}>{inner}</button> : <div className="omni-cv-link">{inner}</div>}</li>;
            })}
          </ul>
        </section>
      ) : null}
      {children}
    </>
  );
}
