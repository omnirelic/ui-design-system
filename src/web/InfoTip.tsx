// Pastille d'aide à côté d'un libellé de champ : icône seule, fragment court (6 mots max), posée seulement quand elle apporte ce que l'écran ne dit pas.
// Réutilise Tooltip du DS ; le texte est aussi porté par aria-label pour les lecteurs d'écran.
import { Icon } from "./Icon";
import { Tooltip, type TooltipAlign } from "./Tooltip";

export type InfoTipProps = { content: string; align?: TooltipAlign };

export function InfoTip({ content, align = "left" }: InfoTipProps) {
  return (
    <Tooltip label={content} align={align}>
      <span role="img" aria-label={content} style={{ display: "inline-flex" }}><Icon name="status-info" size={14} color="currentColor" /></span>
    </Tooltip>
  );
}
