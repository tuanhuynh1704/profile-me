"use client";

import { useId } from "react";
import styles from "./HolidayPortraitFrame.module.css";

export type Holiday = "spring-natural" | "tet" | "newyear" | "summer" | "autumn" | "winter" | "birthday";

const finishes: Record<Holiday, { metal: string[]; enamel: string[] }> = {
  "spring-natural": {
    metal: ["#ffebdf", "#d58e92", "#fff1e8", "#9f626b", "#efc4b8", "#fff1e5", "#ba777d"],
    enamel: ["#a6d8c2", "#2e7c65", "#164d40", "#79b69a"],
  },
  tet: {
    metal: ["#fff0b3", "#b57524", "#fff3c6", "#8f581f", "#e8bd69", "#fff5d2", "#ba8237"],
    enamel: ["#f06550", "#ac1e2e", "#67121f", "#dc4a38"],
  },
  newyear: {
    metal: ["#fff0b3", "#b57524", "#fff3c6", "#8f581f", "#e8bd69", "#fff5d2", "#ba8237"],
    enamel: ["#53717c", "#192e42", "#0c192b", "#49606b"],
  },
  summer: {
    metal: ["#fff5d9", "#b99a63", "#fff6dc", "#806d49", "#e9d3a2", "#fffbe9", "#b89b69"],
    enamel: ["#c8fff1", "#399a9a", "#145c6d", "#8ad6cf"],
  },
  autumn: {
    metal: ["#ffe2b5", "#a06036", "#f6cb98", "#66372d", "#cc8a53", "#ffe2b2", "#975b39"],
    enamel: ["#bd7950", "#6f392d", "#3b2526", "#a76b42"],
  },
  winter: {
    metal: ["#f6fdff", "#829ba9", "#f3ffff", "#5b7788", "#c5dce3", "#ffffff", "#8da9b7"],
    enamel: ["#c2eee6", "#32736c", "#143f43", "#91c5be"],
  },
  birthday: {
    metal: ["#e5f7ff", "#639bc8", "#f0fbff", "#2e5f96", "#a7d9f1", "#f7fdff", "#5f9fc7"],
    enamel: ["#97dfff", "#248bce", "#174777", "#72c8f2"],
  },
};

