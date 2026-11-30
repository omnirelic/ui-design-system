// Liste de fils : onglets Tout / Non lus, recherche, lignes (avatar, nom, heure, aperçu, non lus, masqués), « Plus », squelette et états vides.
// Contrôlée : l'application garde l'onglet et la recherche (dans l'URL), la liste affichée en est déduite ici. Aucun réseau.
import type { ReactNode } from "react";
import "./conversations-css";
import { filterThreads, hiddenLabel, initialsOf, TABS, threadName, timeLabel, type MessagesTab, type ThreadListItemInterface } from "./conversations-model";

export type ThreadListProps = {
  /** `null` : chargement. */
  items: readonly ThreadListItemInterface[] | null;
  selectedId: string | null;
  tab: MessagesTab;
  query: string;
  onTab: (t: MessagesTab) => void;
  onQuery: (q: string) => void;
  onSelect: (id: string) => void;
  /** Survol ou focus d'une ligne : l'application peut précharger le fil. */
  onPrefetch?: (id: string) => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onMore?: () => void;
  /** Texte d'un échec de lecture ; avec `onRetry`, un bouton Réessayer. */
  error?: string | null;
  onRetry?: () => void;
  now?: Date;
  /** Contenu de l'état vide (aucune conversation du tout). */
  empty?: ReactNode;
};

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="omni-cv-row" aria-hidden="true" style={{ cursor: "default" }}>
          <span className="omni-cv-av omni-cv-sk" />
          <span className="omni-cv-main"><span className="omni-cv-sk" style={{ height: 14, width: `${45 + i * 8}%` }} /><span className="omni-cv-sk" style={{ height: 12, width: "80%" }} /></span>
        </div>
      ))}
    </div>
  );
}

export function ThreadList({ items, selectedId, tab, query, onTab, onQuery, onSelect, onPrefetch, hasMore, loadingMore, onMore, error, onRetry, now, empty }: ThreadListProps) {
  const shown = items ? filterThreads(items, tab, query) : [];
  return (
    <nav className="omni-cv-list" aria-label="Conversations">
      <div className="omni-cv-tools">
        <div className="omni-cv-tabs" role="tablist" aria-label="Filtre">
          {TABS.map((t) => <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => onTab(t.id)}>{t.label}</button>)}
        </div>
        <input className="omni-cv-search" type="search" aria-label="Rechercher" placeholder="Rechercher" value={query} onChange={(e) => onQuery(e.target.value)} />
      </div>
      <div className="omni-cv-rows">
        {error ? (
          <div className="omni-cv-none" role="alert">{error}{onRetry ? <div style={{ marginTop: 12 }}><button type="button" className="omni-cv-btn" onClick={onRetry}>Réessayer</button></div> : null}</div>
        ) : items === null ? <ListSkeleton /> : items.length === 0 ? <div className="omni-cv-none">{empty ?? "Aucune conversation"}</div> : shown.length === 0 ? <div className="omni-cv-none">Aucun résultat</div> : shown.map((i) => {
          const hidden = hiddenLabel(i.hidden);
          return (
            <button key={i.thread_id} type="button" className="omni-cv-row" aria-current={i.thread_id === selectedId ? "true" : undefined} data-unread={i.unread_count > 0 ? "" : undefined}
              onPointerEnter={() => onPrefetch?.(i.thread_id)} onFocus={() => onPrefetch?.(i.thread_id)} onClick={() => onSelect(i.thread_id)}>
              <span className="omni-cv-av" aria-hidden="true">{initialsOf(i.display_name)}</span>
              <span className="omni-cv-main">
                <span className="omni-cv-line"><span className="omni-cv-name">{threadName(i.display_name)}</span><time className="omni-cv-time" dateTime={i.last_message_at ?? undefined}>{timeLabel(i.last_message_at, now)}</time></span>
                <span className="omni-cv-line">
                  <span className="omni-cv-preview">{i.last_direction === "out" ? "Vous : " : ""}{i.preview ?? ""}</span>
                  {i.unread_count > 0 ? <span className="omni-cv-badge" aria-label={`${i.unread_count} non lus`}>{i.unread_count}</span> : hidden ? <span className="omni-cv-hidden">{hidden}</span> : null}
                </span>
              </span>
            </button>
          );
        })}
        {hasMore && !error ? <div className="omni-cv-more"><button type="button" className="omni-cv-btn" disabled={loadingMore} onClick={onMore}>Plus</button></div> : null}
      </div>
    </nav>
  );
}
