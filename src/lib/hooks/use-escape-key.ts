"use client";

import { useEffect, useRef } from "react";

/**
 * Ferme une fenêtre « maison » (modale, feuille, menu) avec la touche Échap.
 *
 * Les fenêtres ouvertes forment une pile : seule la dernière ouverte reçoit
 * Échap, pour qu'une modale ouverte par-dessus une autre se ferme seule.
 * Les dialogues Radix (`@/components/m3/ui/dialog`) gèrent déjà Échap et
 * n'ont pas besoin de ce hook.
 */
type EscapeEntry = { current: () => void };

const stack: EscapeEntry[] = [];

function handleKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
  const top = stack[stack.length - 1];
  if (!top) return;
  event.preventDefault();
  top.current();
}

export function useEscapeKey(active: boolean, onEscape: () => void) {
  const handlerRef = useRef(onEscape);

  useEffect(() => {
    handlerRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return;
    const entry: EscapeEntry = { current: () => handlerRef.current() };
    stack.push(entry);
    if (stack.length === 1) document.addEventListener("keydown", handleKeyDown);

    return () => {
      const index = stack.indexOf(entry);
      if (index !== -1) stack.splice(index, 1);
      if (stack.length === 0) document.removeEventListener("keydown", handleKeyDown);
    };
  }, [active]);
}
