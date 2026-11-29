// Libellé + champ + erreur — repris de ui/FormField.tsx de cuisines.cm. Pas de pastille d'aide : interface sobre (le `tip` de CLP n'est pas repris).
import type { ReactNode } from "react";
import { DIM2, FONT } from "./theme";
import { toneColor } from "./pastille-model";

export type FormFieldProps = { label?: string; error?: string; required?: boolean; children: ReactNode };

export function FormField({ label, error, required, children }: FormFieldProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: FONT.body, fontWeight: 600, color: DIM2, fontFamily: "inherit" }}>
          <span>{label}{required ? " *" : ""}</span>
        </label>
      )}
      {children}
      {error && <div style={{ fontSize: FONT.body, color: toneColor("danger") }}>{error}</div>}
    </div>
  );
}
