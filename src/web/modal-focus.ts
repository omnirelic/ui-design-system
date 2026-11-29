import { useEffect, useState } from "react";
// Comportement d'une surface modale (tiroir, menu mobile) : le reste de la page devient inerte, le focus entre dans la surface,
// Tab / Maj+Tab y bouclent, Échap la ferme, et le focus revient à l'élément d'origine à la fermeture.
// Fonction pure du DOM (aucun état React) : un composant l'appelle dans un effet et rend la fonction de nettoyage.

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

/** Éléments atteignables au clavier dans `container`, dans l'ordre du document. */
export function focusables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => !el.closest("[inert]") && !el.hasAttribute("hidden"));
}

/** Pose ou retire `inert` par l'attribut (React 18 et 19 ne le gèrent pas pareil). */
export function setInert(el: Element, on: boolean): void {
  if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
}

export interface ModalFocusOptions {
  /** Élément qui prend le focus à l'ouverture (défaut : le premier atteignable). Le focus déjà dans la surface n'est pas volé (champ `autoFocus`). */
  initialFocus?: () => HTMLElement | null | undefined;
  onEscape?: () => void;
  /** Élément qui avait le focus avant l'ouverture, si l'appelant l'a relevé plus tôt (un `autoFocus` d'enfant le prend avant l'effet). */
  opener?: HTMLElement | null;
  /** Où rendre le focus quand l'élément d'origine a disparu de la page (bouton remplacé par l'action elle-même) ; sans lui, le focus tombe sur <body>. */
  returnTo?: () => HTMLElement | null | undefined;
  /** Éléments frères à laisser actifs (ex. le fond cliquable qui ferme le menu). */
  keep?: (el: Element) => boolean;
}

/** Active le comportement modal sur `container` ; rend le nettoyage (retire l'inertie, rend le focus). */
export function activateModalFocus(container: HTMLElement, opts: ModalFocusOptions = {}): () => void {
  const doc = container.ownerDocument;
  const opener = opts.opener ?? (doc.activeElement instanceof HTMLElement ? doc.activeElement : null);

  // Inertie : tous les frères de chaque ancêtre, jusqu'à <body>. Seuls ceux qu'on a posés sont retirés ensuite.
  const marked: Element[] = [];
  for (let node: Element | null = container; node && node.parentElement; node = node.parentElement) {
    for (const sib of Array.from(node.parentElement.children)) {
      if (sib === node || sib.hasAttribute("inert") || opts.keep?.(sib) || sib.tagName === "SCRIPT" || sib.tagName === "STYLE") continue;
      setInert(sib, true); marked.push(sib);
    }
  }

  if (!container.contains(doc.activeElement)) (opts.initialFocus?.() ?? focusables(container)[0])?.focus({ preventScroll: true });

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { if (!e.defaultPrevented) opts.onEscape?.(); return; }
    if (e.key !== "Tab") return;
    const target = e.target as Node | null;
    // Une fenêtre flottante ouverte depuis la surface (liste d'un Select, confirmation) gère son propre Tab.
    if (target && target !== doc.body && target !== doc.documentElement && !container.contains(target)) return;
    const list = focusables(container);
    if (list.length === 0) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1], at = doc.activeElement;
    if (!container.contains(at)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  };
  doc.addEventListener("keydown", onKey);

  return () => {
    doc.removeEventListener("keydown", onKey);
    marked.forEach(el => setInert(el, false));
    const a = doc.activeElement;
    if (a && a !== doc.body && !container.contains(a)) return; // le focus a déjà été posé ailleurs : on ne le reprend pas
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    else opts.returnTo?.()?.focus({ preventScroll: true });
  };
}


/** Vrai tant que la requête média correspond (faux sans `matchMedia` : rendu serveur, anciens environnements). */
export function useMediaQuery(query: string): boolean {
  const get = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}
