# @omnirelic/ui-design-system

Identité visuelle omnirelic — tokens (couleurs, espacement, typographie) +
composants React primitifs (web aujourd'hui, React Native demain)
consommés par tous les providers du réseau. Fondation de
`@omnirelic/components`, pas un remplacement.

## Installation

```bash
npm install @omnirelic/ui-design-system
```

## Usage

```ts
import { theme } from '@omnirelic/ui-design-system/tokens';
import { QrCard } from '@omnirelic/ui-design-system';
```

## Développement

```bash
pnpm install
pnpm run build
```

## Pastille et PhoneInput

- `Pastille` : compteur, statut, donnée, filtre, point. Tons sémantiques (`success`, `warning`, `danger`, `info`, `neutral`) fixes pour tout le réseau ; le ton `brand` suit `--o-accent`. `statusTone(statut)` donne le ton d'un statut de commande, de paiement ou de stock du réseau (libellés : `STEP_LABEL` de `@omnirelic/components`). Un compteur à 0 ou absent ne s'affiche pas.
- `PhoneInput` : pays + numéro national, valeur émise en E.164, validation par pays (`libphonenumber-js`, dépendance du consommateur) ; à importer depuis `@omnirelic/ui-design-system/phone`, absent de la racine. `parseStoredPhone` relit un ancien numéro sans indicatif comme celui du pays par défaut (Cameroun).
- `PhoneField` (aussi `/phone`) : le champ numéro de Chez la Petite repris tel quel — pays + saisie brute tenus par le parent (`country`, `value`, `onCountry`, `onChange`, `onBlur`, `invalid`, `autoFocus`, `errorId`), 25 pays, drapeaux SVG intégrés, liste ouverte vers le haut. `resolvePhone(pays, saisie)` donne l'E.164 (`null` si invalide ; Cameroun strict 6XXXXXXXX, un `+` ou `00` collé change le pays). Sans `libphonenumber-js`. Couleurs du thème (`--o-accent`, `--o-card`…).
- Tests : `pnpm test`.

## Briques de base de Chez la Petite (lot 2)

Reprises de `web/src/ui` et `web/src/admin/ui` de CLP (gelé) : mêmes props, états, tailles et comportements ; seules les couleurs passent par les jetons du thème (`--o-*`).

- `Drawer` : panneau latéral droit (`open`, `onClose`, `title`, `crumbs`, `width` 560, `actions`, `footer`, `headerExtra`, `veil`, `outsideClose`, `bare`, `bodyRef`, `skin`), sortie animée 280 ms, fermeture par ×, Échap ou fond. Comme CLP : ni piège de focus ni rôle `dialog`.
- `Alert` (`success`, `warning`, `error`, `info`), `Spinner` (24 px, 0,7 s), squelettes `Sk`, `SkRows`, `SkTable`, `SkGrid`, `SkBar`, `Pagination` (`page`, `totalPages`, `onChange`).
- `ConfirmDialog` (modale 420 px, `danger`, `loading`, `zIndex`, `initialFocus`) ; `Modal` accepte désormais `maxWidth` (380) et `zIndex` (60).
- `CopyButton` / `CopyTextButton` (icône → coche + « Copié » 1,8 s), `useCopied`, `writeClipboard` (repli `execCommand`).
- `Icon` + `ICONS` : registre sémantique `res-`, `action-`, `status-`, `step-`, `ui-`, `state-`, `service-`, `loc-`, `kind-`, `nav-`, `pay-`, glyphes Phosphor (dépendance `@phosphor-icons/react` 2.1.10, un import par icône). Les couleurs en dur de CLP deviennent des tons du thème ; familles propres à l'admin ou au métier CLP non reprises.
- Styles posés une fois dans `<head>` au chargement (`omni-controls`, `omni-spin`, `omni-sk`).

## Tableau et menu déroulant de Chez la Petite (lot 3)

Reprises de `web/src/admin/ui` (`DataTable.tsx`, `Pager.tsx`, `EmptyState.tsx`, `lib/usePagination.ts`) et `web/src/ui/Select.tsx` de CLP (gelé) : mêmes classes, mesures et clavier ; couleurs en jetons `--o-*`. CLP n'a ni tri, ni sélection par cases, ni en-tête collant, ni filtres de colonne : ils ne sont pas inventés ici.

- `DataTable` (`columns`, `rows`, `rowKey`, `onRowClick`, `selectedKey`, `isHighlighted`, `renderExpanded`, `pageSize`, `resetKey`, `emptyTitle`, `emptyHint`) : grille en sous-grille, une carte arrondie par ligne (8 px, 0,625 / 0,875 rem), en-têtes 12 px en capitales espacées, planchers 112 px (`fr`) et 160 px (`auto`) avec défilement horizontal, cartes empilées sous 640 px, ligne cliquable au clavier (Entrée, Espace).
- `Pager` + `usePagination` + `PAGE_SIZES` (10, 25, 50, 100) : « 1–10 sur 30 », fenêtre 1 … n-1 n n+1 … N, choix « n / page ». Distinct de `Pagination` (simple).
- `EmptyState` (`icon`, `title`, `hint`, `action`).
- `Select` : portail en `position: fixed`, ouverture vers le haut si la place manque, flèches, Début, Fin, Entrée, Échap, focus rendu au déclencheur, recherche sans accent ni casse (`searchable`), variante icône, `bare`, `uiSize` sm / md, `height`, `width`. Ajouts omnirelic, absents de CLP et sans effet quand omis : `placeholder`, `searchPlaceholder`, `SelectOption.pinned`.
- `SearchableSelect` : **déprécié**, API d'origine conservée (`value` nullable, `sub`, `pinnedOption`), rendu par `Select searchable` : le comportement est désormais celui de CLP. Migrer vers `Select`.
- Styles posés une fois dans `<head>` (`omni-dt`, `omni-select`) ; `omni-controls` gagne la variante `seg`.

## État dans l'URL et cache de ressources

Repris tel quel de `web/src/admin/lib` de Chez la Petite (noms, signatures, comportements ; tests miroir dans `test/`).

- `@omnirelic/ui-design-system/query-params` : `useQueryParam(key)`, `useSetQueryParams()`, `useQueryParamItem(key, items, getId, legacyIds?)`, `withQueryParam(prev, key, value)`. Les autres paramètres de l'URL sont toujours conservés (jamais de `setSearchParams` qui écrase) ; un identifiant inconnu donne `null`. Branché sur `react-router-dom` (peerDependency optionnelle, >= 6).
- `@omnirelic/ui-design-system/state` : sans routeur. `createQueryParamHooks(adaptateur)` fabrique les trois mêmes hooks à partir de `() => [URLSearchParams, (prev => next) => void]` (adaptateur de test, autre routeur). Cache « stale-while-revalidate » : `swrJson` (copie locale puis réponse fraîche, requêtes identiques partagées, `ttlMs`, `quietStatuses`), `readSwr`/`writeSwr`/`setSwrScope`/`clearSwrCache` (IndexedDB cloisonné par utilisateur, repli mémoire, 7 jours), `registerResource`/`invalidateAdminResource`/`invalidateAfterWrite`/`isRelatedWrite` (une écriture relit les ressources liées), `useAdminResource`/`useAdminData`/`useSeededForm`, `liveResourceFor` (règles de CLP, remplaçables par `setLiveResourceRules`).
- Branchements propres à l'application, injectés au démarrage (CLP les câble en dur) : `setAdminFetch(createAdminFetch({ pushError, reportNetworkSuccess, reportNetworkFailure, fetch }))` pour le toast d'erreur, la connectivité et le transport ; `setAdminChangesHook(hook)` pour l'abonnement temps réel. Sans injection : `fetch` simple, aucun toast, aucun abonnement.
- Non repris : `useAdminChanges` réel (socket, `connectRealtime`, filet `useSafetyRefresh`), `error-bus`, `connectivity`.

## Graphe d'entités de Chez la Petite (lot 5, moteur)

Repris de `web/src/admin/shell/entity-graph.ts` de CLP (gelé) et de ses deux règles (`entity-graph.test.ts`, `entity-links.rules.test.ts`). Sous-chemin `@omnirelic/ui-design-system/entity-graph`, sans React.

- Une entité (commande, client, livreur…) s'ouvre dans UNE vue par UN paramètre d'URL ; une relation se lit dans les deux sens ; un lien profond se fabrique par `entityPath(kind, id, extra?)`, jamais à la main. Les liens vers une entité sont un composant (`EntityRef`, lot suivant), pas une chaîne.
- Le moteur n'a aucune entité en dur : l'application injecte les siennes. `createEntityGraph({ defs, relations, viewPath })` rend `{ kinds, entityPath, linksFrom, isEntityKind }`. `defs` : `label`, `view`, `param` (null = vue seule), `fixed` (onglet interne), `pathId` (page pleine `/…/:id`), `idIs`, `person`, `photo`, `icon`, `intermediateIcon`. `viewPath(view)` donne le chemin avec son préfixe (CLP : `/admin/${VIEW_TO_PATH[view]}`).
- `checkEntityGraph(graph, { reservedParams?, root? })` : le test de cohérence de CLP, réutilisable. Rend les violations (vue inconnue, collision vue + paramètre, paramètre réservé, relation inconnue / à soi-même / en double, entité orpheline ou inaccessible, relation illisible dans un sens) ; l'application attend `[]`.
- `findHandWrittenEntityLinks(graph, [{ path, source }], allowed?)` : la règle « zéro URL d'entité à la main » (aucun `?order=` ou `&client=` hors du graphe, de ses tests et des chemins `allowed`), sans baseline. Aides : `entityParams`, `handWrittenEntityLink`, `codeLines`.
- Référence : `test/fixtures/clp-entities.ts` transcrit les 23 entités, les 40 relations, `VIEW_TO_PATH` et `clientEntityKey` de CLP, et les tests de CLP y sont rejoués. Ce jeu n'est pas dans le paquet : cuisines.cm fournit le sien.
- Écarts : `view` est une chaîne libre (CLP : le type `View` de son registre) ; `icon` et `intermediateIcon` vivent dans la définition (CLP : `THING_ICON` de `pastille-model.ts`) ; `clientEntityKey` (téléphone camerounais) est propre à CLP : dans la référence seulement ; le document généré `admin-navigation-graphe.html` n'est pas repris.

## EntityRef et pastille d'entité de Chez la Petite (lot 5, composants)

Repris de `web/src/admin/ui/entity/` (`EntityRef`, `RefParts`, `HoverCard`) et `web/src/admin/ui/pastille/` (capsule, disque de tête, modèle de segments) de CLP (gelé). Sous-chemin `@omnirelic/ui-design-system/entity` ; dépendances : `react-router-dom` (liens, peer optionnelle comme `/query-params`) et `@floating-ui/react` 0.27.20 (dépendance épinglée, la carte au survol). Le moteur du graphe est dans `/entity-graph`.

- `<EntityRefProvider value={{ graph, formatMoney?, openHere? }}>` : l'application injecte son graphe (`createEntityGraph`), le formatage d'un montant de segment (défaut : XAF entier, « 1 550 XAF ») et l'ouverture sur place (`openHere(kind, id)` rend la fonction d'ouverture ou `undefined` ; CLP : le plat dans Commandes s'ouvre dans le tiroir).
- `EntityRef` (`kind`, `id`, `label`, `sub`, `subTone`, `dot`, `avatar`, `swatch`, `lead`, `variant`, `badge`, `extra`, `onOpen`, `linkless`, `noMenu`, `intermediate`, `quiet`, `qty`, `variation`, `stock`) : formes `num`, `point`, `compact`, `chip` (défaut), `row`, `card`, `detail`. Le lien est `graph.entityPath(kind, id)`, le menu au survol propose « Ouvrir : … » et « Copier le nom », le nom d'une personne (`person`) est en casse de titre.
- `entityRefFor(kind, defaults?)` remplace les `export const VehicleRef = …` de CLP. Les composants dérivés de CLP qui portent des données de la commande, du client, du livreur ou du panier (`OrderRef`, `ClientRef`, `CourierRef`, `BagRef`, `TransactionRef`, `DraftRef`…) restent à l'application : ils s'écrivent autour d'`EntityRef` avec ses coques (`RefChipShell`, `RefNumShell`, `RefRowShell`, `RefCardShell`, `RefDetailShell`, `RefMenu`, `RefLink`).
- Pastille : `PastilleCapsule` (formes `pill`, `compact`, `point` ; `qualifier`, `gold`, `prefix`, `dim`), `PastilleBox` (paliers de compacité 520, 460, 400, 270, 190 px par requêtes de conteneur), `LeadDisc`, `Segments`, `QualifierSegment`, `VariationChip`, `StockBadge`, `arrangeSegments` (grammaire Libellé | État | Valeur | Quand, quatre segments au plus), `entityChipModel`, `leadFor` (lit `person`, `photo`, `icon`, `intermediateIcon` de la définition), `legibleColor`. `HoverCard` (niveau `Z_CARD` 1400).
- Couleurs : jetons `--o-*` uniquement (méta-spec `test/entity-tokens.rules.test.ts` : ni hexadécimal, ni emoji dans ces fichiers) ; classes `clp-` devenues `omni-`.
- Non repris : pastilles jumelées et empilées (`GluedPastilles`, `StackedPastilles`), `PastilleRow`, `QUALIFIERS`, `ClientIdentity`, pastille du livreur, fiches rapides (`QuickCard`, `CourierCard`, `ClientQuickCard`, `OrderQuickCard`, `DraftCard`), (`PhoneRef`, `MaskedPhone`, `AddressRef` : repris au lot 7). Le reste est à porter avec le lot des cartes commande et de la fiche contact.
- Écarts connus : `res-intermediate` (icône maison de CLP) absente du registre : la référence prend `action-produce` ; l'infobulle en écho « Ouvrir : … » du menu (`ActionButton`, `CopyButton` de CLP) n'est pas reprise ; la teinte « violet » du badge prend le ton `info` ; le fond du menu est la carte du thème, sans le gris légèrement plus clair de CLP.

## Numéro masqué, recherche et montants de Chez la Petite (lot 7)

Repris de `web/src/admin/lib` (`mask-phone`, `format-phone`, `phone-search`, `phone-reveal`, `phone-actions`, `amounts-visibility`, `orders-amounts`, `mask-amounts`, `order-place`), `web/src/admin/ui/entity` (`MaskedPhone`, `PhoneRef`, `AddressRef`), `web/src/ui` (`flags/CountryFlag`, `Tooltip`) et `web/src/admin/{item,whatsapp}` (recherche stricte) de CLP (gelé). Règle « zéro numéro en clair » de CLP (web#1599/#1631) reprise sans l'affaiblir : un numéro s'affiche masqué (« ORANGE 11 »), seul le superadmin le voit au survol, chaque lecture est journalisée par le serveur. Trois sous-chemins :

- `/masked-phone` (indépendant de libphonenumber, donc de `/phone`) : `MaskedPhone` (drapeau, opérateur, 2 derniers chiffres ; `flag`, `profileId`, `identifierId`), `PhoneRef` (pastille qui ouvre le fil : `onOpen` injecté, du texte sans lui), `CountryFlag` (13 drapeaux dessinés, le Cameroun, un globe pour le reste), `FloatingTooltip` (Floating UI), `maskedPhoneParts` / `maskPhoneText` / `isMaskedPhoneText` / `formatPhoneGrouped`, les 60 pays du bureau (`DESK_COUNTRIES`, `parseDeskPhone`, `searchDeskCountries`, `buildDeskPhone`), `conversationPhoneKey`, `phoneRank` / `canRevealPhone` / `phoneActions`, la révélation par rôle (`createPhoneReveal({ transport })` + `PhoneRevealProvider` ; défaut : rien ne se révèle), la recherche par numéro (`phoneSearchTermDigits`, `isShortPhoneTerm`, `PhoneSearchProvider`, `usePhoneMatch`, `PhoneSearchNotice`).
- `/search` : recherche stricte (`normalizeSearch`, `filterByWords`, `searchKeywordIndex`, `mergeSearchResults`, `needsServerSearch`) : sous-chaînes, accents et casse ignorés, aucune tolérance de faute ; index `libellé + mots-clés` (base de la palette ⌘K, lot 9).
- `/amounts` : `createAmountsVisibility({ storageKey })` (bouton « Afficher les montants » : un état pour toute l'application, mémorisé sur l'appareil, éteint par défaut ; clé par défaut `omni_admin_show_amounts`, CLP : `clp_admin_show_amounts`), `ordersAmountsAccess`, `maskAmounts`.
- `/entity` gagne `AddressRef` (lieu | distance | frais | durée ; devis branché par `AddressQuoteProvider`), `orderPlaceText`, `formatKm`, `quoteTarget`, `OUT_OF_ZONE`.
- Tests : `test/masked-phone-parity.test.ts` rejoue le paquet contre les sorties du code de CLP (`test/golden/`, générateur dans `generate-clp-golden-lot7.ts.txt`) ; le kit d'omnirelic (`engine/packages/kit`, 0.1.0-alpha.24) rejoue les mêmes valeurs. Aucun numéro réel : tous sont fabriqués. Méta-spec `test/masked-phone-tokens.rules.test.ts` : jetons de thème seulement, aucun lien `tel:` ni `wa.me`, seul le module de révélation formate un numéro lisible.
- Écarts connus : le bouton de `PhoneRef` porte `aria-label` et non `title="Ouvrir la conversation"` (infobulle en écho du mot « Conversation » visible, interdite par la règle d'interface) ; MTN prend l'accent du thème et ORANGE l'avertissement (CLP : jaune et orange en dur) ; contour des drapeaux = bordure du thème ; le Cameroun passe par le même rendu que les autres drapeaux (identifiant de masque `omni-flag-237`) ; `useSettings().admin_phone_flag` de CLP devient la propriété `flag` ; la révélation et la recherche par numéro passent par un transport injecté (CLP : `adminFetch`, chemin `/api/support/profiles/<id>/phone-reveal` par défaut).
- Non repris : le serveur (`maskPhoneFields`, `checkPhoneSearch`, limiteur : dans le kit), `OrderAddressRef` (dérivé de la commande, à l'application), `useDeskRoadQuote` (réseau de CLP), `PhoneAccessHost` et la demande d'accès temporaire (fiche contact, lot 10), les méta-specs `masked-phone-text` / `phone-text` (elles scannent le code de l'application, pas celui du paquet), palette ⌘K et `SearchTrigger` (lot 9).

## Images, preuves et notes vocales de Chez la Petite (lot 8)

Repris de `web/src/admin/ui` (`ImageViewer`, `ImageThumb`, `ImageGallery`, `PhotoLink`, `ProofField`, `Controls.PhotoThumb`), `web/src/ui` (`file-drop`, `FileInput`, `Thumbnail`, `MediaFit`, `VoiceTextInput`, `VoiceRecordingBar`), `web/design-system/components/VoicePlayer`, `web/src/chat` (`ChatAudio`, `chat-voice`, `chat-wave`, `chat-image`), `web/src/lib` (`cdn`, `photo-upload`, `upload-image`, `voice-upload`), `web/src/admin/lib` (`cloudinary`, `use-proof-upload`) et `web/src/tracking/proof-file` de CLP (gelé). Trois sous-chemins ; le **transport d'envoi est injecté**, le paquet ne contient ni clé, ni variable d'environnement, ni adresse d'application.

- `/images` (sans routeur) : `ImageViewer` (plein écran : zoom 1 / 1,5 / 2 / 3 par boutons, clic sur l'image et touches `+ - 0` ; navigation par boutons, flèches et balayage de 50 px ; voisines préchargées ; « Télécharger » = l'original en pièce jointe ; « Ouvrir l'original » ; focus piégé puis rendu à la vignette ; Échap ; squelette puis « Photo indisponible » avec lien), `ImageThumb`, `PhotoThumb`, `Thumbnail`, `MediaFit`, `FileInput` + `attachFileDrop` / `matchesAccept` / `acceptedFiles` / `feedInput` (glisser-déposer et collage Ctrl/⌘ V sur un `<input type="file">` caché ; le collage fait dans une zone marquée `data-agent-chat` n'alimente jamais un champ), adresses (`mediaViewUrl` 1 600 px, `mediaDownloadUrl`, `sortGallery`, `cdnUrl`, `cdnUrlWatermarked`), `checkProofFile` / `MAX_PROOF_BYTES` (image, 10 Mo), réduction (`compressImage`, `scaledSize`, `compressedName`, `photoToJpegBase64`, `photoSize`), `useProofUpload(upload, initialUrl)`.
- Transport : un `UploadTransport` est une fonction `(fichier, { signal, onProgress }) => Promise<url>`. Fournis : `uploadToCloudinaryWithProgress` / `cloudinaryTransport({ cloudName, uploadPreset })` (progression 0 à 1, annulation, erreurs `UploadError` : `not_configured`, `aborted`, `network`, `rejected`) et `createCloudinaryUploader({ cloudName, uploadPreset, fetch? })` (`image(file)` et `voice(blob)` rendent l'URL ou `null`, jamais d'exception ; la voix part en `voice.webm` par la ressource « video »). Le cloud et le preset viennent de l'appelant ; sans eux : `not_configured` / `null`, sans requête.
- `/image-gallery` (`react-router-dom`, peer optionnelle) : `ImageGallery` (la photo ouverte est dans l'URL, `?photo=<id>` ; ouvrir ajoute une entrée d'historique, changer de photo ou fermer la remplacent ; hors routeur, les enfants s'affichent sans visualiseur), `PhotoLink` (agrandit sur place, jamais dans un onglet), `ProofField` (vide, envoi, photo prête, erreur ; toute la zone reçoit un dépôt ou un collage).
- `/voice` : `VoiceTextInput` (note + micro : enregistrement, pause, reprise, annulation, envoi par `onUpload`, relecture, suppression), `VoiceRecordingBar`, `VoicePlayer` (`compact`, `light`), `VoiceMessage` (ex-`ChatAudio` : onde, ± 5 s au clavier, durée restante ; avatars injectés), `startRecording`, `formatDuration`, `pickMime` (webm/opus, mp4, webm, ogg/opus), `waveBars`, `seekRatio`, `isUsableRecording`. Formats et bornes de CLP : aucune durée maximale ; une note de moins de 0,5 s ou vide n'est pas envoyée ; `VoiceTextInput` étiquette le blob `audio/webm` quelle que soit la sortie du navigateur ; permissions : micro refusé = « Accès micro refusé. Autorisez le microphone. », absent = « Micro indisponible sur ce navigateur. ».
- Tests : `test/images-parity.test.ts` rejoue le paquet contre le VRAI code de CLP (`test/golden/clp-*.json`, générateur `generate-clp-golden-lot8.ts.txt` : adresses 19 × 7 tailles, 195 couples fichier/règle `accept`, 90 couples type/taille, durées, codecs, ondes) ; tests miroir de ceux de CLP (`image-viewer`, `photo-link`, `file-drop`, `thumbnail`, `proof-file`, `upload-progress`) ; tests écrits d'après le code de CLP, qui n'en a pas (`proof-field`, `voice`, `upload-compress`, `image-gallery-history`) ; méta-spec `test/media-tokens.rules.test.ts` (jetons de thème seulement, seul `upload.ts` parle au réseau, ni clé ni marque, aucun `title` en écho). Aucune photo ni voix réelle, aucun envoi réseau.
- Écarts connus : le `title` en écho d'`ImageThumb` (« Agrandir la photo ») et de `PhotoThumb` est retiré ; les boutons icône (visualiseur, corbeille de `ProofField`) portent `title` + `aria-label` au lieu de l'infobulle flottante de CLP ; `Modal fullscreen` de CLP est intégré au visualiseur (le `Modal` du paquet n'a pas ce mode) ; le visualiseur reste sombre dans tous les thèmes (noir et blanc par `color-mix`, accent du thème pour le lien) ; `cdnUrlWatermarked` et `MediaFit` reçoivent le filigrane (texte, couleur) au lieu de « CHEZ LA PETITE » en dur, le cache disque de développement de `cdnUrl` n'est pas repris ; `ChatAudio` devient `VoiceMessage` (classes `omni-vn*`, avatars injectés) ; les boutons vocaux portent `type="button"` (CLP : bouton par défaut, qui enverrait un formulaire parent) ; le rouge de l'enregistreur est le ton « danger », le fond sombre la carte du thème, le brun du message envoyé le fond du thème ; les trois envois de CLP à URL ou `null` (`uploadProofImage`, `uploadImage`, `uploadVoiceBlob`) sont un seul `createCloudinaryUploader`, qui renvoie `null` sans cloud ni preset (CLP : `uploadProofImage` postait vers un cloud « undefined »).
- Non repris : `ImageEditor` (éditeur : à reprendre sur demande), `OrderProofDrawer`, `PhotoProofModal`, `image-proof*`, `proof-photo`, `payment-proof-note`, `needsProofReview`, `CashProof*` (dépendent de la commande, du fil de conversation ou de l'engine : à l'application), `AudioBubble` (une ligne autour de `VoicePlayer`), `uploadImageWithState` (trois lignes d'état : `useProofUpload` le remplace), `moveCloudinaryAssetToBin` et `isAcceptableProofUrl` (serveur de CLP : clés Cloudinary, hôte `res.cloudinary.com`, à porter dans le kit si omnirelic reprend la règle).

## Coque d'admin et palette ⌘K de Chez la Petite (lot 9)

Repris de `web/src/admin/shell` (`registry.ts`, `hubs.ts`, `hub-groups.ts`, `navGroups.ts`, `breadcrumbs.ts`, `routes.ts`, `HubTabs`, `HubRail`, `AdminTopbar`), `web/src/admin/AdminSidebar.tsx`, `CommandPalette.tsx`, `web/src/admin/ui` (`Breadcrumbs`, `PageHeader`, `PageShell`, `SectionRail`, `Layout`, `SearchTrigger`, `FontScaleControl`, `NightMoon`), `lib/prefs.tsx`, `lib/role-views.ts` et du rendu d'`AdminPage.tsx`. Le MOTEUR est dans le paquet ; les DONNÉES (vues, hubs, ressources, rôles, anciennes URL, réglages et fonctions indexés) sont fournies par l'application : le jeu de CLP sert de fixture de test (`test/fixtures/clp-admin.ts`, exporté du vrai code, non livré).

- `/admin-shell` (sans routeur) : `createAdminRegistry({ views, hubs, resources, groupOrder, legacyPaths, legacyIdPrefixes, idPages, entityLabels })` déduit `VIEW_TO_PATH`, `PATH_TO_VIEW`, `VIEW_LABEL`, `VIEW_TAB_LABEL`, `NAV_GROUP_MAP`, `RESOURCE_VIEWS`, `ROLE_VIEWS`, `HUB_OF_VIEW` et fournit `buildNavGroups({ canSee, gateOk, badges })`, `sidebarEntries`, `hubRank`, `hubTabEntries`, `railOfView`, `viewFromPathname`, `locate`, `crumbsFor`, `resolveLegacyPath`, `viewsFromPermissions`, `viewsFromHardcodedRoles`. `checkAdminRegistry(registre)` rejoue sur les données de l'application les invariants des tests de CLP (identifiants et chemins uniques, slugs ASCII, ressources déclarées, vue sans ressource = gate, hubs cohérents, anciennes URL valides, pas de boucle). `legacyRedirectUrl`. Palette : `buildPaletteEntries`, `rankPalette`, `paletteScore`, `paletteNorm`, `AdminCommandPalette` (⌘K / Ctrl+K, recherche stricte, flèches, Entrée, Échap), `AdminSearchTrigger`. Composants : `AdminSidebar` (+ `SidebarIdentity`), `AdminHubTabs`, `AdminHubRail`, `AdminBreadcrumbs`, `PageBreadcrumbs` (masqués par défaut comme chez CLP : `visible`), `AdminPageHeader`, `AdminPageShell`, `SectionRail` + `createRailSectionHook`, `FormGrid`, `Stack`, `Row`, `Section`, `AdminTopbar` (+ `FontScaleControl`, `NightBadge`), `AdminLayout`, `AdminViewHost` (hôte de la vue, chargée à la demande), `AdminPrefsProvider` / `useAdminPrefs` / `useViewImmersion` (taille du texte A- · A · A+ · A++, échelle automatique, menu replié ; clés préfixées : `storagePrefix`, défaut `omni_admin`, CLP : `clp_admin`), `useAdminNightTheme`.
- `/admin-shell-router` (`react-router-dom`, peer optionnelle) : `AdminRouterLinks`, `ViewBreadcrumbs`, `useAdminLocation`, `useLegacyRedirect`. `/query-params` gagne `useRailSection(param, items)` (la section ouverte est dans l'URL, la première n'écrit rien).
- Tests : `test/admin-registry-parity.test.ts` rejoue le moteur contre le VRAI code de CLP (`test/golden/clp-admin-shell.json`, générateur `generate-clp-golden-lot9.ts.txt` : plus de 80 menus jeu de vues × rôle × compteurs, hub × vue × jeu de vues pour les onglets et le sélecteur, miettes de toutes les vues, 80 chemins, anciennes URL, permissions, score de la palette pour 35 requêtes × toutes les entrées) ; tests miroir de CLP (`registry`, `routes`, `hubs`, `breadcrumbs`, `HubRail`, `AdminViews-crumbs`, `CommandPalette`, `prefs-*`, `NightMoon`) ; tests écrits pour ce que CLP ne teste pas (menu de gauche, onglets, rail, barre du haut, mise en page, redirection) ; méta-spec `test/admin-shell.rules.test.ts` (jetons seulement, moteur sans donnée de CLP, aucun réseau, stockage réservé aux préférences, routeur à part, un seul `title`).
- Écarts : (1) `/admin/constructor` ou `/admin/toString` donnent une FONCTION chez CLP (tables avec prototype) et plantent l'admin ; le moteur utilise des tables sans prototype, la redirection et la vue valent `null`. (2) Le thème de nuit de CLP réécrit les dorés en blanc par sélecteurs d'attribut sur des couleurs en dur : ici `html.omni-admin-night` bascule l'accent du thème vers un blanc (les couleurs sont des jetons). (3) Couleurs en jetons (`#111111` du menu = fond secondaire, `#EF4444` de la pastille = `danger`). (4) Les champs de la palette et le sélecteur de groupe utilisent `Select` et le style de champ du paquet ; la règle `.admin-filter-bar > .clp-input` (champ qui prend la place) n'est pas reprise. (5) `sendKey` des préférences (composer de messages) n'est pas repris.
- Non repris : `AdminViews.tsx` (liste des vues propre à l'application : le moteur fournit `AdminViewHost`), `AdminLogin`, `CurrencySwitch`, `GodEmblem` (identité superadmin : passée en `identity`), `StatGrid`, `Notice`, `ContextMenu`, `Money`, les outils de la barre propres à CLP (notifications, paiements en attente), `useAdminNight` (signal « cuisine fermée »).

## Catalogue

`@omnirelic/ui-design-system/catalog` exporte `CATALOG` : tokens introspectés et composants web avec leurs états, une entrée par export public (racine, `/phone`, `/state`, `/query-params`, `/entity-graph`, `/entity`, `/masked-phone`, `/search`, `/amounts`, `/images`, `/image-gallery` et `/voice`) ou une exclusion motivée. `test/catalog-rules.test.ts` échoue si un export n'a ni l'un ni l'autre ; signatures et version sont générées au build (`scripts/generate-catalog-meta.mjs`).

## Pairs (peerDependencies)

- Web : `react` et `react-qr-code` (la racine exporte `QrCard`). `libphonenumber-js` seulement pour `/phone`, `react-router-dom` seulement pour `/query-params`, `/entity`, `/image-gallery` et `/admin-shell-router`.
- Natif (`/native`) : `react-native`, `react-native-svg`, `expo-camera`, `expo-linear-gradient`, `phosphor-react-native` sont à installer par l'app mobile ; ils ne sont **pas** déclarés en peerDependencies. GitHub Packages retire `peerDependenciesMeta` du registre : un peer natif, même marqué optionnel, fait échouer `npm install` (ERESOLVE) dans une app web.

## Thèmes d'espace (`THEMES`, `themeCss`, `themeVars`)

Un thème est un jeu de valeurs pour les jetons `--o-*`, jamais un composant forké. `THEMES.cuisines` (vert, neutres de CLP). Le thème Blackwalker (noir et blanc) n'est plus ici : il vit dans `@blkwlkr/design-system`, qui se pose au-dessus de ce DS. `themeCss(THEMES.cuisines)` rend la feuille `[data-theme="cuisines"]` (+ `[data-mode="light"]`), à poser sur la racine de l'espace. Jetons ajoutés : `--o-card-elevated`, `--o-border-strong`, `--o-on-accent`, `--o-accent-end` (fin du dégradé du bouton plein), `--o-font-display`, `--o-font-body`, `--o-radius-lg`. Sans thème, chaque jeton retombe sur la valeur d'avant : aucun changement pour les espaces existants. `Button`, `Badge` et `Text` lisent ces jetons (rayon, polices, erreur, info, focus, survol : plus aucune teinte codée en dur dans les états ; le turquoise d'avant ne reste qu'en repli sans thème). **Le DS ne charge aucune police** : l'hôte charge Manrope et Cormorant Garamond (feuille Google Fonts ou fichiers) ; sans elles, le navigateur retombe sur sa police par défaut. En noir et blanc, le succès est blanc et l'info grise ; avertissement et erreur gardent leur teinte (assombrie en clair pour atteindre 4,5:1), toujours avec libellé ou icône. Secondaire discret (`dim2`) BW : `#8c8c8c` sombre, `#6b6b6b` clair (AA). Le bouton plein du DS ne « respire » plus ; `Reactive variant="primary"` garde le souffle (CTA marketing) sous `prefers-reduced-motion: no-preference` et `breathe={false}` le coupe.

![Thèmes au repos, Manrope et Cormorant chargées](docs/screenshots/lot1-themes.png)

![Focus du bouton plein, survol contour et icône](docs/screenshots/lot1-etats.png)

## Champs et tuiles de l'admin (`Input`, `Textarea`, `FormField`, `Switch`, `RadioGroup`, `StatGrid`)

Repris de la version améliorée de cuisines.cm (`ui/Input`, `ui/Textarea`, `ui/FormField`, `design-system/Switch`, `admin/ui/RadioGroup`, `admin/ui/StatGrid`), couleurs sur les jetons du thème. Une seule convention de focus (bordure d'accent + halo, rouge si erreur). Pas de pastille d'aide dans `FormField` (interface sobre). `Textarea` n'a pas encore la couche `backdrop` du composer de messagerie : reprise avec les conversations. Déjà dans le DS depuis les lots CLP : Drawer, DataTable, Pager, Select, Alert, ConfirmDialog, Skeleton, EmptyState et la coque d'admin (`/admin-shell`).

![Champs sous blackwalker (sombre, clair) et cuisines](docs/screenshots/lot2-champs.png)

Accessibilité et fidélité (correctifs de relecture) : `FormField` relie son libellé au champ (`useId`, `htmlFor`, `aria-describedby` vers l'aide et l'erreur, `aria-required`) pour `Input`, `Textarea`, `Switch` et `RadioGroup` (`aria-labelledby`). `hint` (texte sous le champ) et `tip` (pastille `InfoTip`, 6 mots max, sur le `Tooltip` du DS) sont restaurés. Une erreur ne s'affiche qu'une fois : sous un `FormField`, c'est lui qui la montre. Erreurs, libellés et précisions de tuile à 12 px, valeur de tuile à 21 px en chiffres alignés. Bord de champ, piste éteinte du `Switch` et rond du `RadioGroup` sur `--o-border-strong`, éclairci pour atteindre 3:1 (écart voulu avec bw.css et cuisines.cm). Champ désactivé estompé, cibles tactiles 44 px (zone étendue du `Switch`, hauteur mini des radios sur mobile), tuile sur `--o-bg2`. Lueur du `Switch` allumé identique à cuisines.cm (`packages/design-system/src/Switch.tsx` : `0 0 10px -1px` à 55 % de l'accent), pastille en dégradé `#fdfdfd` vers `#dcdcdc` comme l'original.

## Icône légère (`/icon`) pour les vitrines publiques

`Icon name="…"` de la racine embarque le registre complet (~200 glyphes Phosphor, ~520 ko minifiés) : à garder pour les admins. Une vitrine publique importe l'icône légère, où l'hôte fournit les glyphes (élagués par le bundler, `sideEffects: false`) :

```tsx
import { Icon, createIconSet } from '@omnirelic/ui-design-system/icon';
import { Check, Plus } from '@phosphor-icons/react';

<Icon icon={Check} size={18} />                                   // glyphe direct
const Icons = createIconSet({ 'status-check': Check, 'action-add': Plus });
<Icons name="status-check" weight="bold" />                       // noms sémantiques, uniquement ceux de l'hôte
```

Même rendu que la racine (taille 20, trait `light`, `flexShrink: 0`, ton de registre via `{ icon, tone }`). Un nom hors du jeu lève une erreur. Mesure : `Icon` + 1 glyphe = 2,9 ko, contre 521 ko pour `Icon` de la racine ; un jeton (`semantic`) seul = 0,2 ko. `test/icon-bundle.test.ts` échoue si l'icône légère ou la racine tirent à nouveau le registre.
