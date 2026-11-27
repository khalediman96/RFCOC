"use client";

import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const GAP_PX = 8;
const VIEWPORT_MARGIN = 12;
const ESTIMATED_HEIGHT = 360;

export function DatePickerPopoverPortal({
  open,
  anchorRef,
  id,
  className,
  children,
}: {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const [popoverEl, setPopoverEl] = useState<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({
    position: "fixed",
    visibility: "hidden",
    pointerEvents: "none",
  });

  const setRef = useCallback((node: HTMLDivElement | null) => {
    setPopoverEl(node);
  }, []);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      return;
    }

    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const measured = popoverEl?.offsetHeight ?? ESTIMATED_HEIGHT;
      const spaceBelow = window.innerHeight - rect.bottom - GAP_PX - VIEWPORT_MARGIN;
      const spaceAbove = rect.top - GAP_PX - VIEWPORT_MARGIN;
      const placeAbove = measured > spaceBelow && spaceAbove > spaceBelow;
      const available = placeAbove ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(220, Math.min(measured, available));

      let top = rect.bottom + GAP_PX;
      if (placeAbove) {
        top = Math.max(VIEWPORT_MARGIN, rect.top - GAP_PX - Math.min(measured, maxHeight));
      } else {
        top = Math.min(top, window.innerHeight - VIEWPORT_MARGIN - maxHeight);
      }

      const maxWidth = window.innerWidth - VIEWPORT_MARGIN * 2;
      const width = Math.min(rect.width, maxWidth);
      let left = rect.left;
      if (left + width > window.innerWidth - VIEWPORT_MARGIN) {
        left = window.innerWidth - VIEWPORT_MARGIN - width;
      }
      left = Math.max(VIEWPORT_MARGIN, left);

      setStyle({
        position: "fixed",
        top,
        left,
        width,
        maxHeight,
        overflowY: "auto",
        zIndex: 2000,
        visibility: "visible",
        pointerEvents: "auto",
      });
    };

    update();
    const raf = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    let ro: ResizeObserver | undefined;
    if (popoverEl && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(update);
      ro.observe(popoverEl);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      ro?.disconnect();
    };
  }, [open, anchorRef, popoverEl]);

  useEffect(() => {
    if (!open || !anchorRef.current) return;
    anchorRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open, anchorRef]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div ref={setRef} id={id} className={className} style={style} role="dialog" aria-modal="false">
      {children}
    </div>,
    document.body
  );
}