export default function HolidayPortraitFrame({ holiday, christmas = false }: { holiday: Holiday; christmas?: boolean }) {
  const id = useId().replace(/:/g, "");
  const spring = holiday === "spring-natural";
  const tet = holiday === "tet";
  const birthday = holiday === "birthday";
  const finish = finishes[holiday];
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <div className={`${styles.frame} ${styles[holiday]}`} data-holiday-frame={holiday}>
      <svg className={styles.art} viewBox="0 0 360 492" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="360" y2="492" gradientUnits="userSpaceOnUse">
            {[0, .15, .32, .5, .72, .88, 1].map((offset, i) => (
              <stop key={offset} offset={offset} stopColor={finish.metal[i]} />
            ))}
          </linearGradient>
          <linearGradient id={`${id}-enamel`} x1="6" y1="0" x2="354" y2="492" gradientUnits="userSpaceOnUse">
            {[0, .26, .6, 1].map((offset, i) => (
              <stop key={offset} offset={offset} stopColor={finish.enamel[i]} />
            ))}
          </linearGradient>
          <radialGradient id={`${id}-petal`} cx="30%" cy="22%" r="85%">
            <stop stopColor={tet ? "#fff7bb" : holiday === "summer" ? "#ffffff" : "#fff0ed"} />
            <stop offset=".42" stopColor={tet ? "#ffdb65" : holiday === "summer" ? "#fffbee" : "#f8b0be"} />
            <stop offset="1" stopColor={tet ? "#d78c16" : holiday === "summer" ? "#d6c1a3" : "#c4577d"} />
          </radialGradient>
          <radialGradient id={`${id}-jade`} cx="25%" cy="20%" r="90%">
            <stop stopColor="#d6f3bc" /><stop offset=".45" stopColor="#68b58b" /><stop offset="1" stopColor="#1d634c" />
          </radialGradient>
          <radialGradient id={`${id}-lantern`} cx="30%" cy="30%" r="80%">
            <stop stopColor="#ffbe7d" /><stop offset=".32" stopColor="#ef5b48" /><stop offset=".75" stopColor="#b51e31" /><stop offset="1" stopColor="#6f1423" />
          </radialGradient>
          <linearGradient id={`${id}-gold`} x1="-15" y1="-20" x2="18" y2="20" gradientUnits="userSpaceOnUse">
            <stop stopColor={birthday ? "#eefaff" : "#fff7cd"} /><stop offset=".4" stopColor={birthday ? "#99d9ff" : "#efd08a"} /><stop offset=".65" stopColor={birthday ? "#347fb4" : "#a36a25"} /><stop offset="1" stopColor={birthday ? "#c2eaff" : "#f9df99"} />
          </linearGradient>
          <filter id={`${id}-depth`} x="-70%" y="-60%" width="240%" height="250%" colorInterpolationFilters="sRGB">
            <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#130e13" floodOpacity=".35" />
          </filter>
          <g id={`${id}-flower`} filter={ref("depth")}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse key={angle} cx="0" cy="-7" rx="5.8" ry="8" transform={`rotate(${angle})`} fill={ref("petal")} stroke={tet ? "#fff0a3" : "#ffdce0"} strokeWidth=".5" />
            ))}
            <circle r="3.4" fill="#d19b38" /><circle cx="-.7" cy="-.9" r="1.7" fill="#fff0b0" />
            {[0, 72, 144, 216, 288].map((angle) => (
              <path key={angle} d="M0 -3 L0 -5" transform={`rotate(${angle})`} stroke="#fff3c0" strokeWidth=".8" strokeLinecap="round" />
            ))}
          </g>
          <g id={`${id}-leaf`}>
            <path d="M0 0 Q-14 -16 -3 -29 Q12 -16 0 0Z" fill={ref("jade")} stroke="#b6d6ac" strokeWidth=".5" />
            <path d="M0 -2 L-2 -24" stroke="#e4f0c8" strokeWidth=".7" opacity=".65" />
          </g>
          <g id={`${id}-star`} filter={ref("depth")}>
            <path d="M0 -21 L6 -7 21 -5 10 5 13 21 0 13 -13 21 -10 5 -21 -5 -6 -7Z" fill={ref("gold")} stroke="#fff0b8" strokeWidth=".6" />
            <path d="M0 -21 L0 1 -21 -5 -6 -7Z M0 1 L13 21 0 13Z M0 1 L21 -5 10 5Z" fill="#fff5cf" opacity=".6" />
            <path d="M0 1 L-13 21 -10 5Z M0 1 L6 -7 0 -21Z" fill="#925a24" opacity=".45" />
          </g>
          {holiday === "birthday" && (
            <>
              <radialGradient id={`${id}-balloon-sun`} cx="28%" cy="22%" r="85%">
                <stop stopColor="#fff8cc" /><stop offset=".4" stopColor="#ffc849" /><stop offset="1" stopColor="#e68a13" />
              </radialGradient>
              <radialGradient id={`${id}-balloon-coral`} cx="28%" cy="22%" r="85%">
                <stop stopColor="#fff1dd" /><stop offset=".4" stopColor="#ff6861" /><stop offset="1" stopColor="#ca304a" />
              </radialGradient>
              <linearGradient id={`${id}-birthday-ribbon`} x1="-15" y1="-20" x2="18" y2="20" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fff6cf" /><stop offset=".4" stopColor="#ffd45c" /><stop offset=".65" stopColor="#df9c20" /><stop offset="1" stopColor="#ffe7a1" />
              </linearGradient>
              <g id={`${id}-balloon`}>
                <ellipse cy="-6" rx="14" ry="18" stroke="#fff1d6" strokeWidth=".7" />
                <path d="M0 12-3 17H3Z" />
                <path d="M-7-16Q-11-11-10-5" stroke="#ffffff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
              </g>
            </>
          )}
          {holiday === "summer" && (
            <>
              <radialGradient id={`${id}-pearl`} cx="30%" cy="20%" r="85%">
                <stop stopColor="#ffffff" /><stop offset=".45" stopColor="#f4e5cc" /><stop offset=".8" stopColor="#c3a98c" /><stop offset="1" stopColor="#876d60" />
              </radialGradient>
              <radialGradient id={`${id}-coral`} cx="25%" cy="20%" r="90%">
                <stop stopColor="#ffe7bc" /><stop offset=".45" stopColor="#ebac78" /><stop offset="1" stopColor="#a85c45" />
              </radialGradient>
              <g id={`${id}-shell`} filter={ref("depth")}>
                <path d="M-10 17 C-12 5-28-1-22-14 Q-18-22-12-18 Q-5-29 1-20 Q12-27 15-17 Q28-16 22-5 C19 3 9 7 10 17 Q0 23-10 17Z" fill={ref("pearl")} stroke="#fff5de" strokeWidth=".8" />
                <path d="M-7 16 Q-11-1-19-14 M-3 17 Q-5-1-10-18 M1 17 V-19 M4 16 Q8-1 12-18 M7 15 Q16 0 20-11" stroke="#ab8b75" strokeOpacity=".6" strokeWidth="1" />
                <path d="M-8 18 Q0 22 8 18" stroke="#fff7e5" strokeWidth="2" />
              </g>
            </>
          )}
          {holiday === "autumn" && (
            <>
              <linearGradient id={`${id}-maple`} x1="-18" y1="-25" x2="19" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffe0a0" /><stop offset=".45" stopColor="#d99143" /><stop offset="1" stopColor="#8b432b" />
              </linearGradient>
              <linearGradient id={`${id}-maple-red`} x1="-18" y1="-25" x2="19" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f4bc8b" /><stop offset=".45" stopColor="#bb583d" /><stop offset="1" stopColor="#662d32" />
              </linearGradient>
              <path id={`${id}-maple-shape`} d="M0-27 5-17 11-19 10-8 24-16 21-5 29-2 17 6 18 14 5 12 0 23-5 12-18 14-17 6-29-2-21-5-24-16-10-8-11-19-5-17Z" />
              <radialGradient id={`${id}-acorn`} cx="28%" cy="25%" r="80%">
                <stop stopColor="#eed0a0" /><stop offset=".5" stopColor="#b9824e" /><stop offset="1" stopColor="#694532" />
              </radialGradient>
            </>
          )}
          {holiday === "winter" && (
            <>
              <linearGradient id={`${id}-snow`} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#ffffff" /><stop offset=".55" stopColor="#e3f5fc" /><stop offset="1" stopColor="#95c4d9" />
              </linearGradient>
              <radialGradient id={`${id}-velvet`} cx="25%" cy="20%" r="85%">
                <stop stopColor="#fa9d8b" /><stop offset=".35" stopColor="#ce4b4e" /><stop offset=".75" stopColor="#962c41" /><stop offset="1" stopColor="#5a2030" />
              </radialGradient>
              <g id={`${id}-snowflake`} stroke={ref("snow")} strokeWidth="1.6" strokeLinecap="round" filter={ref("depth")}>
                {[0, 60, 120, 180, 240, 300].map(angle => (
                  <path key={angle} d="M0 0V-20 M0-10-5-15 M0-10 5-15 M0-16-3-19 M0-16 3-19" transform={`rotate(${angle})`} />
                ))}
                <circle r="3" fill="#ffffff" strokeWidth=".7" />
              </g>
              <g id={`${id}-pine`}>
                <path d="M-35 0Q0-6 35 0" stroke="#8e8265" strokeWidth="2" />
                {[-24, -12, 0, 12, 24].map(x => (
                  <path key={x} d={`M${x} -2l-9-11 M${x} -2l-10 9 M${x + 4} -2l-5-14 M${x + 4} -2l-5 11`} stroke={ref("jade")} strokeWidth="2.8" strokeLinecap="round" />
                ))}
                <path d="M-24-3-31-11 M0-4-5-15 M23-2 18-13" stroke="#e5f2ed" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            </>
          )}
        </defs>

        <rect x="9" y="14" width="342" height="470" rx="31" stroke="#0b1115" strokeOpacity=".5" strokeWidth="13" />
        <rect x="9" y="9" width="342" height="474" rx="31" stroke={ref("metal")} strokeWidth="12" />
        <rect x="9" y="9" width="342" height="474" rx="31" stroke={ref("enamel")} strokeWidth="7" />
        <rect x="9" y="9" width="342" height="474" rx="31" stroke={birthday ? "#e4f5ff" : "#fff3cd"} strokeOpacity=".28" strokeWidth=".7" />
        <rect x="16" y="16" width="328" height="460" rx="24" stroke={ref("metal")} strokeWidth="1.5" />
        <path d="M9 80 V39 Q9 9 39 9 H105 M255 483 H321 Q351 483 351 453 V413" stroke={birthday ? "#ecf9ff" : "#fff5d9"} strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />

        {spring || tet ? (
          <>
            <g className={styles.branch}>
              <path d="M-1 104 Q9 47 26 21 Q48 1 104 5 M10 51 Q-6 32 -5 10 M38 14 Q49 -2 69 -8" stroke={ref("metal")} strokeWidth="3" strokeLinecap="round" />
              {[[5, 65, -35], [21, 31, -50], [48, 9, 65], [80, 4, 75], [7, 94, 28]].map(([x, y, angle], i) => (
                <use key={`leaf-${i}`} href={`#${id}-leaf`} transform={`translate(${x} ${y}) rotate(${angle}) scale(.65)`} />
              ))}
              {[[5, 25, 1.2], [33, 8, 1], [65, 2, .68], [9, 64, .64], [97, 6, .43]].map(([x, y, scale], i) => (
                <use key={`flower-${i}`} href={`#${id}-flower`} transform={`translate(${x} ${y}) rotate(${i * 31}) scale(${scale})`} />
              ))}
            </g>
            <g>
              <path d="M264 484 Q315 493 343 466 Q355 450 355 420" stroke={ref("metal")} strokeWidth="2.5" strokeLinecap="round" />
              <use href={`#${id}-leaf`} transform="translate(317 484) rotate(-60) scale(.8)" />
              <use href={`#${id}-leaf`} transform="translate(346 460) rotate(30) scale(.7)" />
              <use href={`#${id}-flower`} transform="translate(349 476) scale(1.1)" />
              <use href={`#${id}-flower`} transform="translate(321 487) rotate(25) scale(.7)" />
              <use href={`#${id}-flower`} transform="translate(354 444) scale(.52)" />
            </g>
          </>
        ) : holiday === "newyear" ? (
          <>
            <path d="M26 8 Q16 44 2 63 M351 409 Q333 453 294 482" stroke={ref("metal")} strokeWidth="2" />
            <path d="M40 7 Q33 38 8 49 M350 434 Q338 468 316 483" stroke="#e2eef1" strokeOpacity=".7" strokeWidth=".8" />
            <g className={styles.starCluster}>
              <use href={`#${id}-star`} transform="translate(345 11) rotate(14) scale(1.05)" />
              <use href={`#${id}-star`} transform="translate(317 3) rotate(-14) scale(.48)" />
              <use href={`#${id}-star`} transform="translate(357 47) rotate(26) scale(.44)" />
            </g>
            <use href={`#${id}-star`} transform="translate(12 474) rotate(-12) scale(.86)" />
            <use href={`#${id}-star`} transform="translate(41 487) rotate(15) scale(.42)" />
            {[48, 142, 236, 330, 424].map((y, i) => (
              <g key={y}>
                <circle cx="9" cy={y} r="2.1" fill={i % 2 ? "#b5dce5" : "#fff0bc"} />
                <circle cx="351" cy={492 - y} r="2.1" fill={i % 2 ? "#fff0bc" : "#b5dce5"} />
              </g>
            ))}
            <g stroke={ref("gold")} strokeWidth="1.3" strokeLinecap="round" className={styles.sparkle}>
              <path d="M58 -3 V9 M52 3 H64 M304 477 V491 M297 484 H311 M173 4 V14 M168 9 H178 M238 479 V489 M233 484 H243" />
            </g>
          </>
        ) : null}

        {holiday === "birthday" && (
          <>
            <rect x="11" y="11" width="338" height="470" rx="29" stroke="#e4f5ff" strokeOpacity=".8" strokeWidth="1" strokeDasharray="1 7" strokeLinecap="round" />
            <g data-birthday-ornament="bunting" filter={ref("depth")}>
              <path d="M66 5Q180 37 300 5" stroke={ref("gold")} strokeWidth="1.3" strokeLinecap="round" />
              {["#58a9e8", "#91d7f6", "#b9e8ff", "#e8f7ff", "#b9e8ff", "#91d7f6", "#58a9e8"].map((color, i) => (
                <path key={i} d="M-9 0H9L0 17Z" transform={`translate(${93 + i * 29} ${12 + (3 - Math.abs(3 - i)) * 2.5}) rotate(${(3 - i) * 4})`} fill={color} stroke="#e4f5ff" strokeWidth=".65" />
              ))}
            </g>
            <g data-birthday-ornament="balloons">
              <path d="M344 94Q336 104 345 115" stroke={ref("gold")} strokeWidth="1" strokeLinecap="round" />
              <g className={styles.birthdayBalloons} data-birthday-balloon="coral">
                <path d="M333 28Q317 62 344 94" stroke={ref("gold")} strokeWidth="1" strokeLinecap="round" />
                <use href={`#${id}-balloon`} transform="translate(331 15) rotate(-18)" fill={ref("balloon-coral")} filter={ref("depth")} />
              </g>
              <g className={`${styles.birthdayBalloons} ${styles.birthdayBalloonSun}`} data-birthday-balloon="sun">
                <path d="M356 36Q371 61 344 94" stroke={ref("gold")} strokeWidth="1" strokeLinecap="round" />
                <use href={`#${id}-balloon`} transform="translate(355 24) rotate(14)" fill={ref("balloon-sun")} filter={ref("depth")} />
              </g>
              <path d="M344 94Q328 83 332 93Q335 100 344 94Q359 83 355 93Q352 100 344 94 M344 94 337 104 M344 94 352 103" stroke={ref("gold")} strokeWidth="2" strokeLinecap="round" />
            </g>
            <g data-birthday-ornament="gift" transform="translate(13 476) rotate(-12)" filter={ref("depth")}>
              <rect x="-16" y="-13" width="33" height="31" rx="3" fill="#9457ec" stroke="#e5ccff" strokeWidth=".8" />
              <rect x="-19" y="-17" width="39" height="9" rx="2" fill="#b38aff" stroke="#f0ddff" strokeWidth=".8" />
              <path d="M-3-17H4V18H-3Z" fill={ref("birthday-ribbon")} />
              <path d="M0-17C-25-17-16-36-5-23L0-17C25-17 16-36 5-23Z" fill={ref("birthday-ribbon")} stroke="#fff0b3" strokeWidth=".7" />
              <path d="M-12-4V12" stroke="#f5e9ff" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round" />
            </g>
            <g data-birthday-ornament="cake" transform="translate(345 477) rotate(8)" filter={ref("depth")}>
              <rect x="-21" y="-10" width="42" height="26" rx="5" fill="#f89a40" stroke="#ffe2ab" strokeWidth=".8" />
              <path d="M-21-6V-9Q-21-14-16-14H16Q21-14 21-9V-5Q17 2 13-4Q9-9 5-3Q0 4-5-3Q-9-9-13-4Q-17 2-21-6Z" fill="#fff7e6" stroke="#fffdfa" strokeWidth=".7" />
              <path d="M-18 8H18" stroke="#ffce65" strokeWidth="3" />
              {[-11, 0, 11].map((x, i) => (
                <g key={x}>
                  <rect x={x - 1.6} y="-26" width="3.2" height="12" rx="1" fill={["#27b9d4", "#9b5de5", "#36c990"][i]} />
                  <path className={styles.birthdayFlame} data-birthday-flame={i} d={`M${x}-28Q${x - 5}-31 ${x}-37Q${x + 5}-31 ${x}-28Z`} fill={ref("birthday-ribbon")} />
                </g>
              ))}
              <path d="M-26 17H26" stroke={ref("birthday-ribbon")} strokeWidth="3" strokeLinecap="round" />
            </g>
            <g data-birthday-ornament="date" transform="translate(180 483)" filter={ref("depth")}>
              <rect x="-33" y="-10" width="66" height="20" rx="10" fill="#164d78" stroke={ref("gold")} strokeWidth="1.4" />
              <text textAnchor="middle" y="4" fill="#eaf8ff" fontSize="11" fontWeight="700" letterSpacing="1.5">17 / 04</text>
            </g>
            {[[8, 136, -20], [351, 159, 20], [9, 327, 25], [352, 374, -25]].map(([x, y, angle], i) => (
              <g key={y} transform={`translate(${x} ${y}) rotate(${angle})`}>
                <rect x="-2" y="-4" width="4" height="8" rx="1" fill={i % 2 ? "#8ccbf3" : "#c9eeff"} />
                <circle cx={i % 2 ? -7 : 7} cy="13" r="2" fill="#54a7e1" />
              </g>
            ))}
            <g className={styles.sparkle} stroke={ref("gold")} strokeWidth="1.4" strokeLinecap="round">
              <path d="M10 209V223M3 216H17 M351 269V281M345 275H357 M81 478V488M76 483H86 M271 478V488M266 483H276" />
            </g>
          </>
        )}

        {holiday === "summer" && (
          <>
            <rect x="11" y="11" width="338" height="470" rx="29" stroke="#f8e8bf" strokeOpacity=".7" strokeWidth="1" strokeDasharray="2 4" />
            <g className={styles.palm} transform="translate(10 13)" filter={ref("depth")}>
              <path d="M-4 41Q-7 7 7-6Q37-27 82-12 Q41-15 7-6 Q40-5 64 8 Q27 4 7-6 Q22-28 46-31 Q17-25 7-6 Q-13 12-15 38Q-19 8 7-6" fill={ref("jade")} stroke="#afd6ac" strokeWidth=".65" />
              <path d="M-4 41Q-6 12 7-6L76-13 M7-6 57 6 M7-6 40-28" stroke="#d2e9b8" strokeOpacity=".7" strokeWidth=".8" />
            </g>
            <use href={`#${id}-flower`} transform="translate(348 15) rotate(18) scale(1.05)" />
            <use href={`#${id}-leaf`} transform="translate(346 15) rotate(55) scale(.7)" />
            <use href={`#${id}-flower`} transform="translate(355 43) rotate(-12) scale(.55)" />
            <g className={styles.tide}>
              <path d="M29 479Q66 465 109 479T193 479T277 479Q312 468 333 479" stroke="#79d2d6" strokeWidth="5" strokeOpacity=".7" strokeLinecap="round" />
              <path d="M29 476Q66 462 109 476T193 476T277 476Q312 465 333 476" stroke="#e2fcf5" strokeWidth="1.4" strokeOpacity=".85" strokeLinecap="round" />
            </g>
            <use href={`#${id}-shell`} transform="translate(13 476) rotate(-27) scale(.95)" />
            <g transform="translate(346 477) rotate(15) scale(.9)" filter={ref("depth")}>
              <path d="M0-23C3-24 5-10 8-7C12-6 24-8 25-4C25 0 13 4 11 8C10 13 18 24 14 26C10 29 3 17 0 16C-4 17-11 29-15 26C-18 23-10 12-12 8C-14 4-27 2-26-3C-25-7-13-6-8-8C-5-12-4-24 0-23Z" fill={ref("coral")} stroke="#f9d9b1" strokeWidth=".7" />
              <path d="M0-18V7 M-20-2 0 7 19-3 M-11 21 0 7 11 22" stroke="#fce2bd" strokeWidth="1.2" strokeLinecap="round" strokeDasharray=".6 3" />
              <circle cy="6" r="2.6" fill="#f5d3a2" />
            </g>
            {[[8, 142, 3], [8, 268, 2.5], [352, 184, 2.8], [352, 321, 3], [40, 487, 3.8]].map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={ref("pearl")} />
            ))}
          </>
        )}

        {holiday === "autumn" && (
          <>
            <path d="M3 100Q-3 48 25 18Q49-2 96 3 M268 485Q319 492 346 463Q356 448 355 416" stroke={ref("metal")} strokeWidth="3" strokeLinecap="round" />
            <path d="M9 68Q-8 43-10 20 M320 481Q342 492 363 478" stroke="#a77a4e" strokeWidth="1.5" strokeLinecap="round" />
            {[[8, 16, -35, 1.05], [40, 3, 8, .75], [4, 53, -63, .57], [76, 4, 45, .4], [349, 477, 145, 1.05], [318, 487, 100, .72], [353, 443, 185, .55], [278, 484, 65, .4], [9, 203, -40, .38], [351, 300, 150, .38]].map(([x, y, angle, scale], i) => (
              <g key={`maple-${i}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} filter={ref("depth")}>
                <use href={`#${id}-maple-shape`} fill={ref(i % 2 ? "maple" : "maple-red")} stroke="#edbb84" strokeWidth=".5" />
                <path d="M0-25V21 M0-9-19-14 M0-9 19-14 M0 4-18 9 M0 4 18 9" stroke="#ffe0a8" strokeOpacity=".65" strokeWidth=".9" strokeLinecap="round" />
                <path d="M0-25 0 21-5 12-18 14-17 6-29-2-21-5-24-16-10-8-11-19-5-17Z" fill="#552b29" opacity=".13" />
                <path d="M0 20V31" stroke="#bd8b58" strokeWidth="2" strokeLinecap="round" />
              </g>
            ))}
            <g transform="translate(13 478) rotate(-24)" filter={ref("depth")}>
              <path d="M-11-2Q-14 12 0 23Q14 12 11-2Z" fill={ref("acorn")} stroke="#d0a77a" strokeWidth=".6" />
              <path d="M-13 0Q-14-15 0-15Q14-15 13 0Q0 6-13 0Z" fill={ref("metal")} stroke="#9a704e" strokeWidth=".7" />
              <path d="M-9-6-4-2 1-7 6-2 10-6 M-5-11 0-7 5-11 M0-15 3-21" stroke="#785139" strokeWidth="1.1" strokeLinecap="round" />
              <path d="M-7 7Q-6 14-1 17" stroke="#fce4bc" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          </>
        )}

        {holiday === "winter" && (
          <>
            <path d="M35 3Q62-4 90 2T145 2T202 2T260 2T322 3Q338 3 342 16Q332 9 320 11Q299 7 285 11Q265 6 247 11Q228 7 210 11Q190 7 172 11Q151 5 132 11Q111 7 94 11Q73 6 56 11Q40 8 29 13Z" fill={ref("snow")} filter={ref("depth")} />
            <path d="M125 9 129 26 133 9 M239 9 242 22 245 9" fill={ref("snow")} opacity=".8" />
            {christmas && (
              <g data-christmas-ornament="hat" transform="translate(17 16) rotate(-12)" filter={ref("depth")}>
                <path d="M-14 1Q-6-30 28-29Q42-23 36-4Q30-14 19-16Q0-9-8 7Z" fill={ref("velvet")} stroke="#efa39c" strokeWidth=".5" />
                <path d="M-9 0Q0-17 21-23" stroke="#f7a29b" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
                <rect x="-20" y="1" width="48" height="11" rx="5.5" fill={ref("snow")} />
                <circle cx="37" cy="-4" r="8" fill={ref("snow")} />
                <path d="M-14 4H21" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}
            <use href={`#${id}-pine`} transform="translate(338 27) rotate(82) scale(.7)" />
            <use href={`#${id}-snowflake`} transform="translate(350 13) rotate(10) scale(.88)" />
            <use href={`#${id}-snowflake`} transform="translate(9 484) rotate(15) scale(.8)" />
            <use href={`#${id}-snowflake`} transform="translate(352 209) rotate(20) scale(.33)" />
            <use href={`#${id}-snowflake`} transform="translate(8 285) rotate(10) scale(.3)" />
            <use href={`#${id}-pine`} transform="translate(320 479) rotate(-24) scale(1.05)" />
            {christmas && (
              <g data-christmas-ornament="baubles" filter={ref("depth")}>
                <path d="M347 432V445 M324 461V472" stroke="#d8c49e" strokeWidth="1.2" />
                <rect x="342" y="443" width="10" height="5" rx="1" fill={ref("metal")} />
                <circle cx="347" cy="462" r="16" fill={ref("velvet")} stroke="#e8b4a4" strokeWidth=".6" />
                <ellipse cx="341" cy="456" rx="4" ry="5" fill="#ffd0bb" opacity=".6" transform="rotate(30 341 456)" />
                <path d="M333 467Q346 476 359 464" stroke="#f0cb8e" strokeWidth="1" />
                <rect x="320" y="469" width="8" height="4" rx="1" fill={ref("metal")} />
                <circle cx="324" cy="483" r="11" fill={ref("gold")} stroke="#fff3cc" strokeWidth=".6" />
                <circle cx="320" cy="479" r="2.5" fill="#ffffff" opacity=".7" />
              </g>
            )}
            {[104, 192, 365, 418].map((y, i) => (
              <g key={`ice-light-${y}`} className={styles.sparkle}>
                <circle cx="9" cy={y} r="2" fill={i % 2 ? "#ffe8b2" : "#e5faff"} />
                <circle cx="351" cy={492 - y} r="2" fill={i % 2 ? "#e5faff" : "#ffe8b2"} />
              </g>
            ))}
          </>
        )}

        {tet && (
          <>
            <g className={styles.lantern} filter={ref("depth")}>
              <path d="M344 1 V25" stroke="#efd08a" strokeWidth="1.5" />
              <rect x="333" y="23" width="22" height="6" rx="2" fill={ref("metal")} />
              <ellipse cx="344" cy="50" rx="22" ry="24" fill={ref("lantern")} stroke="#ffc66d" strokeWidth="1" />
              <ellipse cx="344" cy="50" rx="13" ry="23" stroke="#ffce85" strokeOpacity=".55" />
              <path d="M344 27 V73 M323 46 H365 M324 55 H364" stroke="#ffd193" strokeOpacity=".35" />
              <rect x="334" y="72" width="20" height="5" rx="2" fill={ref("metal")} />
              <path d="M344 77 V92 M339 89 V101 M344 90 V106 M349 89 V101" stroke="#dfb563" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g transform="translate(11 446) rotate(-13)" filter={ref("depth")}>
              <rect x="-16" y="-21" width="33" height="48" rx="5" fill={ref("lantern")} stroke="#f1c36b" strokeWidth="1.3" />
              <path d="M-14 -17 L0 -6 15 -17" stroke="#f4cd82" strokeWidth="1" />
              <path d="M0 -2 L10 8 0 18 -10 8Z" fill={ref("gold")} />
              <path d="M-3 8 H3 M0 5 V11" stroke="#9a2c27" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </>
        )}

        {spring && (
          <g className={styles.butterfly} transform="translate(339 20) rotate(24)">
            <path d="M0 1 Q-25 -25 -25 -9 Q-23 5 -3 6 Q-18 7 -13 17 Q-5 23 1 7" fill={ref("petal")} stroke="#ffe7e7" strokeWidth=".6" />
            <path d="M0 1 Q25 -25 25 -9 Q23 5 3 6 Q18 7 13 17 Q5 23 -1 7" fill={ref("petal")} stroke="#ffe7e7" strokeWidth=".6" />
            <path d="M0 -4 V11 M0 -3 L-4 -9 M0 -3 L4 -9" stroke="#a17354" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}
