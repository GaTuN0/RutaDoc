import { useRef, useState, type TouchEvent } from 'react';

/**
 * Hook para cerrar modales/drawers en pantallas táctiles deslizando hacia abajo.
 */
export function useSwipeDownClose(onClose: () => void, thresholdPx = 75) {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  const reset = () => {
    setDragOffsetY(0);
    touchStartYRef.current = null;
  };

  const swipeHandlers = {
    onTouchStart: (e: TouchEvent<HTMLElement>) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    },
    onTouchMove: (e: TouchEvent<HTMLElement>) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      setDragOffsetY(Math.max(0, currentY - touchStartYRef.current));
    },
    onTouchEnd: () => {
      if (dragOffsetY > thresholdPx) {
        reset();
        onClose();
        return;
      }
      reset();
    },
  };

  return { dragOffsetY, reset, swipeHandlers };
}
