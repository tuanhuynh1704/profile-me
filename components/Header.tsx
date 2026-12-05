"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { site } from "@/lib/data";
import MobileNav from "./MobileNav";
import SiteNav from "./SiteNav";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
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
        <a href="#top" className="logo" aria-label={`${site.brandName} - Trang chủ`}>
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
        </a>
        <SiteNav />
        <ThemeToggle />
        <a href="#contact" className="header-cta">
          Liên hệ
        </a>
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
