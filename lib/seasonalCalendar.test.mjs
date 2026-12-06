import assert from "node:assert/strict";
import test from "node:test";
import {
  HOLIDAYS,
  SEASONS_DATA,
  calculateDateSeason,
  formatCalendarDate,
  getDateKey,
  getHolidaysForYear,
  getSeasonAppearance,
  getSeasonForDate,
  getVietnameseLunarDate,
} from "./seasonalCalendar.ts";

const civilDate = (year, month, day, hour = 12) => new Date(year, month - 1, day, hour);
const holidays2027 = getHolidaysForYear(2027);

// Vietnamese calendar 2027, independently cross-checked against date-chinese
// CalendarVietnamese and https://www.xemlicham.com/am-lich/nam/2027.
const lunar2027 = [
  ["kitchen-gods-day", "2027-01-30", "winter", 23, 12, 2026],
  ["lunar-new-year", "2027-02-06", "spring", 1, 1, 2027],
  ["first-full-moon", "2027-02-20", "spring", 15, 1, 2027],
  ["cold-food-festival", "2027-04-09", "spring", 3, 3, 2027],
  ["hung-kings-day", "2027-04-16", "spring", 10, 3, 2027],
  ["buddhas-birthday", "2027-05-20", "summer", 15, 4, 2027],
  ["double-fifth-festival", "2027-06-09", "summer", 5, 5, 2027],
  ["vu-lan", "2027-08-16", "autumn", 15, 7, 2027],
  ["mid-autumn-festival", "2027-09-15", "autumn", 15, 8, 2027],
];

for (const [id, expected, season, day, month, year] of lunar2027) {
  test(`2027 ${id} has the correct solar date, lunar date and season`, () => {
    const holiday = holidays2027.find(holiday => holiday.id === id);
    assert.ok(holiday);
    assert.equal(getDateKey(holiday.date), expected);
    assert.equal(holiday.season, season);
    assert.deepEqual(getVietnameseLunarDate(holiday.date), { day, month, year, isLeapMonth: false });
    assert.equal(calculateDateSeason(holiday.date, holidays2027).badgeLabel, holiday.name);
  });
}

test("all 19 solar occasions keep their exact date every year", () => {
  const expected = [
    ["new-year", 1, 1], ["valentine", 2, 14], ["doctors-day", 2, 27],
    ["international-womens-day", 3, 8], ["youth-union-day", 3, 26],
    ["birthday", 4, 17],
    ["reunification-day", 4, 30], ["labour-day", 5, 1], ["ho-chi-minh-birthday", 5, 19],
    ["childrens-day", 6, 1], ["family-day", 6, 28], ["remembrance-day", 7, 27],
    ["national-day", 9, 2], ["hanoi-liberation-day", 10, 10], ["vietnamese-womens-day", 10, 20],
    ["teachers-day", 11, 20], ["culture-day", 11, 24], ["army-day", 12, 22], ["christmas", 12, 25],
  ];
  assert.equal(HOLIDAYS.filter(holiday => holiday.calendar === "solar").length, expected.length);
  for (const [id, month, day] of expected) {
    const holiday = holidays2027.find(holiday => holiday.id === id);
    assert.ok(holiday);
    assert.equal(getDateKey(holiday.date), getDateKey(civilDate(2027, month, day)));
  }
});

test("season boundaries match the northern Vietnamese month ranges in the menu", () => {
  const boundaries = [
    [1, 1, "winter"], [1, 31, "winter"], [2, 1, "spring"], [2, 29, "spring"],
    [4, 30, "spring"], [5, 1, "summer"], [7, 31, "summer"], [8, 1, "autumn"],
    [10, 31, "autumn"], [11, 1, "winter"], [12, 31, "winter"],
  ];
  for (const [month, day, expected] of boundaries) {
    const date = civilDate(2028, month, day);
    assert.equal(getSeasonForDate(date), expected);
    assert.equal(calculateDateSeason(date, []).baseSeason, expected);
  }
  assert.equal(SEASONS_DATA.spring.dateRange, "01/02 - 30/04");
  assert.equal(SEASONS_DATA.summer.dateRange, "01/05 - 31/07");
  assert.equal(SEASONS_DATA.autumn.dateRange, "01/08 - 31/10");
  assert.equal(SEASONS_DATA.winter.dateRange, "01/11 - 31/01 (qua năm)");
});

