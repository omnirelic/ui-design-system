// Groupe de radios (choix unique d'un formulaire) — repris de admin/ui/RadioGroup.tsx de cuisines.cm : ronds visibles, options en ligne (en colonne sur mobile), choisi = rond plein d'accent.
import { useId, type ReactNode } from "react";
import { ACCENT, BORDER_STRONG, TXT } from "./theme";
import { useFieldA11y } from "./form-field-context";

export type RadioOption<T extends string> = { value: T; label: ReactNode; disabled?: boolean };
export type RadioGroupProps<T extends string> = { options: RadioOption<T>[]; value: T; onChange: (v: T) => void; ariaLabel: string; disabled?: boolean };

const CSS = `
.omni-radio-group{display:flex;flex-wrap:wrap;gap:8px 20px}
@media(max-width:640px){.omni-radio-group{flex-direction:column;gap:0 20px}}
/* cible tactile 44 px sur mobile et écran tactile */
@media(max-width:640px),(pointer:coarse){.omni-radio-opt{min-height:44px}}
.omni-radio-opt{display:inline-flex;align-items:center;gap:8px;cursor:pointer;color:${TXT}}
.omni-radio-opt input{position:absolute;opacity:0;width:0;height:0}
.omni-radio-dot{width:16px;height:16px;border-radius:50%;border:2px solid ${BORDER_STRONG};box-sizing:border-box;flex-shrink:0;transition:border-color .15s,background-color .15s}
.omni-radio-opt input:checked+.omni-radio-dot{border-color:${ACCENT};background:radial-gradient(circle,${ACCENT} 0 4px,transparent 5px)}
.omni-radio-opt input:focus-visible+.omni-radio-dot{outline:2px solid ${ACCENT};outline-offset:2px}
.omni-radio-opt input:disabled+.omni-radio-dot,.omni-radio-opt input:disabled~span{opacity:.5}
.omni-radio-opt:has(input:disabled){cursor:not-allowed}
`;

if (typeof document !== "undefined" && !document.getElementById("omni-radio-group")) {
  const style = document.createElement("style");
  style.id = "omni-radio-group";
  style.textContent = CSS;
  document.head.appendChild(style);
}

export function RadioGroup<T extends string>({ options, value, onChange, ariaLabel, disabled }: RadioGroupProps<T>) {
  const name = useId();
  const a = useFieldA11y();
  return (
    <div id={a.id} role="radiogroup" aria-label={a.ctx?.labelId ? undefined : ariaLabel} aria-labelledby={a.ctx?.labelId} aria-describedby={a.describedBy} aria-required={a.required ? true : undefined} className="omni-radio-group">
      {options.map((o) => (
        <label key={o.value} className="omni-radio-opt">
          <input type="radio" name={name} value={o.value} checked={o.value === value} disabled={disabled || o.disabled} onChange={() => onChange(o.value)} />
          <span className="omni-radio-dot" aria-hidden />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
