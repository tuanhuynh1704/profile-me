export type BaseSeason = "spring" | "summer" | "autumn" | "winter";
type FestiveMode = "none" | "spring-natural" | "beach" | "autumn" | "newyear" | "tet" | "noel" | "birthday";

export const SEASONS_DATA: Record<BaseSeason, { name: string; icon: string; dateRange: string; description: string }> = {
  spring: {
    name: "Mùa Xuân",
    icon: "🌸",
    dateRange: "01/02 - 30/04",
    description: "Nắng ấm & hoa xuân",
  },
  summer: {
    name: "Mùa Hạ (Bãi Biển)",
    icon: "🏖️",
    dateRange: "01/05 - 31/07",
    description: "Biển xanh, sóng vỗ & rặng dừa",
  },
  autumn: {
    name: "Mùa Thu (Lá Phong)",
    icon: "🍁",
    dateRange: "01/08 - 31/10",
    description: "Lá phong đỏ & nắng hổ phách",
  },
  winter: {
    name: "Mùa Đông (Băng & Tuyết)",
    icon: "❄️",
    dateRange: "01/11 - 31/01 (qua năm)",
    description: "Tuyết lạnh, Noel & năm mới",
  },
};

interface HolidayDefinition {
  id: string;
  name: string;
  calendar: "solar" | "lunar";
  day: number;
  month: number;
  festive?: "newyear" | "tet" | "noel" | "birthday";
}

export const HOLIDAYS: readonly HolidayDefinition[] = [
  { id: "new-year", name: "Tết Dương lịch", calendar: "solar", day: 1, month: 1, festive: "newyear" },
  { id: "valentine", name: "Valentine", calendar: "solar", day: 14, month: 2 },
  { id: "doctors-day", name: "Ngày Thầy thuốc Việt Nam", calendar: "solar", day: 27, month: 2 },
  { id: "international-womens-day", name: "Quốc tế Phụ nữ", calendar: "solar", day: 8, month: 3 },
  { id: "youth-union-day", name: "Ngày thành lập Đoàn", calendar: "solar", day: 26, month: 3 },
  { id: "birthday", name: "Sinh nhật", calendar: "solar", day: 17, month: 4, festive: "birthday" },
  { id: "reunification-day", name: "Giải phóng miền Nam", calendar: "solar", day: 30, month: 4 },
  { id: "labour-day", name: "Quốc tế Lao động", calendar: "solar", day: 1, month: 5 },
  { id: "ho-chi-minh-birthday", name: "Sinh nhật Bác", calendar: "solar", day: 19, month: 5 },
  { id: "childrens-day", name: "Quốc tế Thiếu nhi", calendar: "solar", day: 1, month: 6 },
  { id: "family-day", name: "Ngày Gia đình Việt Nam", calendar: "solar", day: 28, month: 6 },
  { id: "remembrance-day", name: "Ngày Thương binh - Liệt sĩ", calendar: "solar", day: 27, month: 7 },
  { id: "national-day", name: "Quốc khánh", calendar: "solar", day: 2, month: 9 },
  { id: "hanoi-liberation-day", name: "Giải phóng Thủ đô", calendar: "solar", day: 10, month: 10 },
  { id: "vietnamese-womens-day", name: "Ngày Phụ nữ Việt Nam", calendar: "solar", day: 20, month: 10 },
  { id: "teachers-day", name: "Ngày Nhà giáo Việt Nam", calendar: "solar", day: 20, month: 11 },
  { id: "culture-day", name: "Ngày Văn hóa Việt Nam", calendar: "solar", day: 24, month: 11 },
  { id: "army-day", name: "Ngày thành lập QĐND Việt Nam", calendar: "solar", day: 22, month: 12 },
  { id: "christmas", name: "Giáng sinh", calendar: "solar", day: 25, month: 12, festive: "noel" },
  { id: "lunar-new-year", name: "Tết Nguyên đán", calendar: "lunar", day: 1, month: 1, festive: "tet" },
  { id: "first-full-moon", name: "Rằm tháng Giêng", calendar: "lunar", day: 15, month: 1 },
  { id: "cold-food-festival", name: "Tết Hàn thực", calendar: "lunar", day: 3, month: 3 },
  { id: "hung-kings-day", name: "Giỗ Tổ Hùng Vương", calendar: "lunar", day: 10, month: 3 },
  { id: "buddhas-birthday", name: "Phật Đản", calendar: "lunar", day: 15, month: 4 },
  { id: "double-fifth-festival", name: "Tết Đoan Ngọ", calendar: "lunar", day: 5, month: 5 },
  { id: "vu-lan", name: "Vu Lan", calendar: "lunar", day: 15, month: 7 },
  { id: "mid-autumn-festival", name: "Tết Trung thu", calendar: "lunar", day: 15, month: 8 },
  { id: "kitchen-gods-day", name: "Ông Công Ông Táo", calendar: "lunar", day: 23, month: 12 },
];

