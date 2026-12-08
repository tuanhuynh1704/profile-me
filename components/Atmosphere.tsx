"use client";

import { useEffect, useState, useMemo, useRef, useId, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import styles from "./SeasonalAtmosphere.module.css";
import controllerStyles from "./SeasonController.module.css";
import { IconCheck, IconClose } from "./Icons";
import {
  HOLIDAYS,
  SEASONS_DATA,
  calculateDateSeason,
  formatCalendarDate,
  getDateKey,
  getHolidaysForYear,
  getSeasonAppearance,
  type BaseSeason,
  type HolidayOccurrence,
} from "@/lib/seasonalCalendar";

export default function Atmosphere() {
  const pathname = usePathname();
  return pathname === "/office" ? null : <PortfolioAtmosphere />;
}

function PortfolioAtmosphere() {
  const [mounted, setMounted] = useState(false);
  const [isAuto, setIsAuto] = useState<boolean>(true);
  const [manualSeason, setManualSeason] = useState<BaseSeason>("winter");
  const [manualHoliday, setManualHoliday] = useState<string | null>(null);
  const [expandedSeason, setExpandedSeason] = useState<BaseSeason | null>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [today, setToday] = useState<Date | null>(null);
  const controllerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const todayStr = today ? `${today.getDate()}/${today.getMonth() + 1}` : "";

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("portfolio-season") || "null");
      if (saved && typeof saved.auto === "boolean" &&
        ["spring", "summer", "autumn", "winter"].includes(saved.season)) {
        setIsAuto(saved.auto);
        setManualSeason(saved.season);
        if (typeof saved.holiday === "string" && HOLIDAYS.some(holiday => holiday.id === saved.holiday)) {
          setManualHoliday(saved.holiday);
        } else if (!("holiday" in saved)) {
          // Preserve the spring submodes and Christmas choice saved by the old picker.
          if (saved.season === "spring" && saved.spring === "tet-am") setManualHoliday("lunar-new-year");
          if (saved.season === "spring" && saved.spring === "tet-duong") setManualHoliday("new-year");
          if (saved.season === "winter") setManualHoliday("christmas");
        }
      }
    } catch {
      // A blocked or invalid preference must not stop the seasonal controls.
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("portfolio-season", JSON.stringify({ auto: isAuto, season: manualSeason, holiday: manualHoliday }));
    } catch {
      // Keep the selected mode usable when browser storage is unavailable.
    }
  }, [mounted, isAuto, manualSeason, manualHoliday]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refreshDate = () => {
      const now = new Date();
      setToday(now);
      clearTimeout(timer);
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refreshDate, midnight.getTime() - now.getTime() + 1000);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") refreshDate();
    };
    refreshDate();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", refreshDate);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", refreshDate);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const selected = menuRef.current?.querySelector<HTMLButtonElement>('[data-holiday-option][aria-pressed="true"], .season-auto-btn[aria-pressed="true"]')
      || menuRef.current?.querySelector<HTMLButtonElement>('.season-option-btn[aria-pressed="true"]')
      || menuRef.current?.querySelector<HTMLButtonElement>(".season-option-btn");
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (event: Event) => {
      if (event.target instanceof Node && !controllerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
        return;
      }
      if (!menuRef.current?.contains(document.activeElement) || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(menuRef.current.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault();
      buttons[next]?.focus();
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let ticking = false;
    let animationFrame = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (reduced.matches) return;
      if (!ticking) {
        animationFrame = requestAnimationFrame(() => {
          if (reduced.matches) {
            ticking = false;
            return;
          }
          root.style.setProperty("--mx", `${e.clientX}px`);
          root.style.setProperty("--my", `${e.clientY}px`);

          const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
            ".project-card, .stat-card, .skill-group, .agent-flow-card, .agent-workflow-banner, .quick-facts li, .about-card"
          );
          if (target) {
            const rect = target.getBoundingClientRect();
            target.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
            target.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  const calendarYear = today?.getFullYear();
  const calendarHolidays = useMemo(() => calendarYear ? getHolidaysForYear(calendarYear) : [], [calendarYear]);
  const autoSeasonInfo = useMemo(() => today
    ? calculateDateSeason(today, calendarHolidays)
    : getSeasonAppearance("winter"), [today, calendarHolidays]);
  const selectedHoliday = calendarHolidays.find(holiday => holiday.id === manualHoliday);
  const seasonInfo = !mounted || isAuto ? autoSeasonInfo
    : getSeasonAppearance(selectedHoliday?.season ?? manualSeason, selectedHoliday);

  // Đồng bộ data-season, data-base-season, data-festive lên <html>
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.setAttribute("data-season", seasonInfo.activeMode);
    root.setAttribute("data-base-season", seasonInfo.baseSeason);
    root.setAttribute("data-festive", seasonInfo.festive);
  }, [mounted, seasonInfo.activeMode, seasonInfo.baseSeason, seasonInfo.festive]);

  const handleSelect = (choice: BaseSeason) => {
    setIsAuto(false);
    setManualSeason(choice);
    setManualHoliday(null);
    setExpandedSeason(expandedSeason === choice ? null : choice);
  };

  const handleHolidaySelect = (season: BaseSeason, holiday: HolidayOccurrence | null) => {
    setIsAuto(false);
    setManualSeason(season);
    setManualHoliday(holiday?.id ?? null);
    setMenuOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  const sceneSeason = seasonInfo.baseSeason;
  const hasSpringAtmosphere = sceneSeason === "spring" || seasonInfo.festive === "tet" || seasonInfo.festive === "newyear";

  return (
    <>
      {/* Nền sống động 4 mùa và các dịp lễ hội thiên nhiên */}
      <div
        className={`atmosphere ${styles.seasonal}`}
        data-season-mode={seasonInfo.activeMode}
        data-base-season={seasonInfo.baseSeason}
        data-festive-mode={seasonInfo.festive}
        aria-hidden="true"
      >
        {/* Nền đơn sắc có chiều sâu và gradient theo mùa */}
        <div className={styles.base} />

        {/* ========================================================
            1. MÙA XUÂN — 3 giai đoạn riêng biệt
           ======================================================== */}
        {hasSpringAtmosphere && (
          <div className={styles.scene}>
            <div className={styles.ambient}>
              {Array.from({ length: 7 }).map((_, i) => (
                <span
                  key={`bokeh-${i}`}
                  className={styles.bokeh}
                  style={{
                    left: `${(i * 31 + 3) % 96}%`,
                    top: `${(i * 23 + 9) % 88}%`,
                    width: `${32 + (i % 4) * 34}px`,
                    animationDelay: `${i * -3.7}s`,
                  }}
                />
              ))}
            </div>

            {seasonInfo.festive === "tet" && (
              <div className={styles.lanterns}>
                {["left", "right"].map((side) => (
                  <div key={side} className={styles.lantern} data-side={side}>
                    <span className={styles.lanternCord} />
                    <span className={styles.lanternCrown} />
                    <span className={styles.lanternBody} />
                    <span className={styles.lanternFoot} />
                    <span className={styles.lanternTassel} />
                  </div>
                ))}
              </div>
            )}

            <div className={styles.falling} key={seasonInfo.festive}>
              {Array.from({ length: seasonInfo.festive === "newyear" ? 18 : 16 }).map((_, i) => (
                <span
                  key={`particle-${i}`}
                  className={`${styles.particle} ${seasonInfo.festive === "newyear" ? styles.confetti : styles.petal}`}
                  data-depth={i % 3}
                  style={{
                    left: `${(i * 37 + 4) % 98}%`,
                    "--drift": `${(i % 2 ? 1 : -1) * (28 + (i % 4) * 18)}px`,
                    "--turn": `${i * 43}deg`,
                    animationDuration: `${18 + (i % 5) * 3}s`,
                    animationDelay: `${-i * 2.3}s`,
                  } as CSSProperties}
                />
              ))}
            </div>

            {seasonInfo.festive !== "newyear" && (
              <div className={styles.dust}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={`dust-${i}`}
                    style={{
                      left: `${(i * 29 + 8) % 96}%`,
                      top: `${(i * 19 + 16) % 90}%`,
                      animationDuration: `${14 + (i % 3) * 4}s`,
                      animationDelay: `${-i * 2.7}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {seasonInfo.festive === "newyear" && (
              <div className={styles.fireworks}>
                {[0, 1, 2].map((burst) => (
                  <svg
                    key={`firework-${burst}`}
                    className={styles.firework}
                    viewBox="-125 -125 250 285"
                    fill="none"
                    focusable="false"
                    style={{ "--burst-delay": `${burst * -4.5}s` } as CSSProperties}
                  >
                    <path
                      className={styles.fireworkLaunch}
                      d="M0 150C12 100-10 46 0 0"
                      pathLength="100"
                    />
                    <g className={styles.fireworkTrails}>
                      {Array.from({ length: 12 }).map((_, ray) => (
                        <path
                          key={ray}
                          d={ray % 2 ? "M0-10Q5-54-3-88" : "M0-12Q-4-64 2-108"}
                          transform={`rotate(${ray * 30})`}
                          pathLength="100"
                        />
                      ))}
                    </g>
                  </svg>
                ))}
              </div>
            )}
          </div>
        )}

        {!hasSpringAtmosphere && (
          <div className={`${styles.scene} ${styles.landscape}`} key={sceneSeason}>
            <div className={styles.ambient} />

            {sceneSeason === "summer" && (
              <>
                <div className={styles.coastalSun} />
                <div className={styles.caustics}>
                  {[0, 1].map((layer) => (
                    <svg
                      key={layer}
                      className={styles.causticSheet}
                      viewBox="0 0 800 400"
                      preserveAspectRatio="none"
                      fill="none"
                      focusable="false"
                    >
                      <path d="M-80 95C25 10 115 175 225 88S410 18 515 98 685 145 880 42M-80 195C40 95 105 285 240 190S440 118 540 195 710 258 880 145M-80 305C35 195 130 405 255 295S440 238 555 300 735 355 880 255" />
                      <path d="M85-40C-15 70 180 140 82 235S120 345 70 440M285-40C180 75 380 135 280 235S320 345 265 440M490-40C390 80 570 150 480 250S525 365 470 440M700-40C590 65 795 140 690 235S735 350 680 440" />
                    </svg>
                  ))}
                </div>
                <div className={styles.seaGlints}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <span
                      key={i}
                      className={styles.seaGlint}
                      data-bubble={i % 3 === 0 || undefined}
                      style={{
                        left: `${(i * 41 + 6) % 97}%`,
                        top: `${57 + (i * 13) % 38}%`,
                        "--glint-drift": `${i % 2 ? 18 : -14}px`,
                        animationDuration: `${14 + (i % 4) * 3}s`,
                        animationDelay: `${-i * 2.8}s`,
                      } as CSSProperties}
                    />
                  ))}
                </div>
                <div className={styles.shoreWaves}>
                  {[0, 1, 2].map((layer) => (
                    <svg
                      key={layer}
                      className={styles.shoreWave}
                      viewBox="0 0 1440 180"
                      preserveAspectRatio="none"
                      focusable="false"
                    >
                      <path d="M0 55C180 5 300 95 480 55S760 15 960 62 1260 15 1440 55V180H0Z" />
                    </svg>
                  ))}
                </div>
              </>
            )}

            {sceneSeason === "autumn" && (
              <>
                <div className={styles.mapleLeaves}>
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span
                      key={i}
                      className={styles.mapleParticle}
                      data-depth={i % 3}
                      data-tone={(i + Math.floor(i / 4)) % 3}
                      style={{
                        left: `${(i * 37 + 4) % 98}%`,
                        "--leaf-drift": `${(i % 2 ? 1 : -1) * (40 + (i % 4) * 24)}px`,
                        "--leaf-turn": `${i * 41}deg`,
                        animationDuration: `${(i % 3 === 0 ? 34 : i % 3 === 1 ? 26 : 20) + (i % 4) * 3}s`,
                        animationDelay: `${-i * 3.7}s`,
                      } as CSSProperties}
                    >
                      <svg viewBox="-2 -2 54 62" fill="none" focusable="false">
                        <defs>
                          <linearGradient id={`atmosphere-maple-${i}`} x1="7" y1="3" x2="42" y2="49" gradientUnits="userSpaceOnUse">
                            <stop stopColor="var(--maple-light)" />
                            <stop offset="0.46" stopColor="var(--maple-mid)" />
                            <stop offset="1" stopColor="var(--maple-shade)" />
                          </linearGradient>
                        </defs>
                        <path
                          className={styles.mapleBlade}
                          d="M24 2L29 14L35 10L34 20L46 16L42 28L49 30L35 39L36 47L27 44L25 56L22 56L23 44L14 47L15 39L1 30L8 28L4 16L16 20L15 10L21 14Z"
                          fill={`url(#atmosphere-maple-${i})`}
                        />
                        <path className={styles.mapleVeins} d="M24 7V43L23 54M24 32L11 23M24 37L7 31M24 32L39 23M24 37L43 31M24 23L19 17M24 23L29 17M24 40L17 43M25 40L32 43" />
                      </svg>
                    </span>
                  ))}
                </div>
                <div className={styles.dust}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        left: `${(i * 29 + 5) % 97}%`,
                        top: `${(i * 19 + 16) % 90}%`,
                        animationDuration: `${18 + (i % 3) * 4}s`,
                        animationDelay: `${-i * 3.1}s`,
                      }}
                    />
                  ))}
                </div>
              </>
            )}

            {sceneSeason === "winter" && (
              <>
                <div className={styles.frostEdges} />
                <div className={styles.winterHorizon}>
                  {["left", "right"].map((side) => (
                    <svg
                      key={side}
                      className={styles.evergreenBank}
                      data-side={side}
                      viewBox="0 0 320 220"
                      fill="none"
                      focusable="false"
                    >
                      {[0, 1, 2, 3].map((tree) => (
                        <path
                          key={tree}
                          data-depth={tree % 2}
                          d="M0 0L-13 29H-7L-23 53H-13L-33 83H-18L-42 114H-4V132H4V114H42L18 83H33L13 53H23L7 29H13Z"
                          transform={`translate(${22 + tree * 81} ${55 + (tree % 3) * 30}) scale(${1.15 - tree * 0.14})`}
                        />
                      ))}
                    </svg>
                  ))}
                  <div className={styles.distantLights}>
                    {[5, 12, 87, 92, 97].map((left, i) => (
                      <span key={left} style={{ left: `${left}%`, bottom: `${18 + (i % 3) * 11}px` }} />
                    ))}
                  </div>
                </div>
                {seasonInfo.festive === "noel" && (
                  <div className={styles.winterOrnaments}>
                    {["left", "right"].map((side) => (
                      <span key={side} className={styles.ornament} data-side={side}>
                        <span className={styles.ornamentCord} />
                        <span className={styles.ornamentCap} />
                        <span className={styles.ornamentGlobe} />
                      </span>
                    ))}
                  </div>
                )}
                <div className={styles.snowfall}>
                  {Array.from({ length: 28 }).map((_, i) => (
                    <span
                      key={i}
                      className={styles.snowParticle}
                      data-depth={i % 3}
                      data-crystal={i % 4 === 0 || undefined}
                      style={{
                        left: `${(i * 43 + 5) % 99}%`,
                        "--snow-drift": `${(i % 2 ? 1 : -1) * (22 + (i % 5) * 13)}px`,
                        "--snow-turn": `${i * 31}deg`,
                        animationDuration: `${(i % 3 === 0 ? 32 : i % 3 === 1 ? 24 : 18) + (i % 5) * 1.7}s`,
                        animationDelay: `${-i * 2.9}s`,
                      } as CSSProperties}
                    >
                      {i % 4 === 0 && (
                        <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                          {[0, 1, 2, 3, 4, 5].map((ray) => (
                            <path key={ray} d="M0 0V-10M0-5.5L-2.5-8M0-5.5L2.5-8" transform={`rotate(${ray * 60})`} />
                          ))}
                          <path d="M0-3L2.6-1.5V1.5L0 3L-2.6 1.5V-1.5Z" />
                        </svg>
                      )}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Season Controller: Góc dưới bên trái */}
      <div className={`season-controller ${controllerStyles.controller}`} ref={controllerRef}>
        {menuOpen && (
          <div
            className={`season-menu ${controllerStyles.menu}`}
            ref={menuRef}
            id={menuId}
            role="dialog"
            aria-labelledby={`${menuId}-title`}
          >
            <div className="season-menu-header">
              <div>
                <span className="season-menu-title" id={`${menuId}-title`}>BỐN MÙA &amp; LỄ HỘI</span>
                <span className="season-menu-sub">Lịch lễ {calendarYear} · Bốn mùa theo quy ước miền Bắc</span>
              </div>
              <button
                type="button"
                className={controllerStyles.close}
                onClick={() => {
                  setMenuOpen(false);
                  toggleRef.current?.focus({ preventScroll: true });
                }}
                aria-label="Đóng bảng chọn mùa"
              >
                <IconClose size={18} />
              </button>
            </div>

            <div className="season-options">
              {/* 4 Mùa chính */}
              {(["spring", "summer", "autumn", "winter"] as BaseSeason[]).map((s) => {
                const info = SEASONS_DATA[s];
                const holidays = calendarHolidays.filter(holiday => holiday.season === s);
                const isSelected = !isAuto && seasonInfo.baseSeason === s;
                const isCurrent = isAuto && autoSeasonInfo.baseSeason === s;
                const isExpanded = expandedSeason === s;
                return (
                  <div key={s} className="season-option-wrapper">
                    <button
                      type="button"
                      className={`season-option-btn ${isSelected ? "is-active" : ""}`}
                      onClick={() => handleSelect(s)}
                      aria-pressed={isSelected}
                      aria-expanded={isExpanded}
                      aria-controls={isExpanded ? `${menuId}-${s}` : undefined}
                      data-current={isCurrent || undefined}
                      data-season-option={s}
                    >
                      <span className="season-opt-icon" aria-hidden="true">{info.icon}</span>
                      <span className="season-opt-text">
                        <span className="season-opt-name">{info.name}</span>
                        <span className={controllerStyles.dateRange}>{info.dateRange}</span>
                        <span className="season-opt-desc">{info.description} · {holidays.length} dịp lễ</span>
                      </span>
                      <span className={controllerStyles.selection} aria-hidden="true">
                        {isSelected ? <IconCheck size={16} /> : isCurrent ? "Theo lịch" : ""}
                      </span>
                      <svg className={controllerStyles.expand} data-expanded={isExpanded} width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className={controllerStyles.holidayOptions} id={`${menuId}-${s}`} role="group" aria-label={`Ngày lễ ${info.name} năm ${calendarYear}`}>
                        <button
                          type="button"
                          className={controllerStyles.holidayOption}
                          onClick={() => handleHolidaySelect(s, null)}
                          data-holiday-option="natural"
                          aria-pressed={isSelected && manualHoliday === null}
                        >
                          <span className={controllerStyles.holidayName}>Không khí mùa tự nhiên</span>
                          <span className={controllerStyles.holidayDate}>Không kèm trang trí lễ hội</span>
                        </button>
                        {holidays.map(holiday => {
                          const isToday = !!today && getDateKey(holiday.date) === getDateKey(today);
                          return (
                            <button
                              key={holiday.id}
                              type="button"
                              className={controllerStyles.holidayOption}
                              onClick={() => handleHolidaySelect(s, holiday)}
                              data-holiday-option={holiday.id}
                              data-current={isToday || undefined}
                              aria-pressed={!isAuto && manualHoliday === holiday.id}
                            >
                              <span className={controllerStyles.holidayName}>{holiday.name}</span>
                              <span className={controllerStyles.holidayDate}>
                                {holiday.calendar === "lunar" && `${String(holiday.day).padStart(2, "0")}/${String(holiday.month).padStart(2, "0")} âm lịch · `}
                                <time dateTime={getDateKey(holiday.date)}>{formatCalendarDate(holiday.date)}</time>
                                {holiday.calendar === "solar" && " dương lịch"}
                              </span>
                              {isToday && <span className={controllerStyles.holidayToday}>Hôm nay</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

              {/* Nút khớp ngày thực tế (Mặc định) */}
              <button
                type="button"
                className={`season-auto-btn ${isAuto ? "is-active" : ""}`}
                onClick={() => {
                  setToday(new Date());
                  setIsAuto(true);
                  setMenuOpen(false);
                  toggleRef.current?.focus({ preventScroll: true });
                }}
                aria-pressed={isAuto}
              >
                <span className="season-auto-icon" aria-hidden="true">🔄</span>
                <span className="season-auto-text">
                  <span className="season-auto-title">
                    Khớp ngày thực tế ({todayStr})
                  </span>
                  <span className="season-auto-sub">
                    {autoSeasonInfo.badgeLabel}
                  </span>
                </span>
                <span className="season-auto-tag">Auto</span>
              </button>
              <p className={controllerStyles.calendarNote}>
                Ngày theo thiết bị; âm lịch UTC+7, lễ không lặp trong tháng nhuận.
                Trang trí Tết: 20 Chạp - 10 Giêng; năm mới: 31/12 - 02/01; Noel: 15 - 26/12.
              </p>
          </div>
        )}

        <button
          type="button"
          className={`season-toggle-btn ${controllerStyles.toggle}`}
          ref={toggleRef}
          onClick={() => setMenuOpen(value => !value)}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-haspopup="dialog"
          aria-label={`${menuOpen ? "Đóng" : "Mở"} bảng chọn mùa. ${seasonInfo.badgeLabel}. ${isAuto ? "Tự động theo ngày" : "Đã chọn thủ công"}`}
          title={`Mùa hiện tại: ${seasonInfo.badgeLabel} (${isAuto ? "Tự động" : "Thủ công"})`}
        >
          <span className="season-icon-indicator" aria-hidden="true">{seasonInfo.badgeIcon}</span>
          <span className="season-label-indicator">
            <span className="season-name-text">{seasonInfo.badgeLabel}</span>
          </span>
          <span className={controllerStyles.modeTag} aria-hidden="true">{isAuto ? "Auto" : "Đã chọn"}</span>
          <svg className={controllerStyles.chevron} width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className={controllerStyles.live} role="status" aria-live="polite">
          {seasonInfo.badgeLabel}. {isAuto ? "Tự động theo ngày" : "Đã chọn thủ công"}.
        </span>
      </div>
    </>
  );
}
