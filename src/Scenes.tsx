import { useEffect, useState } from "react";
import { type Page, type Row, tr, sum, progress, today } from "./model";
export function Clock() {
  const [time, tick] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const hour = (time.getUTCHours() + 6) % 24;
  const phase = hour < 5 || hour >= 19 ? 3 : hour < 12 ? 0 : hour < 16 ? 1 : 2;
  return (
    <>
      <div aria-hidden className={"weather phase" + phase}>
        <div className="clouds" />
        <span>
          <svg viewBox="0 0 90 30" style={{ width: 78, height: 28 }}>
            <path
              d="M0 9q10 0 16 8 4-8 14-9-9 3-14 13Q11 13 0 9m40 9q8 0 11 5 4-7 12-7-9 4-12 11zm25-16q7 0 10 5 4-6 11-6-7 3-11 9z"
              fill="#253361"
            />
          </svg>
        </span>
      </div>
      <h1>
        {tr(
          [
            "Good morning, Rafi.|শুভ সকাল, রাফি।",
            "Good afternoon, Rafi.|শুভ দুপুর, রাফি।",
            "Good evening, Rafi.|শুভ সন্ধ্যা, রাফি।",
            "Good night, Rafi.|শুভ রাত্রি, রাফি।",
          ][phase],
        )}
      </h1>
      <time>
        {time.toLocaleTimeString(document.documentElement.lang, {
          timeZone: "Asia/Dhaka",
        })}
      </time>
      <p>
        {tr(
          [
            "Start with one small win.|ছোট একটি সাফল্য দিয়ে শুরু হোক।",
            "Make room for curiosity.|নতুন কিছু শেখার সময় রাখো।",
            "One page today, a chapter soon.|এক পাতা থেকেই অধ্যায়ের শুরু।",
            "Progress grows with practice.|চর্চায় উন্নতি।",
            "Give your best idea ten minutes.|সেরা ভাবনাকে দশ মিনিট দাও।",
            "Rest is part of the rhythm.|বিশ্রামও দরকার।",
            "Remember how far you’ve come.|কতটা এগিয়েছ মনে করো।",
          ][Math.floor(Date.parse(today()) / 86400000) % 7],
        )}
      </p>
    </>
  );
}
export const seasons = [
  "Winter|শীত",
  "Spring|বসন্ত",
  "Summer|গ্রীষ্ম",
  "Monsoon|বর্ষা",
  "Autumn|শরৎ",
  "Late autumn|হেমন্ত",
];
export const season = (d: string) =>
  Math.floor((Number(d.slice(5, 7)) % 12) / 2);
