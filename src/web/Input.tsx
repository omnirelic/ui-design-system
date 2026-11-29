// Champ de saisie avec préfixe, suffixe et message d'erreur — repris de ui/Input.tsx de cuisines.cm (version améliorée), couleurs sur les jetons du thème.
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { DIM2, FONT, TXT } from "./theme";
import { FIELD_BASE, FIELD_ERROR_STYLE, fieldFocusStyle, useFieldFocus } from "./form-field-style";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Suffixe collé au bord du champ (groupe de boutons accolé à la saisie) : ni marge ni retrait. */
  flushSuffix?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ error, prefix, suffix, flushSuffix, style, onFocus, onBlur, ...rest }, ref) {
  const f = useFieldFocus();
  return (
    <div style={{ position: "relative" }}>
      <div style={{ ...FIELD_BASE, display: "flex", alignItems: "center", overflow: "hidden", ...fieldFocusStyle(f.focused, !!error) }}>
        {prefix && <span style={{ padding: "0 10px", color: DIM2, fontSize: FONT.caption, flexShrink: 0 }}>{prefix}</span>}
        <input
          ref={ref}
          aria-invalid={error ? true : undefined}
          style={{ flex: 1, background: "transparent", border: "none", outline: "none", padding: "13px 14px", color: TXT, fontSize: FONT.base, fontFamily: "inherit", width: "100%", minWidth: 0, ...style }}
          onFocus={(e) => { f.onFocus(); onFocus?.(e); }}
          onBlur={(e) => { f.onBlur(); onBlur?.(e); }}
          {...rest}
        />
        {suffix && <span style={{ padding: flushSuffix ? 0 : "0 10px", color: DIM2, fontSize: FONT.caption, flexShrink: 0, alignSelf: flushSuffix ? "stretch" : undefined, display: flushSuffix ? "flex" : undefined }}>{suffix}</span>}
      </div>
      {error && <div role="alert" style={{ ...FIELD_ERROR_STYLE, fontSize: FONT.caption }}>{error}</div>}
    </div>
  );
});
