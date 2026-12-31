import { Meter } from "./Reading";
import "./actions.css";
import { MovieArt, MovieQuote } from "./Movie";
import { Links } from "./Links";
import { useState } from "react";
import { Bookmark, Plus, Trash2, Pencil } from "lucide-react";
import { Asset, type Draft } from "./Edit";
import {
  progress,
  tr,
  areas,
  fields,
  label,
  cash,
  value,
  forms,
  table,
  type Page,
  type Row,
  today,
} from "./model";
import { Trends } from "./Stats";
export type Actions = {
  refresh: () => Promise<void>;
  rows: Row[];
  edit: (d: Draft) => void;
  change: (x: Row, b?: Record<string, unknown>) => void;
};
export function EditButton({ x, actions }: { x: Row; actions: Actions }) {
  const caption = tr("Edit|সম্পাদনা");
  return (
    <button
      type="button"
      className="editRecord"
      title={caption + " · " + x.title}
      aria-label={caption + " · " + x.title}
      onClick={() => actions.edit({ page: x.page, row: x })}
    >
      <Pencil />
      <span>{caption}</span>
    </button>
  );
}
export function Remove({ x, actions }: { x: Row; actions: Actions }) {
  const title = tr("Delete|মুছুন") + " · " + x.title;
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      className="remove"
      onClick={() => actions.change(x)}
    >
      <Trash2 />
    </button>
  );
}
export function List({
  data,
  actions,
  media = false,
}: {
  data: Row[];
  actions: Actions;
  media?: boolean;
}) {
  const { rows, edit, change } = actions;
  return (
    <div className={media ? "shelf" : ""}>
      {!data.length && <p>{tr("No records yet|এখনও কোনো তথ্য নেই")}</p>}
      {data.map((x) => {
        const p = x.page,
          goal = p === "goals",
          learn = areas.includes(p),
          g = progress(rows, x);
        const toggle = ["tasks", "milestones"].includes(p);
        return (
          <article
            className={media && p === "movies" ? "movieCard" : undefined}
            data-priority={String(x.priority)}
            key={x.id}
          >
            {media &&
              (p === "movies" ? (
                <MovieArt row={x} />
              ) : x.files?.length ? (
                <Asset path={x.files[0]} />
              ) : x.cover ? (
                <img src={String(x.cover)} />
              ) : (
                <div className="fallback">{x.title[0]}</div>
              ))}
            <div className="line">
              {toggle && (
                <input
                  type="checkbox"
                  aria-label={x.title}
                  checked={!!x.done}
                  onChange={() => change(x, { done: !x.done })}
                />
              )}
              <details>
                <summary>
                  <b className={toggle && x.done ? "done" : ""}>{x.title}</b>
                  {p === "movies" && <MovieQuote row={x} />}
                  <small>
                    {[
                      p === "movies" ? x.year : label(p),
                      x.day,
                      p === "movies" && x.rating != null
                        ? "★ " + String(x.rating) + "/10"
                        : null,
                      value(x.kind),
                      value(x.status),
                      value(x.priority),
                      x.category,
                      x.subject,
                      goal ? x.target : null,
                      x.goal ? rows.find((a) => a.id === x.goal)?.title : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </summary>
                {forms[table(p)]
                  .split(" ")
                  .filter(
                    (k) =>
                      !["title", "goal"].includes(k) &&
                      !(
                        p === "movies" &&
                        ["notes", "rating", "year", "day", "status"].includes(k)
                      ) &&
                      x[k] != null,
                  )
                  .map((k) => (
                    <p key={k}>
                      <small>{tr(fields[k])}</small>
                      {value(x[k])}
                    </p>
                  ))}
                {!media &&
                  x.files?.map((f) => (
                    <Asset key={f} path={f} name={x.filenames?.[f]} />
                  ))}
                {!media && !!x.cover && <img src={String(x.cover)} />}
                {goal && (
                  <>
                    <button
                      onClick={() => edit({ page: "milestones", parent: x.id })}
                    >
                      <Plus />
                      {label("milestones")}
                    </button>
                    <List
                      data={rows.filter((m) => m.goal === x.id)}
                      actions={actions}
                    />
                  </>
                )}
              </details>
              {!!x.amount && <b>{cash(Number(x.amount))}</b>}
              {learn && (
                <button
                  aria-label="Bookmark"
                  onClick={() => change(x, { star: !x.star })}
                >
                  <Bookmark fill={x.star ? "currentColor" : "none"} />
                </button>
              )}
              <div className="recordActions">
                <EditButton x={x} actions={actions} />
                <Remove x={x} actions={actions} />
              </div>
            </div>
            {p === "books" && <Meter book={x} />}
            <Links links={x.links} />
            {goal && (
              <div className="flow">
                <progress max="100" value={g} />
                {g}%
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Archive({ p, actions }: { p: Page; actions: Actions }) {
  const [q, Q] = useState(""),
    [from, F] = useState(""),
    [to, T] = useState(""),
    [option, O] = useState(""),
    [sort, S] = useState(""),
    [category, C] = useState("");
  const data = actions.rows.filter((x) => x.page === p);
  const state = (x: Row) =>
    p === "goals"
      ? progress(actions.rows, x) === 100
        ? "Completed"
        : "Pending"
      : x.done
        ? "Completed"
        : "Pending";
  const options = [
    ...new Set(
      data.flatMap((x) =>
        [
          x.kind,
          x.status,
          x.subject,
          p === "books" ? x.genre : null,
          x.star ? "★" : null,
          ...(["goals", "tasks", "milestones"].includes(p) ? [state(x)] : []),
        ]
          .filter(Boolean)
          .map(String),
      ),
    ),
  ];
  const result = data.filter(
    (x) =>
      (!from || x.day >= from) &&
      (!to || (x.day && x.day <= to)) &&
      (!category || x.category === category) &&
      (!option ||
        [
          x.kind,
          x.status,
          x.subject,
          x.genre,
          x.star ? "★" : null,
          state(x),
        ].includes(option)) &&
      JSON.stringify(x).toLowerCase().includes(q.toLowerCase()),
  );
  if (sort === "old") result.reverse();
  if (sort === "amount")
    result.sort((a, b) => Number(b.amount) - Number(a.amount));
  if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
  return (
    <>
      <div className="flow filters">
        <input
          type="search"
          placeholder={tr("Search|খুঁজুন")}
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        {!!options.length && (
          <select value={option} onChange={(e) => O(e.target.value)}>
            <option value="">{tr("All|সব")}</option>
            {options.map((v) => (
              <option key={v} value={v}>
                {v === "Pending" ? tr("Pending|অসম্পূর্ণ") : value(v)}
              </option>
            ))}
          </select>
        )}
        {p === "finance" && (
          <select value={category} onChange={(e) => C(e.target.value)}>
            <option value="">{label("categories")}</option>
            {actions.rows
              .filter((r) => r.page === "categories")
              .map((r) => (
                <option key={r.id}>{r.title}</option>
              ))}
          </select>
        )}
        <label>
          {tr("From|শুরু")}
          <input type="date" value={from} onChange={(e) => F(e.target.value)} />
        </label>
        <label>
          {tr("To|শেষ")}
          <input type="date" value={to} onChange={(e) => T(e.target.value)} />
        </label>
        <select onChange={(e) => S(e.target.value)}>
          <option value="">{tr("Newest|সাম্প্রতিক")}</option>
          <option value="old">{tr("Oldest|পুরোনো")}</option>
          <option value="title">{tr(fields.title)}</option>
          {p === "finance" && (
            <option value="amount">{tr(fields.amount)}</option>
          )}
        </select>
        {p === "tasks" && (
          <>
            <button
              onClick={() => {
                F(today());
                T(today());
                O("");
              }}
            >
              {tr("Today|আজ")}
            </button>
            <button
              onClick={() => {
                F(
                  new Date(new Date(today()).getTime() + 86400000)
                    .toISOString()
                    .slice(0, 10),
                );
                T("");
                O("Pending");
              }}
            >
              {tr("Upcoming|আসন্ন")}
            </button>
          </>
        )}
      </div>
      {p === "finance" && <Trends data={result} />}
      <section className={p === "movies" ? "movieGallery" : undefined}>
        <List
          data={result}
          actions={actions}
          media={["books", "movies"].includes(p)}
        />
      </section>
    </>
  );
}
