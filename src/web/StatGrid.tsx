// Tuiles de chiffres — reprises de admin/ui/StatGrid.tsx de cuisines.cm : libellé, chiffre, précision. `StatGrid` les aligne en grille régulière.
import type { ReactNode } from "react";
import { BG2, BORDER, DIM2, FONT, FONT_DISPLAY, TXT, rem } from "./theme";
import { toneColor, type PastilleTone } from "./pastille-model";

export type Stat = { label: string; value: ReactNode; tone?: PastilleTone; hint?: string };

export function StatCard({ label, value, tone, hint }: Stat) {
  return (
    <div style={{ background: BG2, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: FONT.label, color: DIM2, fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: rem(21), fontFamily: FONT_DISPLAY, fontWeight: 700, fontVariantNumeric: "lining-nums tabular-nums", color: tone ? toneColor(tone) : TXT, }}>{value}</span>
      {hint && <span style={{ fontSize: FONT.label, color: DIM2 }}>{hint}</span>}
    </div>
  );
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
      {stats.map((s) => <StatCard key={s.label} {...s} />)}
    </div>
  );
}
