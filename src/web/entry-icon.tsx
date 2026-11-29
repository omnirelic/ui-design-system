// Sous-export `@omnirelic/ui-design-system/icon` : icône LÉGÈRE pour les vitrines publiques. Aucun registre embarqué :
// l'hôte fournit les glyphes Phosphor dont il a besoin (importés un à un, donc élagués par le bundler).
//   <Icon icon={Check} />                                           // glyphe direct
//   const Icon = createIconSet({ "status-check": Check, … });       // noms sémantiques, uniquement ceux de l'hôte
// La racine garde `Icon name="…"` sur le registre complet (rétro-compatible, mais ~500 ko dans un bundle).
import type { IconProps as PhIconProps } from "@phosphor-icons/react";
import { IconView, type IconEntry } from "./IconView";

export type { IconEntry } from "./IconView";
export type LeanIconProps = Omit<PhIconProps, "ref"> & { icon: IconEntry };

/** Même rendu que l'`Icon` de la racine (taille 20, trait light, flexShrink 0), glyphe fourni par l'appelant. */
export function Icon({ icon, ...rest }: LeanIconProps) {
  return <IconView entry={icon} {...rest} />;
}

/** Composant à noms sémantiques bâti sur les seuls glyphes passés ; un nom inconnu échoue bruyamment. */
export function createIconSet<const N extends string>(glyphs: Readonly<Record<N, IconEntry>>) {
  return function NamedIcon({ name, ...rest }: Omit<PhIconProps, "ref"> & { name: N }) {
    const entry = Object.hasOwn(glyphs, name) ? glyphs[name] : undefined;
    if (!entry) throw new Error(`Icône inconnue : « ${String(name)} » (jeu : ${Object.keys(glyphs).join(", ")})`);
    return <IconView entry={entry} {...rest} />;
  };
}
