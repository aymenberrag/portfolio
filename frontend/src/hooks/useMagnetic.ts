import { useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

const STRENGTH = 0.35;

export function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  const onMouseMove = (e: React.MouseEvent<T>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    ref.current.style.transform = `translate(${x * STRENGTH}px, ${y * STRENGTH}px)`;
  };

  const onMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translate(0, 0)";
  };

  return { ref, onMouseMove, onMouseLeave };
}