export interface HolidayOccurrence extends HolidayDefinition {
  date: Date;
  season: BaseSeason;
}

export function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatCalendarDate(date: Date): string {
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

export function getSeasonForDate(date: Date): BaseSeason {
  if (!Number.isFinite(date.getTime())) throw new RangeError("Invalid calendar date");
  // The UI uses the conventional northern Vietnamese seasons, not solar terms.
  const month = date.getMonth() + 1;
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export function getHolidaysForYear(year: number): HolidayOccurrence[] {
  if (!Number.isInteger(year) || year < 1800 || year > 2199) {
    throw new RangeError("Calendar year must be between 1800 and 2199");
  }
  const holidays: HolidayOccurrence[] = [];
  const lunarHolidays = HOLIDAYS.filter(holiday => holiday.calendar === "lunar");
  for (const holiday of HOLIDAYS) {
    if (holiday.calendar !== "solar") continue;
    const date = new Date(year, holiday.month - 1, holiday.day, 12);
    holidays.push({ ...holiday, date, season: getSeasonForDate(date) });
  }
  // Walking a solar year also includes month 12 of the previous lunar year.
  for (const date = new Date(year, 0, 1, 12); date.getFullYear() === year; date.setDate(date.getDate() + 1)) {
    const lunar = getVietnameseLunarDate(date);
    if (lunar.isLeapMonth) continue;
    for (const holiday of lunarHolidays) {
      if (holiday.day === lunar.day && holiday.month === lunar.month) {
        holidays.push({ ...holiday, date: new Date(date), season: getSeasonForDate(date) });
      }
    }
  }
  return holidays.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function getSeasonAppearance(season: BaseSeason, holiday?: HolidayOccurrence) {
  const seasonalFestive: Record<BaseSeason, FestiveMode> = {
    spring: "spring-natural", summer: "beach", autumn: "autumn", winter: "none",
  };
  const festive = holiday?.festive ?? seasonalFestive[season];
  const festiveIcons = { newyear: "🎆", tet: "🧧", noel: "🎄", birthday: "✦" };
  return {
    activeMode: season,
    baseSeason: season,
    festive,
    badgeLabel: holiday?.name ?? SEASONS_DATA[season].name,
    badgeIcon: festive === "newyear" || festive === "tet" || festive === "noel" || festive === "birthday"
      ? festiveIcons[festive] : SEASONS_DATA[season].icon,
  };
}

export function calculateDateSeason(date: Date, holidays = getHolidaysForYear(date.getFullYear())) {
  const season = getSeasonForDate(date);
  const matches = holidays.filter(holiday => getDateKey(holiday.date) === getDateKey(date));
  const appearance = getSeasonAppearance(season, matches.find(holiday => holiday.festive) ?? matches[0]);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const lunar = getVietnameseLunarDate(date);

  // Decoration windows are not the dates of the holidays themselves.
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) {
    appearance.festive = "newyear";
    appearance.badgeIcon = "🎆";
    if (!matches.length) appearance.badgeLabel = "Không khí năm mới (31/12 - 02/01)";
  } else if (!lunar.isLeapMonth && ((lunar.month === 12 && lunar.day >= 20) || (lunar.month === 1 && lunar.day <= 10))) {
    appearance.festive = "tet";
    appearance.badgeIcon = "🧧";
    if (!matches.length) appearance.badgeLabel = "Không khí Tết (20 Chạp - 10 Giêng)";
  } else if (month === 12 && day >= 15 && day <= 26) {
    appearance.festive = "noel";
    appearance.badgeIcon = "🎄";
    if (!matches.length) appearance.badgeLabel = "Không khí Noel (15 - 26/12)";
  }
  if (matches.length) appearance.badgeLabel = matches.map(holiday => holiday.name).join(" · ");
  return appearance;
}

/*!
 * New-moon and solar-coordinate calculations adapted from astronomia
 * (moonphase.js and solar.js), Jean Meeus, Astronomical Algorithms, chapters 25/49.
 * https://github.com/commenthol/astronomia/tree/22f3dc03d42d69a085a145dcf6521570e80a4165
 *
 * @license MIT
 * The MIT License (MIT)
 * Copyright (c) 2013 Sonia Keys
 * Copyright (c) 2016 Commenthol
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

const NEW_MOON_EPOCH = 2451550.09766;
const LUNAR_MONTH = 29.530588861;
const VIETNAM_OFFSET = 7 / 24;
const sinDegrees = (angle: number) => Math.sin(angle * Math.PI / 180);

function deltaTSeconds(year: number): number {
  // NASA's piecewise TT - UT approximation; astronomy uses TT, civil days use UT.
  // https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html
  if (year < 1860) {
    const t = year - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3
      - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7;
  }
  if (year < 1900) {
    const t = year - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174;
  }
  if (year < 1920) {
    const t = year - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (year < 1941) {
    const t = year - 1920;
    return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3;
  }
  if (year < 1961) {
    const t = year - 1950;
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547;
  }
  if (year < 1986) {
    const t = year - 1975;
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718;
  }
  if (year < 2005) {
    const t = year - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  if (year < 2050) {
    const t = year - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t ** 2;
  }
  const u = (year - 1820) / 100;
  return -20 + 32 * u ** 2 - (year < 2150 ? 0.5628 * (2150 - year) : 0);
}

function newMoonDay(lunation: number): number {
  const t = lunation / 1236.85;
  const e = 1 - 0.002516 * t - 0.0000074 * t ** 2;
  const m = 2.5534 + 29.1053567 * lunation - 0.0000014 * t ** 2 - 0.00000011 * t ** 3;
  const moon = 201.5643 + 385.81693528 * lunation + 0.0107582 * t ** 2 + 0.00001238 * t ** 3 - 0.000000058 * t ** 4;
  const f = 160.7108 + 390.67050284 * lunation - 0.0016118 * t ** 2 - 0.00000227 * t ** 3 + 0.000000011 * t ** 4;
  const omega = 124.7746 - 1.56375588 * lunation + 0.0020672 * t ** 2 + 0.00000215 * t ** 3;
  let correction = -0.40720 * sinDegrees(moon) + 0.17241 * e * sinDegrees(m)
    + 0.01608 * sinDegrees(2 * moon) + 0.01039 * sinDegrees(2 * f)
    + 0.00739 * e * sinDegrees(moon - m) - 0.00514 * e * sinDegrees(moon + m)
    + 0.00208 * e ** 2 * sinDegrees(2 * m) - 0.00111 * sinDegrees(moon - 2 * f)
    - 0.00057 * sinDegrees(moon + 2 * f) + 0.00056 * e * sinDegrees(2 * moon + m)
    - 0.00042 * sinDegrees(3 * moon) + 0.00042 * e * sinDegrees(m + 2 * f)
    + 0.00038 * e * sinDegrees(m - 2 * f) - 0.00024 * e * sinDegrees(2 * moon - m)
    - 0.00017 * sinDegrees(omega) - 0.00007 * sinDegrees(moon + 2 * m)
    + 0.00004 * sinDegrees(2 * (moon - f)) + 0.00004 * sinDegrees(3 * m)
    + 0.00003 * sinDegrees(moon + m - 2 * f) + 0.00003 * sinDegrees(2 * (moon + f))
    - 0.00003 * sinDegrees(moon + m + 2 * f) + 0.00003 * sinDegrees(moon - m + 2 * f)
    - 0.00002 * sinDegrees(moon - m - 2 * f) - 0.00002 * sinDegrees(3 * moon + m)
    + 0.00002 * sinDegrees(4 * moon);
  const planetaryTerms = [
    [0.000325, 299.7 + 0.107408 * lunation - 0.009173 * t ** 2],
    [0.000165, 251.88 + 0.016321 * lunation], [0.000164, 251.83 + 26.651886 * lunation],
    [0.000126, 349.42 + 36.412478 * lunation], [0.000110, 84.66 + 18.206239 * lunation],
    [0.000062, 141.74 + 53.303771 * lunation], [0.000060, 207.17 + 2.453732 * lunation],
    [0.000056, 154.84 + 7.306860 * lunation], [0.000047, 34.52 + 27.261239 * lunation],
    [0.000042, 207.19 + 0.121824 * lunation], [0.000040, 291.34 + 1.844379 * lunation],
    [0.000037, 161.72 + 24.198154 * lunation], [0.000035, 239.56 + 25.513099 * lunation],
    [0.000023, 331.55 + 3.592518 * lunation],
  ];
  for (const [coefficient, angle] of planetaryTerms) correction += coefficient * sinDegrees(angle);
  const jde = NEW_MOON_EPOCH + LUNAR_MONTH * lunation + 0.00015437 * t ** 2
    - 0.00000015 * t ** 3 + 0.00000000073 * t ** 4 + correction;
  return Math.floor(jde - deltaTSeconds(2000 + lunation / 12.3685) / 86400 + 0.5 + VIETNAM_OFFSET);
}

function solarLongitude(julianDate: number): number {
  const year = 2000 + (julianDate - 2451545) / 365.25;
  const t = (julianDate + deltaTSeconds(year) / 86400 - 2451545) / 36525;
  const mean = 280.46646 + 36000.76983 * t + 0.0003032 * t ** 2;
  const anomaly = 357.52911 + 35999.05029 * t - 0.0001537 * t ** 2;
  const center = (1.914602 - 0.004817 * t - 0.000014 * t ** 2) * sinDegrees(anomaly)
    + (0.019993 - 0.000101 * t) * sinDegrees(2 * anomaly) + 0.000289 * sinDegrees(3 * anomaly);
  const apparent = mean + center - 0.00569 - 0.00478 * sinDegrees(125.04 - 1934.136 * t);
  return ((apparent % 360) + 360) % 360;
}

function winterSolsticeMonth(year: number): number {
  let lower = Date.UTC(year, 11, 18) / 86400000 + 2440587.5;
  let upper = lower + 7;
  for (let i = 0; i < 30; i++) {
    const middle = (lower + upper) / 2;
    if (solarLongitude(middle) < 270) lower = middle;
    else upper = middle;
  }
  const solsticeDay = Math.floor((lower + upper) / 2 + 0.5 + VIETNAM_OFFSET);
  let lunation = Math.floor((solsticeDay - NEW_MOON_EPOCH) / LUNAR_MONTH);
  while (newMoonDay(lunation) > solsticeDay) lunation--;
  while (newMoonDay(lunation + 1) <= solsticeDay) lunation++;
  return lunation;
}

export function getVietnameseLunarDate(date: Date): { day: number; month: number; year: number; isLeapMonth: boolean } {
  // Read the device-local civil date; astronomical month boundaries use UTC+7.
  const year = date.getFullYear();
  if (!Number.isFinite(date.getTime()) || year < 1800 || year > 2199) {
    throw new RangeError("Lunar calendar supports dates from 1800 to 2199");
  }
  const dayNumber = Date.UTC(year, date.getMonth(), date.getDate()) / 86400000 + 2440588;
  let lunation = Math.floor((dayNumber - NEW_MOON_EPOCH) / LUNAR_MONTH);
  while (newMoonDay(lunation) > dayNumber) lunation--;
  while (newMoonDay(lunation + 1) <= dayNumber) lunation++;

  let anchorYear = year - 1;
  let start = winterSolsticeMonth(anchorYear);
  let end = winterSolsticeMonth(year);
  if (lunation >= end) {
    anchorYear = year;
    start = end;
    end = winterSolsticeMonth(year + 1);
  }

  // Month 11 contains the solstice. In a 13-month span, the first month
  // without a 30-degree solar-term crossing is the intercalary month.
  let leapIndex = -1;
  if (end - start === 13) {
    for (let index = 1; index < 13; index++) {
      const current = solarLongitude(newMoonDay(start + index) - 0.5 - VIETNAM_OFFSET);
      const next = solarLongitude(newMoonDay(start + index + 1) - 0.5 - VIETNAM_OFFSET);
      if (Math.floor(current / 30) === Math.floor(next / 30)) {
        leapIndex = index;
        break;
      }
    }
  }
  const index = lunation - start;
  const month = (10 + index - (leapIndex >= 0 && index >= leapIndex ? 1 : 0)) % 12 + 1;
  return {
    day: dayNumber - newMoonDay(lunation) + 1,
    month,
    year: anchorYear + (month < 11 ? 1 : 0),
    isLeapMonth: index === leapIndex,
  };
}
