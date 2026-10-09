"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./mobile-navigation.css";

type MobileNavigationProps = {
  label: string;
  desktopQuery: string;
  triggerClassName: string;
  dialogClassName: string;
  closeClassName: string;
  menuIcon: ReactNode;
  closeIcon: ReactNode;
  children: (close: () => void) => ReactNode;
};

export default function MobileNavigation({ label, desktopQuery, triggerClassName, dialogClassName, closeClassName, menuIcon, closeIcon, children }: MobileNavigationProps) {
  const id = useId();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => dialog.current?.close(), []);

  useEffect(() => { close(); }, [pathname, close]);

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const dismissOnDesktop = () => { if (desktop.matches) close(); };
    desktop.addEventListener("change", dismissOnDesktop);
    return () => desktop.removeEventListener("change", dismissOnDesktop);
  }, [desktopQuery, close]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  return <>
    <button type="button" className={triggerClassName} aria-label="Open navigation" aria-haspopup="dialog" aria-controls={id} aria-expanded={open} onClick={() => {
      if (!dialog.current?.open) { dialog.current?.showModal(); setOpen(true); }
    }}>{menuIcon}</button>
    <dialog ref={dialog} id={id} className={`${dialogClassName} dashboard-mobile-navigation`} aria-label={label} onClose={() => setOpen(false)} onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
      <button type="button" className={closeClassName} aria-label="Close navigation" onClick={close}>{closeIcon}</button>
      {children(close)}
    </dialog>
  </>;
}
