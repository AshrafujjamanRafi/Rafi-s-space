import {
  ArrowUpRight,
  Wallet,
  CheckCircle2,
  Target,
  GraduationCap,
  Plus,
} from "lucide-react";
import { type Actions, List } from "./List";
import {
  areas,
  type Page,
  type Row,
  label,
  progress,
  pct,
  sum,
  shift,
  saturday,
  cash,
  tr,
} from "./model";
export function Home({ actions, now }: { actions: Actions; now: string }) {
  const { rows, edit } = actions;
  const by = (p: Page) => rows.filter((r) => r.page === p);
  const tasks = by("tasks")
    .filter((x) => x.day === now)
    .sort((a, b) => Number(a.done) - Number(b.done));
  const goals = by("goals"),
    active = goals.filter((g) => progress(rows, g) < 100),
    library = rows.filter((x) => areas.includes(x.page));
  const week = Array.from({ length: 7 }, (_, i) => shift(saturday(now), i)),
    amounts = week.map((d) => sum(rows.filter((x) => x.day === d))),
    maximum = Math.max(...amounts, 1);
  const lang = document.documentElement.lang;
  function card(
    p: Page,
    icon: React.ReactNode,
    name: string,
    v: string,
    subtitle: string,
  ) {
    return (
      <a href={"#" + p}>
        <div>
          {icon}
          {tr(name)}
          <ArrowUpRight />
        </div>
        <strong>{v}</strong>
        <small>{subtitle}</small>
      </a>
    );
  }
  function panel(p: Page, name: string, data: Row[]) {
    return (
      <section key={p}>
        <h3>
          <a href={"#" + p}>
            {tr(name)} <ArrowUpRight />
          </a>
          <button aria-label={label(p)} onClick={() => edit({ page: p })}>
            <Plus />
          </button>
        </h3>
        {data.length ? (
          <List actions={actions} data={data.slice(0, 3)} />
        ) : (
          <button className="empty" onClick={() => edit({ page: p })}>
            <Plus />
            {tr("Add to |যোগ করুন · ")}
            {label(p)}
          </button>
        )}
      </section>
    );
  }
  return (
    <>
      <div className="metrics">
        {card(
          "tasks",
          <CheckCircle2 />,
          "Today’s tasks|আজকের কাজ",
          tasks.filter((t) => t.done).length + " / " + tasks.length,
          pct(tasks) + tr("% complete|% সম্পন্ন"),
        )}
        {card(
          "finance",
          <Wallet />,
          "Spent today|আজকের ব্যয়",
          cash(amounts[week.indexOf(now)]),
          tr("This month · |এই মাসে · ") +
            cash(sum(rows.filter((x) => x.day?.startsWith(now.slice(0, 7))))),
        )}
        {card(
          "academic",
          <GraduationCap />,
          "Saved resources|সংরক্ষিত তথ্য",
          String(library.length),
          library.filter((x) => x.star).length + tr(" bookmarked| বুকমার্ক"),
        )}
        {card(
          "goals",
          <Target />,
          "Active goals|চলমান লক্ষ্য",
          String(active.length),
          Math.round(
            goals.reduce((s, g) => s + progress(rows, g), 0) /
              (goals.length || 1),
          ) + tr("% overall progress|% মোট অগ্রগতি"),
        )}
      </div>
      <div className="grid overview">
        <section>
          <h3>
            <a href="#finance">
              {tr("Weekly spending|সাপ্তাহিক ব্যয়")} <ArrowUpRight />
            </a>
            <small>
              {week[0].slice(5)} – {week[6].slice(5)}
            </small>
          </h3>
          <strong>{cash(amounts.reduce((a, b) => a + b, 0))}</strong>
          <div className="plot">
            {week.map((d, i) => (
              <div
                key={d}
                title={cash(amounts[i])}
                className={d === now ? "current" : ""}
              >
                <div>
                  <span
                    style={{ height: (amounts[i] / maximum) * 100 + "%" }}
                  />
                </div>
                <small>
                  {new Date(d).toLocaleDateString(lang, { weekday: "short" })}
                </small>
              </div>
            ))}
          </div>
        </section>
        {panel("tasks", "My day|আমার দিন", tasks)}
        {panel("goals", "Goals in progress|চলমান লক্ষ্য", active)}
        {panel(
          "milestones",
          "Upcoming milestones|আসন্ন মাইলফলক",
          by("milestones")
            .filter((x) => !x.done && x.day >= now)
            .reverse(),
        )}
        {panel(
          "academic",
          "Recent learning|সাম্প্রতিক পড়াশোনা",
          rows.filter((x) => areas.includes(x.page)),
        )}
        {panel("journal", "Journal|দিনলিপি", by("journal"))}
        {panel(
          "books",
          "Recently read|সম্প্রতি পড়েছি",
          by("books").filter((x) => x.day),
        )}
        {panel(
          "movies",
          "Recently watched|সম্প্রতি দেখেছি",
          by("movies").filter((x) => x.day),
        )}
      </div>
    </>
  );
}
