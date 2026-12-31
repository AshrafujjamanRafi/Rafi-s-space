import { Reading } from "./Reading";
import { MovieArt, MovieQuote } from "./Movie";
import { useState, useEffect } from "react";
import {
  type Page,
  type Row,
  tr,
  sum,
  pct,
  cash,
  shift,
  saturday,
  progress,
  areas,
  today,
  label,
} from "./model";
import { type Actions, List, EditButton } from "./List";

import { db } from "./api";
import { Eye, EyeOff, ArrowUp, ArrowDown, GripVertical } from "lucide-react";
type Meta = {
  order?: string[];
  favorites?: string[];
  exam?: string;
  markers?: Record<string, string>;
  revision?: Record<string, string>;
};
function Count({ n }: { n: number }) {
  const [v, V] = useState(n);
  useEffect(() => {
    if (document.body.dataset.motion === "off") {
      V(n);
      return;
    }
    const start = performance.now();
    let id = 0;
    function step(t: number) {
      const part = Math.min(1, Math.max(0, (t - start) / 650));
      V(n * (1 - (1 - part) ** 3));
      if (part < 1) id = requestAnimationFrame(step);
    }
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [n]);
  return <>{cash(v)}</>;
}
function Ring({ n, text }: { n: number; text: string }) {
  return (
    <div
      className="ring"
      title={text}
      style={{
        background: "conic-gradient(var(--blue) " + n + "%,var(--line) 0)",
      }}
    >
      <b>{n}%</b>
    </div>
  );
}
function Heat({ rows, end }: { rows: Row[]; end: string }) {
  const dates = Array.from({ length: 84 }, (_, i) => shift(end, i - 83));
  return (
    <section>
      <h3>{tr("Activity · 12 weeks|কার্যক্রম · ১২ সপ্তাহ")}</h3>
      <div className="heat">
        {dates.map((d) => {
          const count = rows.filter((x) => x.day === d).length;
          return (
            <i
              key={d}
              title={d + " · " + count}
              style={{
                opacity: count ? Math.min(1, 0.29 + 0.17 * count) : 0.08,
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
function StyleSettings() {
  const [s, S] = useState(localStorage.font || "15"),
    [off, O] = useState(document.body.dataset.motion === "off");
  return (
    <section>
      <h3>{tr("Personalise|নিজের মতো সাজান")}</h3>
      <div className="flow">
        {["#C6A66B", "#A6A6A6", "#F5F5F0", "#929292", "#666666"].map((c) => (
          <button
            key={c}
            aria-label={c}
            style={{ background: c, width: 48 }}
            onClick={() => {
              localStorage.noirAccent = c;
              document.documentElement.style.setProperty("--choice", c);
            }}
          />
        ))}
        <label>
          Aa · {s}px{" "}
          <input
            type="range"
            min="14"
            max="19"
            value={s}
            onChange={(e) => {
              S(e.target.value);
              localStorage.font = e.target.value;
              document.documentElement.style.fontSize = e.target.value + "px";
            }}
          />
        </label>
        <button
          aria-pressed={!off}
          onClick={() => {
            document.body.dataset.motion = localStorage.motion = off
              ? "on"
              : "off";
            O(!off);
          }}
        >
          {tr("Animations|অ্যানিমেশন")} · {off ? "OFF" : "ON"}
        </button>
      </div>
      <div className="grid">
        {["#050505", "#F5F5F0"].map((c, i) => (
          <button
            key={c}
            style={{
              background: c,
              color: i ? "#050505" : "#F5F5F0",
              height: 84,
            }}
            onClick={() => {
              if (document.documentElement.classList.contains("light") !== !!i)
                document
                  .querySelector<HTMLButtonElement>("header [aria-label=Theme]")
                  ?.click();
            }}
          >
            <b
              style={{
                color: "#050505",
                padding: 9,
                background: "var(--blue)",
                borderRadius: 9,
              }}
            >
              R
            </b>
            {tr(i ? "Light|আলো" : "Dark|অন্ধকার")}
          </button>
        ))}
      </div>
    </section>
  );
}
export function Features({
  p,
  actions,
  date,
  set,
}: {
  p: Page;
  actions: Actions;
  date: string;
  set: (d: string) => void;
}) {
  const { rows, edit } = actions,
    all = rows.filter((x) => x.page === p),
    now = today(),
    month = date.slice(0, 7),
    m = rows.filter((x) => x.day?.startsWith(month));
  const [meta, M] = useState<Meta>({}),
    [err, E] = useState(""),
    [busy, B] = useState(false),
    [idx, I] = useState(0),
    [hide, H] = useState(true),
    [drag, D] = useState(""),
    [genre, G] = useState(""),
    [theme, T] = useState(localStorage.paper || "rain");
  useEffect(() => {
    db!.auth
      .getSession()
      .then(({ data }) => M(data.session?.user.user_metadata?.space || {}));
  }, []);
  async function save(patch: Meta) {
    if (busy) return;
    B(true);
    E("");
    try {
      const session = await db!.auth.getUser();
      if (session.error) throw session.error;
      const space = { ...session.data.user.user_metadata.space, ...patch };
      const { error } = await db!.auth.updateUser({ data: { space } });
      if (error) throw error;
      M(space);
    } catch (e) {
      E((e as Error).message);
    } finally {
      B(false);
    }
  }
  const note = err ? <p role="alert">{err}</p> : busy ? <small>…</small> : null;
  const list = (r: Row[]) => <List actions={actions} data={r} />;
  const tasks = all.filter((x) => x.day === date),
    order = meta.order || [];
  tasks.sort(
    (x, y) =>
      (order.indexOf(x.id) + 1 || 99999) - (order.indexOf(y.id) + 1 || 99999),
  );
  function move(id: string, i: number) {
    const a = tasks.map((x) => x.id).filter((x) => x !== id);
    a.splice(i, 0, id);
    save({
      order: [
        ...a,
        ...order.filter((id) => all.some((x) => x.day !== date && x.id === id)),
      ],
    });
  }
  if (p === "settings") return <StyleSettings />;
  if (p === "home")
    return (
      <>
        <Heat end={now} rows={rows} />
        <section>
          <h3>{tr("Today’s timeline|আজকের কার্যক্রম")}</h3>
          {list(
            rows
              .filter((x) => x.day === now)
              .sort((a, b) =>
                String(a.created_at).localeCompare(String(b.created_at)),
              ),
          )}
        </section>
      </>
    );
  if (p === "calendar") {
    const key = meta.markers?.[date] || "";
    return (
      <section>
        <form
          key={date + key}
          className="flow"
          onSubmit={(e) => {
            e.preventDefault();
            save({
              markers: {
                ...meta.markers,
                [date]: String(
                  new FormData(e.currentTarget).get("mark"),
                ).trim(),
              },
            });
          }}
        >
          <b>★ {date}</b>
          <input
            name="mark"
            maxLength={60}
            placeholder={tr("Special occasion|বিশেষ দিন")}
            defaultValue={key}
          />
          <button>{tr("Mark date|চিহ্নিত করুন")}</button>
          {key && (
            <button
              type="button"
              onClick={() => save({ markers: { ...meta.markers, [date]: "" } })}
            >
              ×
            </button>
          )}
          {note}
        </form>
        <div className="flow">
          {Object.entries(meta.markers || {})
            .filter(([, v]) => v)
            .map(([d, v]) => (
              <button key={d} onClick={() => set(d)}>
                ★ {d} · {v}
              </button>
            ))}
        </div>
      </section>
    );
  }
  if (p === "tasks")
    return (
      <section>
        <div className="flow">
          <Ring text={label(p)} n={pct(tasks)} />
          <input
            type="date"
            value={date}
            onChange={(e) => set(e.target.value || now)}
          />
          <b>
            {tasks.filter((x) => x.done).length} / {tasks.length}
          </b>
          {note}
        </div>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => shift(saturday(date), i)).map(
            (d) => (
              <button
                key={d}
                className={d === date ? "primary" : ""}
                onClick={() => set(d)}
              >
                {new Date(d).toLocaleDateString(document.documentElement.lang, {
                  weekday: "short",
                  day: "numeric",
                })}
              </button>
            ),
          )}
        </div>
        {tasks.map((x, i) => (
          <div
            key={x.id}
            className="rank"
            draggable
            onDragStart={() => D(x.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => drag && move(drag, i)}
            onDragEnd={() => D("")}
          >
            <GripVertical />
            {list([x])}
            <div>
              <button
                disabled={!i || busy}
                aria-label="Up"
                onClick={() => move(x.id, i - 1)}
              >
                <ArrowUp />
              </button>
              <button
                disabled={busy || i === tasks.length - 1}
                aria-label="Down"
                onClick={() => move(x.id, i + 1)}
              >
                <ArrowDown />
              </button>
            </div>
          </div>
        ))}
        {!tasks.length && (
          <button onClick={() => edit({ page: p, date })}>+ {label(p)}</button>
        )}
      </section>
    );
  if (p === "finance") {
    const income = sum(m, "income"),
      spend = sum(m),
      budget = sum(m, "budget"),
      saved = sum(m, "saving"),
      cats = rows.filter((x) => x.page === "categories"),
      colors = ["#C6A66B", "#A6A6A6", "#666666", "#F5F5F0", "#929292"];
    let at = 0;
    const stops = cats.map((x, i) => {
      const a = at;
      at += (sum(m.filter((v) => v.category === x.title)) * 100) / (spend || 1);
      return colors[i % 5] + " " + a + "% " + at + "%";
    });
    return (
      <div className="grid">
        <section className="bank">
          <button onClick={() => H(!hide)} aria-label="Balance">
            {hide ? <Eye /> : <EyeOff />}
          </button>
          RAFI • {month}
          <strong>
            {hide ? "••••••" : <Count n={income - spend - saved} />}
          </strong>
          {tr("Available balance|অবশিষ্ট টাকা")}
          <p>
            {tr("Budget used|ব্যয়িত বাজেট")} ·{" "}
            {budget ? Math.round((spend * 100) / budget) + "%" : "—"}
          </p>
          <div className="liquid">
            <div
              style={{
                width: Math.min(100, budget ? (100 * spend) / budget : 0) + "%",
              }}
            />
          </div>
        </section>
        <section className="flow">
          <div
            className="ring"
            style={{
              background: spend
                ? "conic-gradient(" + stops.join(",") + ")"
                : "var(--line)",
            }}
          >
            <b>{cash(spend)}</b>
          </div>
          <div>
            {cats.map((x, i) => (
              <small key={x.id}>
                <span style={{ color: colors[i % 5] }}>◆ </span>
                {x.title} · {cash(sum(m.filter((v) => v.category === x.title)))}
              </small>
            ))}
          </div>
          {[income, spend].map((x, i) => (
            <div className="compare" key={i}>
              {tr(i ? "Expenses|ব্যয়" : "Income|আয়")}{" "}
              <progress max={Math.max(1, income, spend)} value={x} /> {cash(x)}
            </div>
          ))}
        </section>
      </div>
    );
  }
  if (p === "journal")
    return (
      <section className="flow">
        {["rain", "night", "autumn", "paper"].map((k, i) => (
          <button
            key={k}
            className={theme === k ? "on" : ""}
            onClick={() => {
              document.body.dataset.paper = localStorage.paper = k;
              T(k);
            }}
          >
            {tr(
              [
                "Rainy day|বৃষ্টি",
                "Cozy night|রাত",
                "Autumn|শরৎ",
                "Plain paper|কাগজ",
              ][i],
            )}
          </button>
        ))}
      </section>
    );
  if (p === "books")
    return (
      <Reading
        actions={actions}
        note={note}
        favorites={meta.favorites || []}
        toggle={(id) => {
          const ids = meta.favorites || [];
          save({
            favorites: ids.includes(id)
              ? ids.filter((v) => v !== id)
              : [...ids, id],
          });
        }}
      />
    );
  if (p === "movies") {
    const finished = "Watched",
      queue = "Want to watch",
      media = all
        .filter((x) => !genre || x.genre === genre)
        .sort(
          (a, b) =>
            Number(b.status === finished) - Number(a.status === finished),
        ),
      x = media[idx % media.length];
    return (
      <section>
        <div className="flow">
          <b>
            {tr("Watched|দেখেছি")} ·{" "}
            {all.filter((x) => x.status === finished).length}
          </b>
          {[
            ...new Set(all.map((x) => String(x.genre || "")).filter(Boolean)),
          ].map((k) => (
            <button
              key={k}
              className={genre === k ? "on" : ""}
              onClick={() => G(k === genre ? "" : k)}
            >
              {k}
            </button>
          ))}
          {note}
        </div>
        {x && (
          <div className="spot movieSpot" key={x.id}>
            <MovieArt row={x} />
            <div>
              <div className="spotActions">
                <small>{String(x.status)}</small>
                <EditButton x={x} actions={actions} />
              </div>
              <h2>{x.title}</h2>
              <MovieQuote row={x} />
              {Array.from({ length: 10 }, (_, i) => (
                <button
                  key={i}
                  className="star"
                  title={String(i + 1)}
                  onClick={() => actions.change(x, { rating: i + 1 })}
                >
                  {Number(x.rating) >= i + 1 ? "★" : "☆"}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="strip">
          {media.map((v, i) => (
            <button key={v.id} onClick={() => I(i)}>
              {!!v.cover && <img src={String(v.cover)} alt="" />}
              {v.status === queue ? "▮ " : ""}

              {v.title}
            </button>
          ))}
        </div>
        <details>
          <summary>{tr("Watchlist|দেখতে চাই")}</summary>
          {list(all.filter((r) => r.status === queue))}
        </details>
      </section>
    );
  }
  if (areas.includes(p)) {
    const groups = [...new Set(all.map((x) => String(x.subject || "—")))];
    return (
      <>
        <section className="vault">
          <b>{tr("Notes, files & links|নোট, ফাইল ও লিংক")}</b>
          <small>
            {tr(
              "Group by subject and bookmark anything you’ll need again.|বিষয় অনুযায়ী সাজান আর গুরুত্বপূর্ণ তথ্য বুকমার্ক করুন।",
            )}
          </small>
        </section>
        <div className="grid folders">
          {groups.map((k) => {
            const subset = all.filter((r) => String(r.subject || "—") === k);
            return (
              <section key={k}>
                <details>
                  <summary>
                    {k} · {subset.length}
                  </summary>
                  {list(subset)}
                </details>
              </section>
            );
          })}
        </div>
        {all.some((x) => x.star) && (
          <section>
            <h3>★ {tr("Pinned|পিন করা")}</h3>
            {list(all.filter((x) => x.star))}
          </section>
        )}
      </>
    );
  }
  if (p === "goals" || p === "milestones") {
    const goals = rows.filter((x) => x.page === "goals");
    return (
      <section>
        {goals
          .filter((g) => progress(rows, g) < 100)
          .map((g) => (
            <div key={g.id}>
              <b>{g.title}</b> ·{" "}
              {Math.round(
                (Date.parse(String(g.target)) - Date.parse(now)) / 86400000,
              )}{" "}
              {tr("days|দিন")} <EditButton x={g} actions={actions} />
              <div className="strip">
                {rows
                  .filter((x) => x.goal === g.id)
                  .reverse()
                  .map((x) => (
                    <div className="recordActions" key={x.id}>
                      <button
                        className={x.done ? "primary" : ""}
                        onClick={() => actions.change(x, { done: !x.done })}
                      >
                        {x.done ? "✓ " : "○ "}
                        {x.title}
                      </button>
                      <EditButton x={x} actions={actions} />
                    </div>
                  ))}
              </div>
            </div>
          ))}
        <details>
          <summary>🏆 {tr("Achievements|অর্জন")}</summary>
          {list(goals.filter((x) => progress(rows, x) === 100))}
        </details>
      </section>
    );
  }
  if (p === "reviews") {
    const done = m.filter((x) => x.page === "tasks" && x.done),
      prev = shift(month + "-01", 0, -1).slice(0, 7),
      best = done
        .map((x) => x.day)
        .sort(
          (a, b) =>
            done.filter((x) => x.day === b).length -
            done.filter((x) => x.day === a).length,
        )[0];
    return (
      <section className="recap" key={month}>
        <h2>
          {month} · {tr("Your month|তোমার মাস")}
        </h2>
        <div className="flow">
          {tr("Saved|সঞ্চয়")} <Count n={sum(m, "saving")} /> ·{" "}
          {tr("Spending change|ব্যয়ের পরিবর্তন")}{" "}
          <Count
            n={sum(m) - sum(rows.filter((x) => x.day?.startsWith(prev)))}
          />
        </div>
        <p>
          ✓ {done.length} {label("tasks")} · {tr("Busiest day|সর্বাধিক কাজ")}{" "}
          {best || "—"}
        </p>
        {m
          .filter((x) => x.page === "milestones" && x.done)
          .map((x) => (
            <span key={x.id}> ⚑ {x.title}</span>
          ))}
      </section>
    );
  }
  return null;
}
