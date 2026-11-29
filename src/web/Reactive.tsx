// Élément interactif avec vrais états hover/active/focus — un style inline
// React ne peut PAS exprimer :hover/:active/:focus-visible, donc tout
// bouton/lien construit avec juste `style={{}}` (comme LocationPage.tsx
// avant ce fichier) reste visuellement mort au survol. Même pattern que
// LogoMark.tsx : <style> scopé par instance via useId(), le package reste
// autonome (pas de classe globale à définir côté app consommatrice).
import { useId, type ElementType, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ACCENT } from "./theme";

export type ReactiveVariant = "primary" | "ghost" | "icon" | "chip" | "card";

// Teintes d'interaction lues sur les jetons du thème ; la valeur d'avant (turquoise du DS) reste le repli sans thème.
const HOVER_TXT = "var(--o-txt, #5eead4)";
const HOVER_BORDER = "var(--o-border-strong, #5eead488)";
const HOVER_FILL = "var(--o-accent-light, #5eead41a)";
const FOCUS_RING = ACCENT;

const VARIANT_CSS: Record<ReactiveVariant, (cls: string, breathe: boolean) => string> = {
  // Bouton plein (CTA) — lift + glow au survol, tassement au clic, léger
  // "souffle" (scale) au repos pour inciter au clic sans être criard —
  // s'arrête au survol/clic (l'interaction prend le relais), joué seulement
  // sous prefers-reduced-motion: no-preference et sur demande (`breathe`).
  primary: (cls, breathe) => `
    @keyframes ${cls}-breathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    .${cls} {
      transition: transform 140ms ease, box-shadow 140ms ease, filter 140ms ease;
    }
    ${breathe ? `@media (prefers-reduced-motion: no-preference) { .${cls} { animation: ${cls}-breathe 2.4s ease-in-out infinite; } }` : ""}
    .${cls}:hover { filter: brightness(1.07); transform: translateY(-1px); animation-play-state: paused; }
    .${cls}:active { transform: translateY(0) scale(0.97); filter: brightness(0.95); animation-play-state: paused; }
    .${cls}:focus-visible { outline: 2px solid ${FOCUS_RING}; outline-offset: 2px; }
  `,
  // Bouton contour/texte (PARTAGER) — remplissage léger au survol.
  // !important sur les propriétés de couleur : chaque appelant fixe déjà
  // background/border/color en style inline (layout au repos) — un style
  // inline gagne toujours sur une règle de classe, :hover inclus, donc sans
  // !important ces états resteraient invisibles (bug constaté et corrigé
  // ici, cf. vérification hover sur PublicHeader).
  ghost: (cls) => `
    .${cls} { transition: background 140ms ease, border-color 140ms ease, color 140ms ease; }
    .${cls}:hover { background: ${HOVER_FILL} !important; border-color: ${HOVER_BORDER} !important; color: ${HOVER_TXT} !important; }
    .${cls}:active { transform: scale(0.96); }
    .${cls}:focus-visible { outline: 2px solid ${FOCUS_RING}; outline-offset: 2px; }
  `,
  // Bouton rond icône seule (flèches galerie, partager mobile).
  icon: (cls) => `
    .${cls} { transition: background 140ms ease, color 140ms ease, transform 140ms ease; }
    .${cls}:hover { background: ${HOVER_FILL} !important; color: ${HOVER_TXT} !important; border-color: ${HOVER_BORDER} !important; }
    .${cls}:active { transform: scale(0.88); }
    .${cls}:focus-visible { outline: 2px solid ${FOCUS_RING}; outline-offset: 2px; }
  `,
  // Pastille/select custom (succursale, lieu de livraison) — éclaircit.
  chip: (cls) => `
    .${cls} { transition: filter 140ms ease, transform 140ms ease; }
    .${cls}:hover { filter: brightness(1.18); }
    .${cls}:active { transform: scale(0.98); }
    .${cls}:focus-within { outline: 2px solid ${FOCUS_RING}; outline-offset: 2px; }
  `,
  // Carte cliquable (lien carte/adresse) — léger soulèvement.
  card: (cls) => `
    .${cls} { transition: border-color 140ms ease, background 140ms ease, transform 140ms ease; }
    .${cls}:hover { border-color: ${HOVER_BORDER} !important; background: ${HOVER_FILL} !important; }
    .${cls}:active { transform: scale(0.99); }
    .${cls}:focus-visible { outline: 2px solid ${FOCUS_RING}; outline-offset: 2px; }
  `,
};

type ReactiveProps<T extends ElementType> = {
  as?: T;
  variant: ReactiveVariant;
  /** Bouton plein : « souffle » continu au repos (CTA marketing seulement, jamais en admin). Défaut : oui, hors Button du DS. */
  breathe?: boolean;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

export function Reactive<T extends ElementType = "button">({ as, variant, breathe = true, className, children, ...rest }: ReactiveProps<T>) {
  const Tag = (as ?? "button") as ElementType;
  const gid = useId().replace(/:/g, "");
  const cls = `omni-reactive-${gid}`;
  return (
    <>
      <style>{VARIANT_CSS[variant](cls, breathe)}</style>
      <Tag className={[cls, className].filter(Boolean).join(" ")} {...rest}>
        {children}
      </Tag>
    </>
  );
}
