// Sous-export `@omnirelic/ui-design-system/conversations` : conversations d'une entreprise (liste de fils, fil de messages, composeur, canal de réponse, panneau client, cadre à deux ou trois volets).
// Extrait de la vue Messages de cuisines.cm (rétro-compatible : mêmes formes, mêmes libellés) et de la messagerie de omnirelic/web. Aucun réseau, aucun routeur, aucune icône embarquée.
export { ThreadList } from "./conversations/ThreadList";
export type { ThreadListProps } from "./conversations/ThreadList";
export { ThreadFlow } from "./conversations/ThreadFlow";
export type { ThreadFlowProps } from "./conversations/ThreadFlow";
export { COMPOSER_MAX, Composer } from "./conversations/Composer";
export type { ComposerProps } from "./conversations/Composer";
export { ReplyViaSelect } from "./conversations/ReplyViaSelect";
export type { ReplyViaSelectProps } from "./conversations/ReplyViaSelect";
export { ClientPanel } from "./conversations/ClientPanel";
export type { ClientLink, ClientPanelProps } from "./conversations/ClientPanel";
export { ConversationsLayout } from "./conversations/ConversationsLayout";
export type { ConversationsLayoutProps } from "./conversations/ConversationsLayout";
export * from "./conversations/conversations-model";
export * from "./conversations/reply-model";
