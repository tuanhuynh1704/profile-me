"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/data";
import MobileNav from "./MobileNav";
import SiteNav from "./SiteNav";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        setScrollProgress((totalScroll / windowHeight) * 100);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={isHome ? "#top" : "/#top"} className="logo" aria-label={`${site.brandName} - Trang chủ`}>
          <Image
            src="/logo.webp"
            alt=""
            width={38}
            height={38}
            className="monogram"
            loading="eager"
            unoptimized
          />
          <span className="logo-name">{site.brandName}</span>
        </Link>
        <SiteNav />
        <Link
          href="/office"
          className="header-office-link"
          aria-label="Văn phòng 3D"
          aria-current={pathname === "/office" ? "page" : undefined}
          title="Văn phòng 3D"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3 9 5v8l-9 5-9-5V8Z" />
            <path d="m3 8 9 5 9-5M12 13v8" />
          </svg>
          <span className="office-link-label">Văn phòng 3D</span>
        </Link>
        <ThemeToggle />
        <Link href={isHome ? "#contact" : "/#contact"} className="header-cta">
          Liên hệ
        </Link>
        <MobileNav />
      </div>
      <div
        className="scroll-progress-bar"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />
    </header>
  );
}
