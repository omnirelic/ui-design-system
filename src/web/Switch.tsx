// Interrupteur — repris de design-system/Switch.tsx de cuisines.cm (version améliorée) : coche native invisible, piste et pastille dessinées, anneau de focus clavier.
// Piste allumée = accent du thème ; la pastille reste claire.
import type { ReactNode } from "react";
import { ACCENT, BORDER_STRONG, DIM2 } from "./theme";
import { useFieldA11y } from "./form-field-context";
import { tint } from "./controls";

export type SwitchProps = {
  checked: boolean; onChange: (checked: boolean) => void; label?: string; disabled?: boolean;
  /** Libellé visible à côté de la piste, DANS la zone cliquable (cliquer le texte bascule) ; il nomme aussi le champ. Absent : piste seule, nommée par `label`. */
  text?: ReactNode;
};

const CSS = `
.omni-switch{position:relative;display:inline-block;width:42px;height:24px;flex-shrink:0;cursor:pointer}
.omni-switch[data-disabled="true"]{cursor:not-allowed;opacity:.5}
/* cible tactile 44 px sans changer le visuel : zone cliquable étendue autour de la piste */
.omni-switch::before{content:"";position:absolute;inset:-10px -4px}
.omni-switch input{position:absolute;inset:0;z-index:1;margin:0;width:100%;height:100%;cursor:inherit;opacity:0}
.omni-switch-row{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.omni-switch-row[data-disabled="true"]{cursor:not-allowed}
.omni-switch-row .omni-switch::before{display:none}
.omni-switch-track{position:absolute;inset:0;border-radius:999px;background:${BORDER_STRONG};box-shadow:inset 0 1px 2px rgba(0,0,0,.4);transition:background-color .2s cubic-bezier(.4,0,.2,1),box-shadow .2s cubic-bezier(.4,0,.2,1)}
.omni-switch input:checked~.omni-switch-row{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.omni-switch-row[data-disabled="true"]{cursor:not-allowed}
.omni-switch-row .omni-switch::before{display:none}
.omni-switch-track{background:${ACCENT};box-shadow:inset 0 1px 2px rgba(0,0,0,.15),0 0 10px -1px ${tint(ACCENT, 55)}}
.omni-switch input:focus-visible~.omni-switch-row{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.omni-switch-row[data-disabled="true"]{cursor:not-allowed}
.omni-switch-row .omni-switch::before{display:none}
.omni-switch-track{outline:2px solid ${ACCENT};outline-offset:2px}
.omni-switch-knob{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:linear-gradient(to bottom,#fdfdfd,#dcdcdc);box-shadow:0 1px 3px rgba(0,0,0,.5),0 1px 1px rgba(0,0,0,.3);transition:transform .2s cubic-bezier(.4,0,.2,1)}
.omni-switch input:checked~.omni-switch-knob{transform:translateX(18px);background:#fff}
.omni-switch input:active~.omni-switch-knob{transform:scale(.9)}
.omni-switch input:checked:active~.omni-switch-knob{transform:translateX(18px) scale(.9)}
`;

if (typeof document !== "undefined" && !document.getElementById("omni-switch")) {
  const style = document.createElement("style");
  style.id = "omni-switch";
  style.textContent = CSS;
  document.head.appendChild(style);
}

export function Switch({ checked, onChange, label, disabled, text }: SwitchProps) {
  const a = useFieldA11y();
  const id = a.id;
  if (text != null) {
    return (
      <label className="omni-switch-row" data-disabled={disabled ? "true" : undefined} style={{ color: DIM2 }}>
        <span className="omni-switch" data-disabled={disabled ? "true" : undefined}>
          <input id={id} type="checkbox" role="switch" aria-describedby={a.describedBy} aria-required={a.required ? true : undefined} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
          <span className="omni-switch-track" />
          <span className="omni-switch-knob" />
        </span>
        <span>{text}</span>
      </label>
    );
  }
  return (
    <label className="omni-switch" data-disabled={disabled ? "true" : undefined} aria-label={label} htmlFor={id} style={{ color: DIM2 }}>
      <input id={id} type="checkbox" role="switch" aria-describedby={a.describedBy} aria-required={a.required ? true : undefined} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="omni-switch-track" />
      <span className="omni-switch-knob" />
    </label>
  );
}
