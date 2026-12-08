"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/data";
import { IconMenu, IconClose } from "./Icons";
import ThemeToggle from "./ThemeToggle";

export default function MobileNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
    const onOutside = (event: Event) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setOpen(false);
    };
    const onResize = () => {
      if (navRef.current && getComputedStyle(navRef.current).display === "none") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div className="mobile-nav" ref={navRef}>
      <button
        type="button"
        className="hamburger"
        ref={toggleRef}
        aria-label={open ? "Đóng menu" : "Mở menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <IconClose /> : <IconMenu />}
      </button>
      {open && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Điều hướng di động" ref={menuRef}>
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={isHome ? link.href : `/${link.href}`} onClick={() => setOpen(false)}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/office"
                className="mobile-office-link"
                aria-current={pathname === "/office" ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m12 3 9 5v8l-9 5-9-5V8Z" />
                  <path d="m3 8 9 5 9-5M12 13v8" />
                </svg>
                Văn phòng 3D
              </Link>
            </li>
          </ul>
          <div className="mobile-theme-row">
            <ThemeToggle />
          </div>
        </nav>
      )}
    </div>
  );
}