test("Vietnam UTC+7 is not replaced by the Chinese UTC+8 calendar", () => {
  assert.deepEqual(getVietnameseLunarDate(civilDate(2007, 2, 17)), { day: 1, month: 1, year: 2007, isLeapMonth: false });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2007, 2, 18)), { day: 2, month: 1, year: 2007, isLeapMonth: false });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2030, 2, 2)), { day: 1, month: 1, year: 2030, isLeapMonth: false });
});

test("an annual lunar holiday is not repeated in a leap month", () => {
  assert.deepEqual(getVietnameseLunarDate(civilDate(2020, 5, 7)), { day: 15, month: 4, year: 2020, isLeapMonth: false });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2020, 6, 6)), { day: 15, month: 4, year: 2020, isLeapMonth: true });
  const holidays = getHolidaysForYear(2020).filter(holiday => holiday.id === "buddhas-birthday");
  assert.equal(holidays.length, 1);
  assert.equal(getDateKey(holidays[0].date), "2020-05-07");
});

test("the 2033 leap eleventh month does not shift the following Tet", () => {
  assert.deepEqual(getVietnameseLunarDate(civilDate(2033, 12, 22)), { day: 1, month: 11, year: 2033, isLeapMonth: true });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2034, 1, 19)), { day: 29, month: 11, year: 2033, isLeapMonth: true });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2034, 1, 20)), { day: 1, month: 12, year: 2033, isLeapMonth: false });
  assert.deepEqual(getVietnameseLunarDate(civilDate(2034, 2, 19)), { day: 1, month: 1, year: 2034, isLeapMonth: false });
});

test("the year catalogue is chronological and contains each of the 28 occasions once", () => {
  for (const year of [2020, 2026, 2027, 2028, 2031, 2033]) {
    const holidays = getHolidaysForYear(year);
    assert.equal(holidays.length, 28, `holiday count in ${year}`);
    assert.equal(new Set(holidays.map(holiday => holiday.id)).size, 28);
    assert.deepEqual(holidays.map(holiday => holiday.date.getTime()), holidays.map(holiday => holiday.date.getTime()).sort((a, b) => a - b));
    for (const holiday of holidays) {
      assert.equal(holiday.date.getFullYear(), year);
      assert.equal(holiday.season, getSeasonForDate(holiday.date));
    }
  }
});

test("solar-year lookup includes the previous lunar year's Kitchen Gods day", () => {
  const holiday = holidays2027.find(holiday => holiday.id === "kitchen-gods-day");
  assert.equal(getVietnameseLunarDate(holiday.date).year, 2026);
  assert.equal(formatCalendarDate(holiday.date), "30/01/2027");
  const next = getHolidaysForYear(2028).find(holiday => holiday.id === "kitchen-gods-day");
  assert.equal(getDateKey(next.date), "2028-01-19");
});

test("New Year decorations do not misclassify December or January as spring", () => {
  for (const [month, day] of [[12, 31], [1, 1], [1, 2]]) {
    const info = calculateDateSeason(civilDate(2027, month, day), holidays2027);
    assert.equal(info.baseSeason, "winter");
    assert.equal(info.festive, "newyear");
    if (month !== 1 || day !== 1) assert.match(info.badgeLabel, /31\/12 - 02\/01/);
  }
  assert.equal(calculateDateSeason(civilDate(2027, 1, 3), holidays2027).festive, "none");
  const holiday = holidays2027.find(holiday => holiday.id === "new-year");
  assert.equal(getSeasonAppearance(holiday.season, holiday).baseSeason, "winter");
});

