// Sous-export `@omnirelic/ui-design-system/channels` : canaux de messagerie d'une entreprise (carte de canal, état, QR à scanner, garde-fous d'envoi).
// Extrait de la vue Canaux de omnirelic/web ; aucun réseau, aucun routeur, aucune icône embarquée : l'application fournit données, actions et icônes.
export { ChannelActions, ChannelCard, ChannelPill } from "./channels/ChannelCard";
export type { ChannelActionsProps, ChannelCardProps } from "./channels/ChannelCard";
export { PairingQr, usePairing } from "./channels/PairingQr";
export type { PairingHandle, PairingHandlers, PairingQrProps, PairingStart } from "./channels/PairingQr";
export { GuardsPanel } from "./channels/GuardsPanel";
export type { GuardsPanelProps } from "./channels/GuardsPanel";
export * from "./channels/channels-model";
export * from "./channels/pairing-model";
