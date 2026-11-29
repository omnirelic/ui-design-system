// Carte d'un canal de messagerie (numéro WhatsApp, site…) : icône, nom, indice masqué du numéro, dernière connexion, état et pastilles de garde-fou.
// Sans `onSelect`, c'est un bloc de lecture ; avec, un bouton (aria-current sur la ligne choisie). L'icône est fournie par l'application.
import type { ReactNode } from "react";
import "./channels-css";
import { extraPills, lastConnection, statePill, ACTION_LABEL, actionsFor, type Channel, type ChannelAction, type Pill, type SendPolicyView } from "./channels-model";

export function ChannelPill({ pill, live = false, children }: { pill: Pill; live?: boolean; children?: ReactNode }) {
  return <span className="omni-ch-pill" data-tone={pill.tone} data-live={live ? "true" : undefined}>{live ? <i className="omni-ch-dot" aria-hidden="true" /> : null}{pill.label}{children}</span>;
}

export type ChannelCardProps = { channel: Channel; policy?: SendPolicyView; icon?: ReactNode; selected?: boolean; onSelect?: (id: string) => void };

export function ChannelCard({ channel: c, policy, icon, selected, onSelect }: ChannelCardProps) {
  const state = statePill(c.state);
  const body = (
    <>
      {icon ? <span className="omni-ch-ico" aria-hidden="true">{icon}</span> : null}
      <span className="omni-ch-main">
        <span className="omni-ch-name">{c.name}</span>
        <span className="omni-ch-sub">{c.address_hint ?? (c.kind === "site" ? "Site" : "Numéro à lier")}{c.kind !== "site" ? ` · ${lastConnection(c.last_connected_at)}` : ""}</span>
      </span>
      <span className="omni-ch-pills">
        <ChannelPill pill={state} live={c.state === "connected"} />
        {extraPills(policy).map((p) => <ChannelPill key={p.label} pill={p} />)}
      </span>
    </>
  );
  return onSelect
    ? <button type="button" className="omni-ch-card" aria-current={selected ? "true" : undefined} onClick={() => onSelect(c.id)}>{body}</button>
    : <section className="omni-ch-card" aria-label={c.name}>{body}</section>;
}

export type ChannelActionsProps = {
  channel: Channel;
  busy?: boolean;
  /** Actions permises à l'utilisateur : toutes par défaut ; un rôle de lecture n'en reçoit aucune. */
  allowed?: readonly ChannelAction[];
  onAction: (a: ChannelAction) => void;
};

/** Boutons d'un canal selon son état (le site n'en a aucun). La première action est la principale ; « Délier » est destructive. */
export function ChannelActions({ channel, busy, allowed, onAction }: ChannelActionsProps) {
  const list = actionsFor(channel).filter((a) => !allowed || allowed.includes(a));
  if (list.length === 0) return null;
  return (
    <div className="omni-ch-actions" role="group" aria-label="Actions du canal">
      {list.map((a, i) => (
        <button key={a} type="button" className="omni-ch-btn" data-tone={a === "unlink" ? "danger" : i === 0 && (a === "showQr" || a === "reconnect") ? "primary" : undefined} disabled={busy} onClick={() => onAction(a)}>{ACTION_LABEL[a]}</button>
      ))}
    </div>
  );
}
