"use client";

import { useEffect, useState } from "react";
import HolidayPortraitFrame, { type Holiday } from "./HolidayPortraitFrame";

export function SeasonalAvatarDeco() {
  const [currentSeason, setCurrentSeason] = useState<string>("winter");
  const [baseSeason, setBaseSeason] = useState<string>("winter");
  const [currentFestive, setCurrentFestive] = useState<string>("none");

  useEffect(() => {
    const updateAttributes = () => {
      const season = document.documentElement.getAttribute("data-season") || "winter";
      const base = document.documentElement.getAttribute("data-base-season") || season || "winter";
      const festive = document.documentElement.getAttribute("data-festive") || "none";
      setCurrentSeason(season);
      setBaseSeason(base);
      setCurrentFestive(festive);
    };

    updateAttributes();

    const observer = new MutationObserver(updateAttributes);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-season", "data-base-season", "data-festive"],
    });

    return () => observer.disconnect();
  }, []);

  // Xác định mùa hiển thị chính xác (kể cả khi đang ở chế độ giao mùa)
  const effectiveSeason = (currentSeason !== "transition" ? currentSeason : baseSeason) || "winter";

  let holiday: Holiday;
  if (currentFestive === "tet" || currentFestive === "newyear" || currentFestive === "spring-natural" || currentFestive === "birthday") {
    holiday = currentFestive;
  } else if (currentFestive === "noel") {
    holiday = "winter";
  } else if (currentFestive === "beach") {
    holiday = "summer";
  } else if (effectiveSeason === "summer" || effectiveSeason === "autumn" || effectiveSeason === "winter") {
    holiday = effectiveSeason;
  } else {
    holiday = "spring-natural";
  }

  return (
    <div className="avatar-seasonal-frame-wrapper" aria-hidden="true">
      <HolidayPortraitFrame holiday={holiday} christmas={currentFestive === "noel"} />
    </div>
  );
}
