import { useState } from "react";
import {
  sum,
  cash,
  pct,
  tr,
  shift,
  saturday,
  today,
  type Row,
  areas,
  label,
} from "./model";
export function Stats({ items }: { items: (string | number)[][] }) {
  return (
    <div className="stats">
      {items.map(([a, b]) => (
        <section key={a}>
          <small>{tr(String(a))}</small>
          <strong>{b}</strong>
        </section>
      ))}
    </div>
  );
}
export function Trends({ data }: { data: Row[] }) {
  const [mode, M] = useState("month");
  const map = new Map<string, number>();
  for (const r of data)
    if (r.kind === "expense") {
      const k =
        mode === "month"
          ? r.day.slice(0, 7)
          : mode === "week"
            ? saturday(r.day)
            : mode === "day"
              ? r.day
              : String(r.category);
      map.set(k, (map.get(k) || 0) + Number(r.amount));
    }
  const max = Math.max(...map.values(), 1);
  return (
    <section>
      <div className="flow">
        {["day|দিন", "week|সপ্তাহ", "month|মাস", "category|বিভাগ"].map((s) => (
          <button
            className={mode === s.split("|")[0] ? "on" : ""}
            key={s}
            onClick={() => M(s.split("|")[0])}
          >
            {tr(s)}
          </button>
        ))}
      </div>
      <div className="bars">
        {[...map].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <progress max={max} value={v} />
            <b>{cash(v)}</b>
          </div>
        ))}
        {!map.size && tr("No expenses|ব্যয় নেই")}
      </div>
    </section>
  );
}
export function Snapshot({
  rows,
  date,
  monthOnly = false,
}: {
  rows: Row[];
  date: string;
  monthOnly?: boolean;
}) {
  const first = date.slice(0, 7) + "-01",
    end = shift(first, 0, 1),
    m = rows.filter((r) => r.day >= first && r.day < end),
    spent = sum(m),
    income = sum(m, "income"),
    saving = sum(m, "saving"),
    budget = sum(m, "budget");
  return (
    <>
      {!monthOnly && (
        <Stats
          items={[
            ["Today|আজ", cash(sum(rows.filter((r) => r.day === date)))],
            [
              "This week|এই সপ্তাহ",
              cash(
                sum(
                  rows.filter(
                    (r) =>
                      r.day >= saturday(date) &&
                      r.day < shift(saturday(date), 7),
                  ),
                ),
              ),
            ],
            ["This month|এই মাস", cash(spent)],
            ["All expenses|সকল ব্যয়", cash(sum(rows))],
          ]}
        />
      )}
      <Stats
        items={[
          ["Income|আয়", cash(income)],
          ["Expenses|ব্যয়", cash(spent)],
          ["Savings|সঞ্চয়", cash(saving)],
          ...(monthOnly
            ? [["Available|অবশিষ্ট", cash(income - spent - saving)]]
            : []),
          ["Budget|বাজেট", cash(budget)],
          ["Budget left|বাকি বাজেট", budget ? cash(budget - spent) : "—"],
        ]}
      />
      {monthOnly && (
        <Stats
          items={[
            [
              "Tasks done|সম্পন্ন কাজ",
              pct(m.filter((r) => r.page === "tasks")) + "%",
            ],
            ["Topics|পাঠ", m.filter((r) => areas.includes(r.page)).length],
            [label("books"), m.filter((r) => r.page === "books").length],
            [label("movies"), m.filter((r) => r.page === "movies").length],
            [label("journal"), m.filter((r) => r.page === "journal").length],
            [
              label("milestones"),
              m.filter((r) => r.page === "milestones" && r.done).length,
            ],
          ]}
        />
      )}
    </>
  );
}
export function Calendar({
  rows,
  date,
  set,
}: {
  rows: Row[];
  date: string;
  set: (v: string) => void;
}) {
  const first = date.slice(0, 7) + "-01",
    start = saturday(first);
  return (
    <section>
      <div className="flow">
        <button onClick={() => set(shift(first, 0, -1))}>‹</button>
        <input
          type="month"
          value={first.slice(0, 7)}
          onChange={(e) => e.target.value && set(e.target.value + "-01")}
        />
        <button onClick={() => set(shift(first, 0, 1))}>›</button>
        <button onClick={() => set(today())}>{tr("Today|আজ")}</button>
      </div>
      <div key={first} className="calendar">
        {tr("Sat Sun Mon Tue Wed Thu Fri|শনি রবি সোম মঙ্গল বুধ বৃহঃ শুক্র")
          .split(" ")
          .map((d) => (
            <small key={d}>{d}</small>
          ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = shift(start, i),
            types = [
              ...new Set(rows.filter((r) => r.day === d).map((r) => r.page)),
            ];
          return (
            <button
              key={d}
              style={{
                boxShadow: types.length
                  ? "inset 0 -4px 0 color-mix(in srgb,var(--blue) " +
                    Math.min(100, types.length * 22) +
                    "%,transparent)"
                  : undefined,
              }}
              className={
                d === date
                  ? "primary"
                  : d.slice(0, 7) !== first.slice(0, 7)
                    ? "dim"
                    : d === today()
                      ? "on"
                      : ""
              }
              onClick={() => set(d)}
            >
              {Number(d.slice(-2))}
              <div>
                {types.map((t) => (
                  <i
                    key={t}
                    title={label(t)}
                    style={{
                      background:
                        "hsl(" + ((t.charCodeAt(1) * 37) % 360) + " 54% 62%)",
                    }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
