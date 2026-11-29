// Lien entre FormField et le champ qu'il enveloppe : un id généré (useId) relie le libellé au champ (htmlFor), l'aide et l'erreur sont
// annoncées par aria-describedby, `required` par aria-required. Sans FormField, le champ garde son comportement autonome.
import { createContext, useContext, useId } from "react";

export interface FieldContextInterface {
  id: string;
  labelId?: string;
  describedBy?: string;
  required?: boolean;
  /** FormField affiche déjà une erreur : le champ n'en affiche pas une seconde. */
  errorShown: boolean;
}

export const FieldContext = createContext<FieldContextInterface | null>(null);

export interface FieldA11yInterface {
  id: string;
  describedBy?: string;
  required?: boolean;
  ctx: FieldContextInterface | null;
  /** Le champ doit afficher son propre message d'erreur (un seul affichage : jamais en plus de celui de FormField). */
  ownError: (error?: string) => boolean;
  errorId: string;
}

/** Attributs d'accessibilité d'un champ : id (celui du FormField s'il y en a un), aria-describedby (aide, erreur), aria-required. */
export function useFieldA11y(idProp?: string, error?: string, describedByProp?: string): FieldA11yInterface {
  const own = useId();
  const ctx = useContext(FieldContext);
  const id = idProp ?? ctx?.id ?? own;
  const errorId = `${id}-error`;
  const ownError = (e?: string) => !!e && !ctx?.errorShown;
  const parts = [describedByProp, ctx?.describedBy, ownError(error) ? errorId : undefined].filter(Boolean);
  return { id, describedBy: parts.length ? parts.join(" ") : undefined, required: ctx?.required, ctx, ownError, errorId };
}
