// Rendu d'une icône à partir d'une entrée (glyphe Phosphor, ou glyphe + ton du thème). Partagé par l'`Icon` de la racine (nom → registre complet)
// et par l'`Icon` léger de `/icon` (glyphe fourni par l'hôte) : un seul rendu, donc des pixels identiques.
import type { Icon as PhIcon, IconProps as PhIconProps } from "@phosphor-icons/react";
import { toneColor, type PastilleTone } from "./pastille-model";

/** Glyphe seul (hérite de currentColor, thématisable) ou glyphe avec un ton du thème par défaut. */
export type IconEntry = PhIcon | { icon: PhIcon; tone: PastilleTone };
export type IconViewProps = Omit<PhIconProps, "ref"> & { entry: IconEntry };

export function IconView({ entry, size = 20, weight = "light", color, ...rest }: IconViewProps) {
  const Glyph = "icon" in entry ? entry.icon : entry;
  const defaultColor = "icon" in entry ? toneColor(entry.tone) : undefined;
  // flexShrink:0 : sans lui, un parent flex écrase le SVG (non carré, voire invisible).
  return <Glyph size={size} weight={weight} color={color ?? defaultColor} {...rest} style={{ flexShrink: 0, ...rest.style }} />;
}
