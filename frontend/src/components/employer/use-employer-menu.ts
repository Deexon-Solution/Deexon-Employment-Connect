"use client";

import { useEffect, useState } from "react";

import { useDialog } from "@/hooks/use-dialog";

const DESKTOP_MENU_QUERY = "(min-width: 960px)";

/** Traps and restores focus while a menu is open and closes it on layout changes. */
export function useEmployerMenu() {
  const [isOpen, setIsOpen] = useState(false);

  function handleClose() {
    setIsOpen(false);
  }

  function handleToggle() {
    setIsOpen((wasOpen) => !wasOpen);
  }

  const menuRef = useDialog({ open: isOpen, onClose: handleClose });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const layout = window.matchMedia(DESKTOP_MENU_QUERY);
    layout.addEventListener("change", handleClose);
    return () => layout.removeEventListener("change", handleClose);
  }, [isOpen]);

  return { isOpen, menuRef, handleClose, handleToggle };
}
