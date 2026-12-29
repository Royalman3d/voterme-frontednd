"use client";

import { HeaderBar } from "./components/header/HeaderBar";
import { MobileMenu } from "./components/header/MobileMenu";
import { useHeader } from "./components/header/useHeader";

export function Header() {
  const { scrolled, menuOpen, prefersReduced, menuRef, toggleMenu, closeMenu } =
    useHeader();

  return (
    <>
      <HeaderBar
        scrolled={scrolled}
        menuOpen={menuOpen}
        prefersReduced={prefersReduced}
        onToggleMenu={toggleMenu}
      />
      <MobileMenu
        open={menuOpen}
        menuRef={menuRef}
        prefersReduced={prefersReduced}
        onClose={closeMenu}
      />
    </>
  );
}
