// Zone de texte — reprise de ui/Textarea.tsx de cuisines.cm (version améliorée), sans la couche `backdrop` (mise en forme du composer de messagerie : reprise avec les conversations).
import { forwardRef, useCallback, useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";
import { FONT, TXT } from "./theme";
import { useFieldA11y } from "./form-field-context";
import { FIELD_BASE, FIELD_ERROR_STYLE, fieldDisabledStyle, fieldFocusStyle, useFieldFocus } from "./form-field-style";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: string;
  /** Auto-grandit jusqu'à `maxHeight` px ; sinon hauteur fixe via `rows`. */
  autoGrow?: boolean;
  maxHeight?: number;
  /** Sans cadre ni fond : le champ vit dans une barre de saisie qui porte déjà sa bordure. */
  bare?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ error, autoGrow, bare, maxHeight = 110, rows = 2, style, onFocus, onBlur, onChange, id: idProp, "aria-describedby": describedByProp, ...rest }, ref) {
  const f = useFieldFocus();
  const a = useFieldA11y(idProp, error, describedByProp);
  const invalid = !!error || !!a.ctx?.errorShown;
  const inner = useRef<HTMLTextAreaElement | null>(null);
  const setRef = useCallback((el: HTMLTextAreaElement | null) => {
    inner.current = el;
    if (typeof ref === "function") ref(el); else if (ref) ref.current = el;
  }, [ref]);
  const grow = useCallback((t: HTMLTextAreaElement) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, maxHeight) + "px"; }, [maxHeight]);
  // La valeur change aussi sans frappe (réponse préparée insérée, champ vidé après envoi) : sans ça, la hauteur resterait figée.
  useLayoutEffect(() => { if (autoGrow && inner.current) grow(inner.current); }, [autoGrow, grow, rest.value]);
  return (
    <div style={{ position: "relative" }}>
      <div style={bare ? undefined : { ...FIELD_BASE, ...fieldFocusStyle(f.focused, invalid), ...fieldDisabledStyle(rest.disabled) }}>
        <textarea
          ref={setRef}
          rows={rows}
          id={a.id}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={a.describedBy}
          aria-required={a.required ? true : undefined}
          onChange={(e) => { if (autoGrow) grow(e.currentTarget); onChange?.(e); }}
          style={{ width: "100%", boxSizing: "border-box", resize: "none", display: "block", background: "transparent", border: "none", outline: "none", color: TXT, fontSize: FONT.body, fontFamily: "inherit", lineHeight: 1.5, padding: "9px 12px", maxHeight: autoGrow ? maxHeight : undefined, ...style }}
          onFocus={(e) => { f.onFocus(); onFocus?.(e); }}
          onBlur={(e) => { f.onBlur(); onBlur?.(e); }}
          {...rest}
        />
      </div>
      {a.ownError(error) && <div id={a.errorId} role="alert" style={{ ...FIELD_ERROR_STYLE, fontSize: FONT.label }}>{error}</div>}
    </div>
  );
});
