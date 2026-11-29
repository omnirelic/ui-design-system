// Fil de messages d'un client : jours séparés, événements de commande en ligne, bulles entrantes / sortantes avec l'heure et, si demandé, le canal d'origine.
// Reste calé en bas à chaque nouveau message (sauf si l'utilisateur a remonté le fil).
import { useEffect, useRef } from "react";
import "./conversations-css";
import { hiddenLabel, timelineOf, type ThreadMessageInterface } from "./conversations-model";

export type ThreadFlowProps = { messages: readonly ThreadMessageInterface[]; hidden?: number; showChannel?: boolean; now?: Date };

export function ThreadFlow({ messages, hidden, showChannel, now }: ThreadFlowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const entries = timelineOf(messages, now);
  const last = entries.length > 0 ? entries[entries.length - 1]!.key : "";
  useEffect(() => { const el = ref.current; if (el && pinned.current) el.scrollTop = el.scrollHeight; }, [last]);
  const masked = hiddenLabel(hidden);
  return (
    <div className="omni-cv-flow" ref={ref} role="log" aria-label="Messages" aria-live="polite" tabIndex={0}
      onScroll={(e) => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }}>
      {masked ? <div className="omni-cv-event"><span>{masked}</span></div> : null}
      {entries.map((e) => e.type === "day"
        ? <div className="omni-cv-day" key={e.key}>{e.label}</div>
        : e.type === "event"
          ? <div className="omni-cv-event" key={e.key}><span>{e.text}</span><time>{e.time}</time></div>
          : <div className="omni-cv-bubble" data-dir={e.direction} key={e.key}><p>{e.text}</p><footer>{showChannel && e.channel ? <span>{e.channel}</span> : null}<time>{e.time}</time></footer></div>)}
    </div>
  );
}