test("Tet's decoration window follows lunar dates, not a fixed solar-year table", () => {
  for (const [month, day, festive] of [[1, 26, "none"], [1, 27, "tet"], [2, 15, "tet"], [2, 16, "spring-natural"]]) {
    assert.equal(calculateDateSeason(civilDate(2027, month, day), holidays2027).festive, festive);
  }
  const tet2028 = getHolidaysForYear(2028).find(holiday => holiday.id === "lunar-new-year");
  assert.equal(getDateKey(tet2028.date), "2028-01-26");
  assert.equal(tet2028.season, "winter");
  assert.equal(calculateDateSeason(tet2028.date).festive, "tet");
});

test("Christmas decoration boundaries are separate from the actual holiday", () => {
  for (const [day, festive] of [[14, "none"], [15, "noel"], [26, "noel"], [27, "none"]]) {
    assert.equal(calculateDateSeason(civilDate(2027, 12, day), holidays2027).festive, festive);
  }
  assert.equal(calculateDateSeason(civilDate(2027, 12, 25), holidays2027).badgeLabel, "Giáng sinh");
  assert.equal(calculateDateSeason(civilDate(2027, 12, 22), holidays2027).badgeLabel, "Ngày thành lập QĐND Việt Nam");
  assert.equal(getSeasonAppearance("winter").festive, "none");
});

test("coincident holidays are both named and matching uses the device's civil day", () => {
  const date = civilDate(2027, 2, 6);
  const first = holidays2027.find(holiday => holiday.id === "lunar-new-year");
  const second = { ...first, id: "coincident", name: "Dịp trùng ngày" };
  for (const hour of [0, 12, 23]) {
    const info = calculateDateSeason(civilDate(2027, 2, 6, hour), [first, second]);
    assert.equal(info.badgeLabel, "Tết Nguyên đán · Dịp trùng ngày");
    assert.equal(info.baseSeason, getSeasonForDate(date));
  }
});

test("birthday decorations activate only on April 17 every year and support manual preview", () => {
  for (const year of [2026, 2027, 2028, 2030]) {
    const holidays = getHolidaysForYear(year);
    const birthday = holidays.find(holiday => holiday.id === "birthday");
    assert.ok(birthday);
    assert.equal(getDateKey(birthday.date), `${year}-04-17`);
    assert.equal(birthday.calendar, "solar");
    assert.equal(birthday.season, "spring");
    const preview = getSeasonAppearance(birthday.season, birthday);
    assert.equal(preview.festive, "birthday");
    assert.equal(preview.badgeLabel, "Sinh nhật");
    for (const hour of [0, 12, 23]) {
      const info = calculateDateSeason(civilDate(year, 4, 17, hour), holidays);
      assert.equal(info.festive, "birthday");
      assert.equal(info.baseSeason, "spring");
      assert.match(info.badgeLabel, /Sinh nhật/);
      assert.equal(info.badgeIcon, preview.badgeIcon);
    }
    for (const day of [16, 18]) {
      assert.equal(calculateDateSeason(civilDate(year, 4, day), holidays).festive, "spring-natural");
    }
    assert.equal(getSeasonAppearance("spring").festive, "spring-natural");
  }
});

test("birthday keeps its frame when a lunar occasion falls on the same date", () => {
  const birthday = holidays2027.find(holiday => holiday.id === "birthday");
  const other = { ...birthday, id: "coincident-lunar", name: "Dịp âm lịch trùng ngày", calendar: "lunar", festive: undefined };
  const info = calculateDateSeason(birthday.date, [other, birthday]);
  assert.equal(info.festive, "birthday");
  assert.equal(info.badgeLabel, "Dịp âm lịch trùng ngày · Sinh nhật");
});

test("invalid dates and unsupported years are rejected explicitly", () => {
  assert.throws(() => getSeasonForDate(new Date(NaN)), RangeError);
  assert.throws(() => getVietnameseLunarDate(new Date(NaN)), RangeError);
  for (const year of [NaN, 2027.5, 1799, 2200]) assert.throws(() => getHolidaysForYear(year), RangeError);
});
