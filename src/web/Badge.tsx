// Pastille de statut (ex. "Actif") — teinte sémantique en fond translucide,
// jamais l'accent de marque (réservé à l'identité/CTA, voir tokens.ts).
import type { ReactNode } from "react";
import { FONT } from "./theme";
import { semantic, radius } from "../tokens";

export type BadgeVariant = "success" | "warning" | "danger" | "neutral";

// Teintes lues sur les jetons du thème (`--o-success`…), valeur du DS en repli : un espace en noir et blanc pose son propre succès.
const COLOR: Record<BadgeVariant, string> = {
  success: `var(--o-success, ${semantic.success})`,
  warning: `var(--o-warning, ${semantic.warning})`,
  danger: `var(--o-danger, ${semantic.danger})`,
  neutral: `var(--o-info, ${semantic.info})`,
};

export type BadgeProps = { variant?: BadgeVariant; children: ReactNode };

export function Badge({ variant = "neutral", children }: BadgeProps) {
  const color = COLOR[variant];
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: radius.pill,
        fontSize: FONT.label, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
        color, background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 33%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}
