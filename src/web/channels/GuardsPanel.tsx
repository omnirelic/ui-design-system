// Garde-fous d'un numéro (politique d'envoi) : compteurs du jour, plafonds, pauses, montée en charge, horaires, arrêt d'urgence. Brouillon local, seuls les réglages changés partent
// (`onSave`), barre d'enregistrement visible dès qu'une valeur change. Le serveur reste l'autorité des bornes ; ici le miroir pour dire l'erreur avant l'envoi.
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./channels-css";
import {
  capsReached, changeCount, diffSettings, GUARD_GROUPS, hasErrors, hourLabel, parseCount, percent, SETTINGS_BOUNDS, timezoneOptions, toggleWarmup, validateDraft, warmupOn, warmupRows, withWindow,
  type ChannelSettings, type GuardField, type SendPolicyView,
} from "./channels-model";

export interface GuardsPanelProps {
  policy: SendPolicyView | undefined;
  readOnly?: boolean;
  busy?: boolean;
  /** Renvoie le message d'erreur du serveur, ou nul si l'enregistrement a réussi. */
  onSave: (patch: Partial<ChannelSettings>) => Promise<string | null>;
  onStop: () => void;
  onResume: () => void;
}

function Meter({ label, n, cap, warn }: { label: string; n: number; cap: number | null; warn: boolean }) {
  return (
    <div className="omni-ch-meter" data-warn={warn ? "true" : undefined}>
      <span>{label}</span>
      <b>{n}{cap !== null ? ` / ${cap}` : ""}</b>
      {cap !== null ? <i aria-hidden="true"><u style={{ width: `${percent(n, cap)}%` }} /></i> : null}
    </div>
  );
}

function Stepper({ label, value, step, max, disabled, error, unit, onChange }: { label: string; value: number; step: number; max: number; disabled: boolean; error?: string; unit?: string; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { if (!Number.isNaN(value)) setText(String(value)); }, [value]);
  const bump = (d: number) => onChange(Math.min(max, Math.max(0, (Number.isNaN(value) ? 0 : value) + d * step)));
  return (
    <div className="omni-ch-ctl">
      <div className="omni-ch-stepper">
        <button type="button" disabled={disabled || value <= 0} aria-label={`Moins : ${label}`} onClick={() => bump(-1)}>−</button>
        <input inputMode="numeric" value={text} disabled={disabled} aria-label={label} aria-invalid={error ? true : undefined} onChange={(e) => { setText(e.target.value); onChange(parseCount(e.target.value)); }} />
        <span className="omni-ch-unit">{unit ?? ""}</span>
        <button type="button" disabled={disabled || value >= max} aria-label={`Plus : ${label}`} onClick={() => bump(1)}>+</button>
      </div>
      {error ? <span className="omni-ch-err" role="alert">{error}</span> : null}
    </div>
  );
}

