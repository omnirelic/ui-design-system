// Jeux de valeurs des thèmes d'espace (admin, vitrine) : un thème est une table de jetons `--o-*`, rien d'autre.
// Le thème de chaque entreprise vit chez elle (Blackwalker : @blkwlkr/design-system) ; ici, seulement ceux du réseau.
// Aucun composant n'est forké par thème ; la coque, les briques et les pastilles lisent seulement les variables.
// Valeurs brutes (pas de `var()`), donc consommables aussi hors DOM ; `themeCss` les écrit en variables CSS.
export const THEME_TOKEN_NAMES = [
  "bg", "bg2", "card", "card-elevated", "border", "border-strong", "txt", "dim", "dim2",
  "accent", "accent-end", "accent-light", "on-accent", "on-tone", "success", "warning", "danger", "info",
] as const;
export type ThemeTokenName = (typeof THEME_TOKEN_NAMES)[number];

export interface ThemeValuesInterface {
  /** Jetons `--o-*` posés par le thème (nom sans le préfixe). Un jeton absent garde la valeur du DS. */
  tokens: Partial<Record<ThemeTokenName, string>>;
  /** Familles de police (le nom seul, sans repli). */
  fonts?: { display?: string; body?: string };
  /** Rayon des grandes cartes, en px. */
  radiusLg?: number;
  scheme: "dark" | "light";
}

export interface ThemeInterface {
  id: string;
  dark: ThemeValuesInterface;
  light?: ThemeValuesInterface;
}

// Valeurs de l'admin cuisines.cm (teinte verte, neutres de CLP) : miroir de `.cz-admin` dans cuisines-cm/web.
const CUISINES_DARK: ThemeValuesInterface = {
  scheme: "dark",
  tokens: {
    bg: "#0d0d0d", bg2: "#111111", card: "#111111", "card-elevated": "#161616", border: "#2a2a2a", "border-strong": "#6e6e6e",
    txt: "#f0ebe0", dim: "#9a9a9a", dim2: "#8a8a8a", accent: "#00c853", "on-accent": "#07110a", "on-tone": "#07110a", danger: "#ef4444",
  },
};
const CUISINES_LIGHT: ThemeValuesInterface = {
  scheme: "light",
  tokens: {
    bg: "#f6f6f3", bg2: "#ffffff", card: "#ffffff", "card-elevated": "#efefeb", border: "#d0d0c9", "border-strong": "#8a8a84",
    txt: "#161616", dim: "#5b5b57", dim2: "#6b6b66", accent: "#00803a", "on-accent": "#ffffff", "on-tone": "#ffffff", danger: "#d92d2d", success: "#00803a",
  },
};

export const THEMES = {
  cuisines: { id: "cuisines", dark: CUISINES_DARK, light: CUISINES_LIGHT },
} as const satisfies Record<string, ThemeInterface>;
export type ThemeId = keyof typeof THEMES;

/** Variables CSS d'un jeu de valeurs : `--o-<jeton>`, plus `--o-font-display`, `--o-font-body` et `--o-radius-lg` quand le thème les porte. */
export function themeVars(values: ThemeValuesInterface): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(values.tokens)) out[`--o-${name}`] = value;
  if (values.fonts?.display) out["--o-font-display"] = values.fonts.display;
  if (values.fonts?.body) out["--o-font-body"] = values.fonts.body;
  if (values.radiusLg !== undefined) out["--o-radius-lg"] = `${values.radiusLg}px`;
  return out;
}

const block = (selector: string, values: ThemeValuesInterface): string =>
  `${selector}{color-scheme:${values.scheme};${Object.entries(themeVars(values)).map(([k, v]) => `${k}:${v}`).join(";")}}`;

/** Feuille CSS d'un thème : `[data-theme="<id>"]` (sombre) et `[data-theme="<id>"][data-mode="light"]` (clair). Posée sur la racine de l'espace, jamais sur `:root`. */
export function themeCss(theme: ThemeInterface): string {
  const base = `[data-theme="${theme.id}"]`;
  return [block(base, theme.dark), theme.light ? block(`${base}[data-mode="light"]`, theme.light) : ""].filter(Boolean).join("\n");
}
