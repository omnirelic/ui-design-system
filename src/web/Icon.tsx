// Icône sémantique (CLP web/src/ui/Icon.tsx) : `<Icon name="res-couriers" />`, `<Icon name="action-add" size={16} />`.
// `size` 20 par défaut, `weight` "light" par défaut (convention CLP). `color` surcharge la couleur par défaut du registre ;
// sans couleur ni ton de registre, l'icône hérite de `currentColor`. Un ton de registre devient la variable du thème (`toneColor`).
// Ce composant embarque le REGISTRE COMPLET (~200 glyphes, ~500 ko) : une vitrine publique importe plutôt `Icon` ou `createIconSet` de `/icon`.
import type { IconProps as PhIconProps } from "@phosphor-icons/react";
import { ICONS } from "./icon-registry";
import { IconView } from "./IconView";

export type IconName = keyof typeof ICONS;
export type IconProps = Omit<PhIconProps, "ref"> & { name: IconName };

export function Icon({ name, ...rest }: IconProps) {
  return <IconView entry={ICONS[name]} {...rest} />;
}