function Toggle({ on, label, disabled, onChange }: { on: boolean; label: string; disabled: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="omni-ch-sw" onClick={() => onChange(!on)}><i /></button>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="omni-ch-row"><span className="omni-ch-lbl">{label}</span>{children}</div>;
}

function Group({ title, children }: { title: (typeof GUARD_GROUPS)[number]; children: ReactNode }) {
  return <section className="omni-ch-sec" aria-label={title}><h3>{title}</h3>{children}</section>;
}

export function GuardsPanel({ policy, readOnly = false, busy = false, onSave, onStop, onResume }: GuardsPanelProps) {
  const base = policy?.settings;
  const [draft, setDraft] = useState<ChannelSettings | null>(base ?? null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const dirtyRef = useRef(false);
  const baseKey = base ? JSON.stringify(base) : "";
  dirtyRef.current = base !== undefined && draft !== null && changeCount(base, draft) > 0;
  // Le serveur change la politique (autre session, enregistrement) : le brouillon la suit tant qu'on n'a rien modifié.
  useEffect(() => { if (base && !dirtyRef.current) setDraft(base); }, [baseKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!policy || !base || !draft) return <div className="omni-ch-guards" aria-busy="true" aria-label="Chargement"><div className="omni-ch-panel" style={{ height: 160 }} /></div>;
  const errors = validateDraft(draft);
  const off = readOnly;
  const n = changeCount(base, draft);
  const set = <K extends keyof ChannelSettings>(k: K, v: ChannelSettings[K]) => { setDraft({ ...draft, [k]: v }); setSaveError(null); };
  const caps = capsReached(policy);
  const err = (k: GuardField) => errors[k];
  const rows = warmupRows(draft.warmup_steps, policy.warmup.day_index);
  const hours = Array.from({ length: SETTINGS_BOUNDS.hour_max + 1 }, (_, h) => h);

  async function save() {
    if (!draft || hasErrors(draft)) return;
    setSaving(true);
    const message = await onSave(diffSettings(base!, draft));
    setSaving(false);
    setSaveError(message);
  }

  return (
    <div className="omni-ch-guards">
      <Group title="Aujourd’hui">
        <div className="omni-ch-meters">
          <Meter label="Nouvelles" n={policy.today.new_conversations} cap={policy.effective.new_cap} warn={caps.new} />
          <Meter label="Réponses" n={policy.today.replies} cap={null} warn={false} />
          <Meter label="Total" n={policy.today.total} cap={policy.effective.total_cap} warn={caps.total} />
        </div>
      </Group>
      <Group title="Envoi"><div className="omni-ch-panel">
        <Row label="Nouvelles conversations"><Stepper label="Nouvelles conversations par jour" unit="/ j" value={draft.daily_new_conversation_cap} step={5} max={SETTINGS_BOUNDS.new_max} disabled={off} error={err("daily_new_conversation_cap")} onChange={(v) => set("daily_new_conversation_cap", v)} /></Row>
        <Row label="Réponse d’abord"><Toggle on={draft.reply_first} label="Réponse d’abord" disabled={off} onChange={(v) => set("reply_first", v)} /></Row>
        <Row label="Pause min"><Stepper label="Pause minimale" unit="s" value={draft.pause_min_seconds} step={1} max={SETTINGS_BOUNDS.pause_max} disabled={off} error={err("pause_min_seconds")} onChange={(v) => set("pause_min_seconds", v)} /></Row>
        <Row label="Pause max"><Stepper label="Pause maximale" unit="s" value={draft.pause_max_seconds} step={1} max={SETTINGS_BOUNDS.pause_max} disabled={off} error={err("pause_max_seconds")} onChange={(v) => set("pause_max_seconds", v)} /></Row>
      </div></Group>
      <Group title="Plafonds"><div className="omni-ch-panel">
        <Row label="Plafond par heure"><Stepper label="Plafond par heure" unit="/ h" value={draft.hourly_send_cap} step={5} max={SETTINGS_BOUNDS.hourly_max} disabled={off} error={err("hourly_send_cap")} onChange={(v) => set("hourly_send_cap", v)} /></Row>
        <Row label="Plafond par jour"><Stepper label="Plafond par jour" unit="/ j" value={draft.daily_send_cap} step={10} max={SETTINGS_BOUNDS.daily_max} disabled={off} error={err("daily_send_cap")} onChange={(v) => set("daily_send_cap", v)} /></Row>
      </div></Group>
      <Group title="Montée en charge"><div className="omni-ch-panel">
        <Row label="Activée"><Toggle on={warmupOn(draft)} label="Montée en charge" disabled={off} onChange={() => setDraft(toggleWarmup(draft))} /></Row>
        {warmupOn(draft) ? <Row label="Paliers"><div className="omni-ch-chips" aria-label="Paliers">{rows.map((r, i) => <span key={i} className="omni-ch-chip" data-state={r.state}>{r.value}</span>)}</div></Row> : null}
      </div></Group>
      <Group title="Horaires"><div className="omni-ch-panel">
        <Row label="Ouverture">
          <select className="omni-ch-sel" aria-label="Ouverture" disabled={off} value={draft.send_window_start_hour ?? ""} onChange={(e) => setDraft(withWindow(draft, "start", e.target.value === "" ? null : Number(e.target.value)))}>
            <option value="">Aucune</option>{hours.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
          </select>
        </Row>
        <Row label="Fermeture">
          <div className="omni-ch-ctl">
            <select className="omni-ch-sel" aria-label="Fermeture" disabled={off} value={draft.send_window_end_hour ?? ""} onChange={(e) => setDraft(withWindow(draft, "end", e.target.value === "" ? null : Number(e.target.value)))}>
              <option value="">Aucune</option>{hours.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
            </select>
            {err("send_window_end_hour") ? <span className="omni-ch-err" role="alert">{err("send_window_end_hour")}</span> : null}
          </div>
        </Row>
        <Row label="Fuseau">
          <select className="omni-ch-sel" aria-label="Fuseau" disabled={off} value={draft.timezone} onChange={(e) => set("timezone", e.target.value)}>
            {timezoneOptions(draft.timezone).map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Row>
      </div></Group>
      <Group title="Urgence"><div className="omni-ch-panel">
        <Row label="Arrêt d’urgence">
          {base.emergency_stop
            ? <button type="button" className="omni-ch-btn" disabled={off || busy} onClick={onResume}>Reprendre</button>
            : <button type="button" className="omni-ch-btn" data-tone="danger" disabled={off || busy} onClick={onStop}>Arrêter</button>}
        </Row>
      </div></Group>
      {n > 0 && !off ? (
        <div className="omni-ch-savebar" role="region" aria-label="Modifications">
          <b>{n} modification{n > 1 ? "s" : ""}</b>
          {saveError ? <span className="omni-ch-err" role="alert">{saveError}</span> : null}
          <button type="button" className="omni-ch-btn" disabled={saving} onClick={() => { setDraft(base); setSaveError(null); }}>Annuler</button>
          <button type="button" className="omni-ch-btn" data-tone="primary" disabled={saving || hasErrors(draft)} onClick={() => void save()}>Enregistrer</button>
        </div>
      ) : null}
    </div>
  );
}
