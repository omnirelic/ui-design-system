// Style commun des champs de saisie (Input, Textarea) — repris de web/src/admin/catalogue/ui/field.ts de cuisines.cm (version améliorée) :
// UNE convention de focus (bordure d'accent + halo doux, rouge si erreur), sur les jetons du thème. Sur fond sombre, une bordure seule est trop discrète.
import { useCallback, useState, type CSSProperties } from "react";
import { BG, BORDER_STRONG, ACCENT } from "./theme";
import { tint } from "./controls";
import { toneColor } from "./pastille-model";

const DANGER = toneColor("danger");

export const FIELD_BASE: CSSProperties = {
  background: BG,
  border: `1px solid ${BORDER_STRONG}`,
  borderRadius: 8,
  outline: "none",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
  boxSizing: "border-box",
};

/** Bordure et halo selon (focus, erreur). Rien au repos hors erreur. */
export function fieldFocusStyle(focused: boolean, error?: boolean): CSSProperties {
  return {
    borderColor: error ? DANGER : focused ? ACCENT : BORDER_STRONG,
    boxShadow: focused ? `0 0 0 3px ${tint(error ? DANGER : ACCENT, 13)}` : "none",
  };
}

/** Hook de focus pour un conteneur de saisie. */
export function useFieldFocus() {
  const [focused, setFocused] = useState(false);
  const onFocus = useCallback(() => setFocused(true), []);
  const onBlur = useCallback(() => setFocused(false), []);
  return { focused, onFocus, onBlur };
}

/** Champ désactivé : estompé et curseur interdit (comme Switch et RadioGroup). */
export const fieldDisabledStyle = (disabled?: boolean): CSSProperties => (disabled ? { opacity: 0.5, cursor: "not-allowed" } : {});

export const FIELD_ERROR_STYLE: CSSProperties = { color: DANGER, marginTop: 4 };
