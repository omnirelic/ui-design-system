// Alias ergonomiques pour les vues publiques web (hero/QR/cartes) — dérivés
// des tokens bruts (tokens.ts), jamais une nouvelle couleur inventée ici.
//
// Chaque alias est enveloppé dans `var(--o-x, fallback)` — le fallback est
// TOUJOURS le token brut (comportement inchangé pour tout consommateur qui
// ne définit rien), mais un ancêtre DOM qui pose la custom property (voir
// LocationPage.tsx: ThemePalette + themeVars) peut la réécrire à
// l'exécution sans que ce composant en sache rien. C'est ce qui permet à
// InfoRow/QrCard/etc. — qui importent ces constantes directement — de
// suivre un changement de thème choisi plus haut dans l'arbre, sans prop
// drilling. Reste spécifique à web/ (tokens.ts, lui, ne doit JAMAIS
// utiliser var() — un futur client React Native ne le comprendrait pas).
import { colors, alpha, shades, typography, fontSize } from "../tokens";

// Conversion rem — SEULE cette couche web convertit les nombres bruts de
// `fontSize` (tokens.ts) en unité CSS ; rem respecte le zoom/la taille de
// police du navigateur (accessibilité), contrairement à px. `FONT.*` est la
// façon canonique de fixer une taille de texte dans web/ — jamais un nombre
// en dur dans un composant (voir Text.tsx, qui les consomme).
export const rem = (px: number) => `${px / 16}rem`;
export const FONT = Object.fromEntries(
  Object.entries(fontSize).map(([key, px]) => [key, rem(px)])
) as Record<keyof typeof fontSize, string>;

export const BG = `var(--o-bg, ${colors.bg})`;
export const BG2 = `var(--o-bg2, ${colors.bg2})`;
export const CARD = `var(--o-card, ${colors.panel})`;
export const TXT = `var(--o-txt, ${colors.txt})`;
export const DIM = `var(--o-dim, ${colors.dim})`;
export const DIM2 = `var(--o-dim2, ${colors.dim2})`;
export const BORDER = `var(--o-border, ${colors.line})`;
export const ACCENT = `var(--o-accent, ${colors.t1})`;
export const ACCENT_LIGHT = `var(--o-accent-light, ${alpha.t1_22})`;
/** Surface en avant-plan (carte sur carte) : sans thème, l'élevé du DS. */
export const CARD_ELEVATED = `var(--o-card-elevated, ${shades.panelElevated})`;
/** Bordure appuyée (champ actif, séparation forte) : sans thème, la bordure courante. */
export const BORDER_STRONG = `var(--o-border-strong, var(--o-border, ${colors.line}))`;
/** Texte posé sur l'accent : sans thème, le fond sombre du DS. */
export const ON_ACCENT = `var(--o-on-accent, ${colors.bg})`;
/** Fin du dégradé du bouton plein : sans thème, le vert d'eau du DS ; un thème sans dégradé pose la même valeur que l'accent. */
export const ACCENT_END = `var(--o-accent-end, #22b8a0)`;
/** Texte du bouton plein : sans thème, le vert très sombre du DS. */
export const ON_TONE_DEEP = `var(--o-on-accent, #04211c)`;
/** Codes et identifiants (n° de commande, #0736) : police à chasse fixe. Le texte courant de l'interface passe par FONT_UI. */
export const MONO = `${typography.fontDisplay}, monospace`;
/** Police du texte d'interface (boutons, menus, champs, tiroirs) : celle du thème (`--o-font-body`), sans thème Space Grotesk comme avant. */
export const FONT_UI = `var(--o-font-body, ${typography.fontDisplay}), monospace`;
/** Titres de page et de tiroir : police d'affichage du thème, repli sans empattement (jamais la chasse fixe). */
export const FONT_TITLE = `var(--o-font-display, ${typography.fontDisplay}), sans-serif`;
/** Graisse des titres : 300 sans thème ; un thème à police fine (Cormorant) la relève. */
export const TITLE_WEIGHT = `var(--o-title-weight, 300)`;
/** Hauteur minimale des champs (Input, Select) : aucune sans thème ; un thème pose `--o-field-height` pour aligner tous les champs. */
export const FIELD_HEIGHT = `var(--o-field-height, auto)`;

/** Police d'affichage (titres, gros chiffres) : sans thème, Space Grotesk. Le DS ne charge aucune police : l'hôte le fait. */
export const FONT_DISPLAY = `var(--o-font-display, ${typography.fontDisplay}), monospace`;
/** Police de texte : sans thème, celle héritée de l'hôte. */
export const FONT_BODY = `var(--o-font-body, inherit)`;