export function Scene({
  p,
  rows,
  date,
}: {
  p: Page;
  rows: Row[];
  date: string;
}) {
  const n = season(date),
    saved = sum(rows, "saving"),
    goals = rows.filter((r) => r.page === "goals"),
    g = goals.length
      ? goals.reduce((a, x) => a + progress(rows, x), 0) / goals.length
      : 0;
  const leaves = Math.min(19, 3 + Math.floor(Math.sqrt(saved / 50)));
  return (
    <svg aria-hidden="true" className="scene" viewBox="0 0 410 180">
      <defs>
        <linearGradient id="shine" x2=".7" y2="1">
          <stop stopColor="#fff4c2" />
          <stop offset="1" stopColor="#ff935b" />
        </linearGradient>
        <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" fill="#fff" opacity=".25" />
        </pattern>
      </defs>
      <rect width="410" height="180" fill="url(#dots)" />
      <circle cx="249" cy="96" r="80" fill="#ffffff16" />
      <circle cx="249" cy="96" r="63" fill="#ffffff14" />
      <ellipse cx="245" cy="157" rx="148" ry="10" fill="#10143d33" />
      {p === "finance" ? (
        <>
          <path fill="#ffb07a" d="M217 115h71l-10 41h-51Z" />
          <path stroke="#62eeb6" strokeWidth="6" d="M252 115V51" />
          {Array.from({ length: leaves }, (_, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (253 + Math.sin(i * 2.4) * Math.sqrt(i) * 12) +
                " " +
                (65 + Math.cos(i * 2.4) * Math.sqrt(i) * 10) +
                ")"
              }
            >
              <ellipse
                className="bob"
                rx="20"
                ry="14"
                fill={["#74ecb7", "#35c598", "#adf38a"][i % 3]}
              />
            </g>
          ))}
          {[151, 343, 248].map((x, i) => (
            <g
              key={x}
              transform={"translate(" + x + " " + [102, 67, 45][i] + ")"}
            >
              <g className="bob">
                <circle
                  r="22"
                  fill="url(#shine)"
                  stroke="#ffdf7c"
                  strokeWidth="4"
                />
                <text textAnchor="middle" y="9" fontSize="27" fill="#a34b1e">
                  ৳
                </text>
              </g>
            </g>
          ))}
        </>
      ) : p === "books" ? (
        <>
          <path stroke="#b36b43" strokeWidth="12" d="M84 153H395" />
          {[
            "#169c99",
            "#ffd282",
            "#fe895e",
            "#7798dc",
            "#ffe5af",
            "#ec6580",
            "#75bdaa",
          ].map((fill, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (112 + i * 34) +
                " 147) rotate(" +
                (i === 6 ? 17 : 0) +
                ")"
              }
            >
              <rect
                width="32"
                height={90 + (i % 3) * 17}
                y={-90 - (i % 3) * 17}
                rx="4"
                fill={fill}
              />
              <path
                stroke="#55384b"
                strokeWidth="3"
                d="M4 -12H28M4 -18H28M5 -80H27"
              />
            </g>
          ))}
          <path
            className="bob"
            d="M186 20h20v61l-10-10-10 10z"
            fill="#b92148"
          />
        </>
      ) : p === "movies" ? (
        <>
          <g transform="rotate(-8 230 110)">
            <rect
              x="143"
              y="64"
              width="180"
              height="86"
              rx="7"
              fill="#17152b"
            />
            <path
              stroke="#fff1dc"
              strokeWidth="3"
              d="M162 94h142M162 126h142M212 94v32M263 94v32"
            />
            <g className="bob">
              <path d="M141 60L313 26" stroke="#19182a" strokeWidth="22" />
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  transform={"translate(" + i * 34 + " " + -i * 6.7 + ")"}
                  stroke="#ffefdd"
                  strokeWidth="13"
                  d="M148 48l16 17"
                />
              ))}
            </g>
          </g>
          <path
            fill="url(#shine)"
            d="M329 69l10 28 30 2-23 19 7 30-24-17-25 17 8-30-24-19 30-2z"
          />
        </>
      ) : p === "goals" || p === "milestones" || p === "calendar" ? (
        <>
          <circle className="bob" cx="308" cy="55" r="36" fill="url(#shine)" />
          <path fill="#c0e7ff" d="M42 165l128-104 60 50 97-67 89 121Z" />
          <path
            fill="#457d9c"
            d="M42 165L170 61l-32 64 87-16 102-65-23 74 112 47Z"
          />
          <path fill="#174363" d="M56 179L256 40l154 139Z" />
          <path fill="#fff9e7" d="M207 74l49-34 43 39-43-15-12 12-7-10Z" />
          {p !== "calendar" ? (
            <>
              <path
                stroke="white"
                strokeDasharray="4 6"
                fill="none"
                strokeWidth="3"
                d="M104 161L256 46"
              />
              <g
                style={{
                  transform:
                    "translate(" +
                    (104 + 1.52 * g) +
                    "px," +
                    (161 - 1.15 * g) +
                    "px)",
                  transition: "transform 1s",
                }}
              >
                <circle r="7" fill="#ffca56" />
                <path stroke="#fff" d="M0 0v-33" />
                <path fill="#ff6753" d="M0-33l27 7-27 9Z" />
              </g>
            </>
          ) : (
            Array.from({ length: 24 }, (_, i) => (
              <text
                className="drift"
                key={i}
                style={{ animationDelay: -i * 0.31 + "s" }}
                x={110 + i * 12}
                y={0}
                fill={
                  ["#fff", "#ff99ce", "#ffcf56", "#8feaff", "#fff", "#ffba54"][
                    n
                  ]
                }
              >
                {["❄", "✿", "☀", "╱", "❀", "❧"][n]}
              </text>
            ))
          )}
        </>
      ) : p === "bcs" || p === "academic" ? (
        <>
          <circle
            cx="262"
            cy="67"
            r="45"
            fill={p === "bcs" ? "#ff6261" : "#ffd26e"}
          />
          {p === "bcs" ? (
            <>
              <path
                fill="#d4d7c7"
                d="M98 146V84l65-11v73zm69 0V60l46-15v101zm105 0V56l42 11v79zm46 0V80l62 12v54z"
              />
              <path fill="#efe8da" d="M214 146V44h57v102" />
              <circle cx="242" cy="81" r="23" fill="#265b58" />
              <path
                fill="#265b58"
                d="M113 125l32-36v36zm60-45h31v25h-31zm152 8 41 42h-41z"
              />
            </>
          ) : (
            <>
              <path
                fill="#ffdfac"
                d="M104 76L243 24l139 52zM105 139h274v9H105Z"
              />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                  key={i}
                  x={125 + i * 43}
                  y="81"
                  width="22"
                  height="54"
                  fill="#fff6d7"
                />
              ))}
              <circle cx="242" cy="56" r="12" fill="#9c724c" />
            </>
          )}
          <path d="M90 152h300" stroke="#ffefbd" strokeWidth="7" />
        </>
      ) : p === "journal" ? (
        <>
          <rect x="132" y="15" width="195" height="123" rx="9" fill="#e4c891" />
          <rect x="140" y="22" width="179" height="108" rx="5" fill="#4b657b" />
          <circle cx="282" cy="53" r="21" fill="#ffe6ad" />
          <path fill="#284b54" d="M140 130V88l39-36 57 60 41-41 42 39v20Z" />
          {Array.from({ length: 18 }, (_, i) => (
            <g key={i} transform={"translate(" + (151 + i * 9) + " 0)"}>
              <path
                className="drop"
                style={{ animationDelay: -i * 0.29 + "s" }}
                d="M0 24l-4 13"
                stroke="#cde4ed"
              />
            </g>
          ))}
          <path stroke="#e4c891" strokeWidth="6" d="M226 18v117M136 76h187" />
          <path stroke="#704639" strokeWidth="18" d="M82 154h309" />
          <path
            d="M137 101q38-10 89 8 44-17 81-9l12 48q-47-7-93 9-50-16-102-9Z"
            fill="#fff4d8"
          />
          <path
            stroke="#b5a288"
            d="M226 109v48m-80-42 67 7m-70 4 68 7m30-13 53-8m-52 20 54-9"
          />
          <path fill="#f69851" d="M319 111h39v36h-39Z" />
          <path
            className="bob"
            d="M335 103q19-10 1-26"
            stroke="#fff9"
            strokeWidth="3"
            fill="none"
          />
        </>
      ) : p === "settings" ? (
        <>
          <circle cx="203" cy="89" r="66" fill="#a4e0ff" />
          <circle cx="203" cy="68" r="24" fill="#1d416b" />
          <path d="M162 125a41 31 0 0182 0" fill="#1d416b" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={"translate(276 " + (56 + 34 * i) + ")"}>
              <path stroke="white" strokeWidth="5" d="M0 0h100" />
              <circle
                className="bob"
                cx={[24, 71, 45][i]}
                r="11"
                fill={["#7ee1d8", "#ffbb6a", "#f595ab"][i]}
              />
            </g>
          ))}
        </>
      ) : p === "reviews" ? (
        <>
          {[61, 83, 54, 102, 129].map((h, i) => (
            <rect
              key={i}
              x={145 + 41 * i}
              y={154 - h}
              width="31"
              rx="9"
              height={h}
              fill={["#7ee1d8", "#ffbb6a", "#f595ab", "#b5b7ff", "#ffe49e"][i]}
              className="rise"
              style={{ animationDelay: i * 0.1 + "s" }}
            />
          ))}
        </>
      ) : (
        <>
          <rect
            x="147"
            y="31"
            width="175"
            height="110"
            rx="9"
            fill={p === "fde" ? "#081934" : "#fff6df"}
            stroke="#acc8ed"
            strokeWidth="6"
          />
          {p === "fde" ? (
            <>
              <text
                x="165"
                y="68"
                fill="#7bfbd4"
                fontFamily="monospace"
                fontSize="19"
              >
                &gt; npm run dev
              </text>
              <text x="165" y="105" fill="#84c3ff" fontSize="25">
                {"{ ... }"}
              </text>
              <rect
                x="238"
                y="89"
                width="9"
                height="18"
                className="cursor"
                fill="#8fefd1"
              />
            </>
          ) : (
            <>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={"translate(169 " + (52 + i * 28) + ")"}>
                  <path
                    stroke="#3cb896"
                    strokeWidth="5"
                    fill="none"
                    d="M0 6l6 6L18 0"
                  />
                  <rect
                    x="32"
                    width={96 - i * 16}
                    height="9"
                    rx="4"
                    fill="#b0bfda"
                  />
                </g>
              ))}
            </>
          )}
          <path d="M77 151h310" stroke="#e7b07f" strokeWidth="13" />
          <path d="M322 105h33v40h-33z" fill="#ffb455" />
          <path
            d="M355 113q26 8 0 20"
            stroke="#ffb455"
            strokeWidth="6"
            fill="none"
          />
          <path
            className="bob"
            d="M332 94q21-12 3-28"
            fill="none"
            stroke="#ffffff99"
            strokeWidth="4"
          />
          <g className="bob">
            <path
              fill="#60e7ab"
              d="M114 117Q53 47 112 81Q117 26 128 92Q186 53 114 117Z"
            />
          </g>
          <path fill="#fa9064" d="M93 110h48l-7 35h-34Z" />
        </>
      )}
    </svg>
  );
}
