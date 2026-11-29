// Libellé + champ + aide + erreur — repris de ui/FormField.tsx de cuisines.cm. `hint` (texte sous le champ) et `tip` (pastille d'aide à côté du libellé)
// sont restaurés : l'aide contextuelle est obligatoire pour un champ non trivial. Le libellé est relié au champ (id, aria-describedby, aria-required).
import { useId, type ReactNode } from "react";
import { DIM2, FONT } from "./theme";
import { toneColor } from "./pastille-model";
import { InfoTip } from "./InfoTip";
import { FieldContext } from "./form-field-context";

export type FormFieldProps = {
  label?: string;
  /** Texte d'aide sous le champ. */
  hint?: string;
  /** Aide en pastille à côté du libellé (6 mots max). */
  tip?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
};

export function FormField({ label, hint, tip, error, required, children }: FormFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <FieldContext.Provider value={{ id, labelId: label ? labelId : undefined, describedBy, required, errorShown: !!error }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {label && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <label id={labelId} htmlFor={id} style={{ fontSize: FONT.body, fontWeight: 600, color: DIM2, fontFamily: "inherit" }}>{label}{required ? " *" : ""}</label>
            {tip && <InfoTip content={tip} />}
          </span>
        )}
        {children}
        {hint && <div id={hintId} style={{ fontSize: FONT.label, color: DIM2 }}>{hint}</div>}
        {error && <div id={errorId} role="alert" style={{ fontSize: FONT.label, color: toneColor("danger") }}>{error}</div>}
      </div>
    </FieldContext.Provider>
  );
}
