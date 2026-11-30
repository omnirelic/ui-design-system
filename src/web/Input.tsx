// Champ de saisie avec préfixe, suffixe et message d'erreur — repris de ui/Input.tsx de cuisines.cm (version améliorée), couleurs sur les jetons du thème.
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { DIM2, FIELD_HEIGHT, FONT, TXT } from "./theme";
import { useFieldA11y } from "./form-field-context";
import { FIELD_BASE, FIELD_ERROR_STYLE, fieldDisabledStyle, fieldFocusStyle, useFieldFocus } from "./form-field-style";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Suffixe collé au bord du champ (groupe de boutons accolé à la saisie) : ni marge ni retrait. */
  flushSuffix?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ error, prefix, suffix, flushSuffix, style, onFocus, onBlur, id: idProp, "aria-describedby": describedByProp, ...rest }, ref) {
  const f = useFieldFocus();
  const a = useFieldA11y(idProp, error, describedByProp);
  const invalid = !!error || !!a.ctx?.errorShown;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ ...FIELD_BASE, display: "flex", alignItems: "center", overflow: "hidden", minHeight: FIELD_HEIGHT, ...fieldFocusStyle(f.focused, invalid), ...fieldDisabledStyle(rest.disabled) }}>
        {prefix && <span style={{ padding: "0 10px", color: DIM2, fontSize: FONT.caption, flexShrink: 0 }}>{prefix}</span>}
        <input
          ref={ref}
          id={a.id}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={a.describedBy}
          aria-required={a.required ? true : undefined}
          style={{ flex: 1, background: "transparent", border: "none", outline: "none", padding: "13px 14px", color: TXT, fontSize: FONT.base, fontFamily: "inherit", width: "100%", minWidth: 0, ...style }}
          onFocus={(e) => { f.onFocus(); onFocus?.(e); }}
          onBlur={(e) => { f.onBlur(); onBlur?.(e); }}
          {...rest}
        />
        {suffix && <span style={{ padding: flushSuffix ? 0 : "0 10px", color: DIM2, fontSize: FONT.caption, flexShrink: 0, alignSelf: flushSuffix ? "stretch" : undefined, display: flushSuffix ? "flex" : undefined }}>{suffix}</span>}
      </div>
      {a.ownError(error) && <div id={a.errorId} role="alert" style={{ ...FIELD_ERROR_STYLE, fontSize: FONT.label }}>{error}</div>}
    </div>
  );
});
