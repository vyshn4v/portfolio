import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { ResizeDirection, WindowBounds } from './types';

export const MIN_WINDOW_WIDTH = 400;
export const MIN_WINDOW_HEIGHT = 480;
export const MAX_WINDOW_WIDTH = 820;
export const MAX_WINDOW_HEIGHT = 860;

function computeDefaultBounds(): WindowBounds {
  if (typeof window === 'undefined') {
    return { x: 0, y: 0, width: 440, height: 610 };
  }

  const targetW = 440;
  const targetH = 610;
  const minW = Math.min(MIN_WINDOW_WIDTH, window.innerWidth - 32);
  const minH = Math.min(MIN_WINDOW_HEIGHT, window.innerHeight - 64);
  const width = Math.max(minW, Math.min(targetW, window.innerWidth - 32));
  const height = Math.max(minH, Math.min(targetH, window.innerHeight - 64));
  const x = Math.max(16, window.innerWidth - width - 24);
  const y = Math.max(16, window.innerHeight - height - 24);

  return { x, y, width, height };
}

/**
 * Manages desktop drag positioning, 8-way edge/corner resizing,
 * viewport clamping, and maximize/restore for the floating chat window.
 */
export function useWindowBounds(
  windowRef: React.RefObject<HTMLDivElement | null>,
  isMobile: boolean
) {
  const [bounds, setBounds] = useState<WindowBounds>(computeDefaultBounds);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const currentBoundsRef = useRef<WindowBounds>(bounds);
  const restoreBoundsRef = useRef<WindowBounds>(bounds);

  useEffect(() => {
    currentBoundsRef.current = bounds;
  }, [bounds]);

  // Keep desktop window safely inside viewport on browser resize
  useEffect(() => {
    const clampToViewport = () => {
      if (typeof window === 'undefined') return;
      setBounds((prev) => {
        const minW = Math.min(MIN_WINDOW_WIDTH, window.innerWidth - 24);
        const minH = Math.min(MIN_WINDOW_HEIGHT, window.innerHeight - 40);
        const width = Math.max(minW, Math.min(prev.width, window.innerWidth - 24));
        const height = Math.max(minH, Math.min(prev.height, window.innerHeight - 40));
        const x = Math.max(12, Math.min(window.innerWidth - width - 12, prev.x));
        const y = Math.max(12, Math.min(window.innerHeight - height - 12, prev.y));
        return { x, y, width, height };
      });
    };

    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, []);

  const handleHeaderPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (isMobile) return;
      if ((e.target as HTMLElement).closest('button, a, input, textarea')) return;
      e.preventDefault();

      const el = windowRef.current;
      if (!el) return;

      const dragTarget = e.currentTarget as HTMLElement;
      try {
        dragTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      el.classList.add('is-dragging');
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'grabbing';

      const startMouseX = e.clientX;
      const startMouseY = e.clientY;
      const startX = currentBoundsRef.current.x;
      const startY = currentBoundsRef.current.y;
      let curX = startX;
      let curY = startY;

      const onPointerMove = (moveEvent: PointerEvent) => {
        const maxX = Math.max(12, window.innerWidth - currentBoundsRef.current.width - 12);
        const maxY = Math.max(12, window.innerHeight - currentBoundsRef.current.height - 12);
        curX = Math.round(Math.max(12, Math.min(maxX, startX + (moveEvent.clientX - startMouseX))));
        curY = Math.round(Math.max(12, Math.min(maxY, startY + (moveEvent.clientY - startMouseY))));
        el.style.left = `${curX}px`;
        el.style.top = `${curY}px`;
      };

      const onPointerUp = (upEvent: PointerEvent) => {
        try {
          dragTarget.releasePointerCapture(upEvent.pointerId);
        } catch {
          // Ignore release failures
        }
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        el.classList.remove('is-dragging');
        document.body.style.userSelect = '';
        document.body.style.cursor = '';

        currentBoundsRef.current = { ...currentBoundsRef.current, x: curX, y: curY };
        setBounds((prev) => ({ ...prev, x: curX, y: curY }));
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
    },
    [isMobile, windowRef]
  );

  const handleResizeStart = useCallback(
    (e: React.PointerEvent, direction: ResizeDirection) => {
      e.preventDefault();
      e.stopPropagation();

      const el = windowRef.current;
      if (!el) return;

      const handleTarget = e.currentTarget as HTMLElement;
      try {
        handleTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      el.classList.add('is-resizing');
      document.body.style.userSelect = 'none';

      const startMouseX = e.clientX;
      const startMouseY = e.clientY;
      const { x: startX, y: startY, width: startW, height: startH } = currentBoundsRef.current;
      let curX = startX;
      let curY = startY;
      let curW = startW;
      let curH = startH;

      const minW = Math.min(MIN_WINDOW_WIDTH, window.innerWidth - 24);
      const minH = Math.min(MIN_WINDOW_HEIGHT, window.innerHeight - 24);
      const maxW = Math.min(MAX_WINDOW_WIDTH, window.innerWidth - 24);
      const maxH = Math.min(MAX_WINDOW_HEIGHT, window.innerHeight - 24);

      const onPointerMove = (moveEvent: PointerEvent) => {
        const deltaX = moveEvent.clientX - startMouseX;
        const deltaY = moveEvent.clientY - startMouseY;

        if (direction.includes('e')) {
          curW = Math.max(minW, Math.min(window.innerWidth - startX - 12, Math.min(maxW, startW + deltaX)));
        } else if (direction.includes('w')) {
          const clampedDx = Math.min(startW - minW, Math.max(Math.max(-startX + 12, startW - maxW), deltaX));
          curX = startX + clampedDx;
          curW = startW - clampedDx;
        }

        if (direction.includes('s')) {
          curH = Math.max(minH, Math.min(window.innerHeight - startY - 12, Math.min(maxH, startH + deltaY)));
        } else if (direction.includes('n')) {
          const clampedDy = Math.min(startH - minH, Math.max(Math.max(-startY + 12, startH - maxH), deltaY));
          curY = startY + clampedDy;
          curH = startH - clampedDy;
        }

        curX = Math.round(curX);
        curY = Math.round(curY);
        curW = Math.round(curW);
        curH = Math.round(curH);

        el.style.left = `${curX}px`;
        el.style.top = `${curY}px`;
        el.style.width = `${curW}px`;
        el.style.height = `${curH}px`;
      };

      const onPointerUp = (upEvent: PointerEvent) => {
        try {
          handleTarget.releasePointerCapture(upEvent.pointerId);
        } catch {
          // Ignore release failures
        }
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        el.classList.remove('is-resizing');
        document.body.style.userSelect = '';

        const nextBounds = { x: curX, y: curY, width: curW, height: curH };
        currentBoundsRef.current = nextBounds;
        setBounds(nextBounds);
        setIsMaximized(false);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
    },
    [windowRef]
  );

  const handleToggleMaximize = useCallback(() => {
    if (isMaximized) {
      setBounds(restoreBoundsRef.current);
      setIsMaximized(false);
      return;
    }

    restoreBoundsRef.current = currentBoundsRef.current;
    const width = Math.min(760, window.innerWidth - 32);
    const height = Math.min(820, window.innerHeight - 32);
    const x = Math.max(16, Math.round((window.innerWidth - width) / 2));
    const y = Math.max(16, Math.round((window.innerHeight - height) / 2));
    setBounds({ x, y, width, height });
    setIsMaximized(true);
  }, [isMaximized]);

  return {
    bounds,
    isMaximized,
    handleHeaderPointerDown,
    handleResizeStart,
    handleToggleMaximize,
  };
}
