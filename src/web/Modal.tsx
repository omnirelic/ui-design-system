// Modale générique (backdrop + carte) — utilisée pour "Nouveau QR", l'aperçu
// QR, et tout flux qui interrompt la vue courante. Ferme sur clic backdrop
// ou Échap ; le contenu (body) défile si besoin, header/footer restent fixes.
import { useEffect, useRef, type ReactNode } from "react";
import { activateModalFocus } from "./modal-focus";
import { CARD, BORDER, TXT, DIM, FONT } from "./theme";
import { shades, radius } from "../tokens";
import { Reactive } from "./Reactive";
import { IconX } from "./icons";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Largeur max du cadre (px), 380 par défaut. */
  maxWidth?: number;
  /** Étage (60 par défaut) : à relever pour s'ouvrir au-dessus d'un tiroir. */
  zIndex?: number;
  /** Où rendre le focus si l'élément qui a ouvert la fenêtre a disparu entre-temps (ex. le bouton remplacé par l'effet de l'action). */
  returnFocusTo?: () => HTMLElement | null | undefined;
};

// Dialogue modal : le focus entre dans la fenêtre, Tab y boucle, le reste de la page est inerte, Échap ferme, le focus est rendu à l'élément d'origine
// (ou à `returnFocusTo` s'il a disparu). Un champ déjà focalisé (`autoFocus`) garde le focus.
export function Modal({ open, onClose, title, children, footer, maxWidth = 380, zIndex = 60, returnFocusTo }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const returnRef = useRef(returnFocusTo); returnRef.current = returnFocusTo;
  if (!open) openerRef.current = null;
  else if (!openerRef.current && typeof document !== "undefined") openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  useEffect(() => {
    if (!open || !dialogRef.current) return;
    return activateModalFocus(dialogRef.current, { opener: openerRef.current, onEscape: () => closeRef.current(), returnTo: () => returnRef.current?.() });
  }, [open]);

  if (!open) return null;
  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex, background: shades.overlay, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} style={{ width: "100%", maxWidth, maxHeight: "85vh", display: "flex", flexDirection: "column", background: CARD, border: `1px solid ${BORDER}`, borderRadius: radius.lg + 4, boxShadow: "0 24px 60px rgba(0,0,0,.5)", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", borderBottom: `1px solid ${BORDER}`, flexShrink: 0 }}>
          <div style={{ fontSize: FONT.base, fontWeight: 800, color: TXT }}>{title}</div>
          <Reactive
            variant="icon"
            onClick={onClose}
            aria-label="Fermer"
            style={{ width: 28, height: 28, borderRadius: "50%", border: `1px solid ${BORDER}`, background: "none", color: DIM, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <IconX size={14} />
          </Reactive>
        </div>
        <div style={{ padding: "16px 18px 18px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
        {footer && <div style={{ padding: "12px 18px 18px", flexShrink: 0 }}>{footer}</div>}
      </div>
    </div>
  );
}
