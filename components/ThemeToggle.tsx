"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme !== "light" && root.dataset.theme !== "dark") {
      let initial: "dark" | "light" = "dark";
      try {
        if (localStorage.getItem("portfolio-theme") === "light") initial = "light";
      } catch {
        // Theme switching also works when browser storage is blocked.
      }
      root.dataset.theme = initial;
    }
    const syncTheme = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    const onStorage = (event: StorageEvent) => {
      if (event.key === "portfolio-theme") root.dataset.theme = event.newValue === "light" ? "light" : "dark";
    };
    syncTheme();
    setMounted(true);
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("storage", onStorage);
    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      // Keep the visible theme change even when the preference cannot be saved.
    }
  };

  if (!mounted) {
    return (
      <div className="theme-toggle-placeholder" aria-hidden="true" />
    );
  }

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"}
      title={theme === "dark" ? "Chuyển sang nền sáng để thấy hiệu ứng rõ hơn" : "Chuyển về nền tối"}
    >
      {theme === "dark" ? (
        <>
          <span className="theme-toggle-icon" aria-hidden="true">☀️</span>
          <span className="theme-toggle-label">Nền sáng</span>
        </>
      ) : (
        <>
          <span className="theme-toggle-icon" aria-hidden="true">🌙</span>
          <span className="theme-toggle-label">Nền tối</span>
        </>
      )}
    </button>
  );
}
