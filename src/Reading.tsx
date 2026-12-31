import { useState } from "react";
import { BookOpen, Bookmark, Check, Pencil, Heart, Plus } from "lucide-react";
import { type Row, tr, today } from "./model";
import { type Actions, EditButton, Remove, List } from "./List";
import { Asset } from "./Edit";
import { write } from "./api";

export function Meter({ book }: { book: Row }) {
  const total = book.total_pages,
    read = book.pages_read || 0;
  if (!total)
    return <small>{tr("Page count not set|মোট পৃষ্ঠা দেওয়া হয়নি")}</small>;
  const percent =
    read === total ? 100 : Math.min(99, Math.round((read * 100) / total));
  return (
    <div className="meter">
      <div>
        <span>
          {read.toLocaleString()} / {total.toLocaleString()} {tr("pages|পৃষ্ঠা")}
        </span>
        <b>{percent}%</b>
      </div>
      <div
        className="track"
        role="progressbar"
        aria-label={book.title}
        aria-valuenow={read}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <i style={{ width: (read * 100) / total + "%" }} />
      </div>
      <small>
        {total === read
          ? tr("Finished|পড়া শেষ")
          : (total - read).toLocaleString() + tr(" pages left| পৃষ্ঠা বাকি")}
      </small>
    </div>
  );
}

export function PageFields({ book }: { book?: Row }) {
  const [total, T] = useState(String(book?.total_pages || "")),
    [read, R] = useState(String(book?.pages_read || 0));
  return (
    <div className="pageFields">
      <label>
        {tr("Total pages|মোট পৃষ্ঠা")}
        <input
          type="number"
          inputMode="numeric"
          min="1"
          max="2147483647"
          name="total_pages"
          placeholder="320"
          required={Number(read) > 0}
          value={total}
          onChange={(e) => T(e.target.value)}
        />
      </label>
      <label>
        {tr("Pages read|পড়া পৃষ্ঠা")}
        <input
          type="number"
          inputMode="numeric"
          min="0"
          max={Number(total) || 2147483647}
          name="pages_read"
          value={read}
          onChange={(e) => R(e.target.value)}
        />
      </label>
      {Number(total) > 0 && (
        <small>
          {tr(
            "Reaching the final page marks this book as completed.|শেষ পৃষ্ঠা পড়লে বইটি সম্পন্ন হিসেবে সেভ হবে।",
          )}
        </small>
      )}
    </div>
  );
}

function Current({ book, actions }: { book: Row; actions: Actions }) {
  const [n, N] = useState(String(book.pages_read || 0)),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const total = book.total_pages;
  return (
    <section className="readingCard">
      <div className="binding">
        {book.files?.[0] ? (
          <Asset path={book.files[0]} name={book.title} />
        ) : book.cover ? (
          <img src={String(book.cover)} alt={book.title} />
        ) : (
          <div className="linen">
            <Bookmark />
            <b>{book.title}</b>
            <BookOpen />
          </div>
        )}
      </div>
      <div className="readingBody">
        <div className="readingTitle">
          <div>
            <h3>{book.title}</h3>
            <small>{String(book.author || "")}</small>
          </div>
          <div className="recordActions">
            <EditButton x={book} actions={actions} />
            <Remove x={book} actions={actions} />
          </div>
        </div>
        <Meter book={book} />
        {total ? (
          <form
            className="pageUpdate"
            onSubmit={async (e) => {
              e.preventDefault();
              B(true);
              E("");
              try {
                const pages_read = Number(n);
                await write("books", book.id, {
                  pages_read,
                  status: pages_read === total ? "Completed" : "Reading",
                  day: pages_read === total ? today() : null,
                });
                await actions.refresh();
              } catch (err) {
                E((err as Error).message);
              } finally {
                B(false);
              }
            }}
          >
            <label>
              {tr("Read up to|পড়েছি")}
              <input
                aria-label="Pages read"
                required
                type="number"
                inputMode="numeric"
                min={0}
                max={total}
                value={n}
                onChange={(e) => N(e.target.value)}
              />
            </label>
            <button
              type="button"
              disabled={busy || Number(n) >= total}
              onClick={() => N(String(Math.min(total, Number(n) + 1)))}
            >
              +1
            </button>
            <button disabled={busy} className="savePage">
              <Check />
              {busy ? "…" : tr("Save|সেভ")}
            </button>
          </form>
        ) : (
          <button onClick={() => actions.edit({ page: "books", row: book })}>
            <Pencil />
            {tr("Set pages|পৃষ্ঠা দিন")}
          </button>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  );
}

export function Reading({
  actions,
  favorites,
  toggle,
  note,
}: {
  actions: Actions;
  favorites: string[];
  toggle: (id: string) => void;
  note: React.ReactNode;
}) {
  const books = actions.rows.filter((x) => x.page === "books"),
    current = books.filter((x) => x.status === "Reading"),
    done = books.filter((x) => x.status === "Completed");
  return (
    <>
      <div className="readHeading">
        <h2>
          <BookOpen /> {tr("Currently reading|এখন পড়ছি")}{" "}
          <sup>{current.length}</sup>
        </h2>
        <small>
          {done.length} {tr("finished|পড়া শেষ")} ·{" "}
          {books.reduce((n, x) => n + (x.pages_read || 0), 0).toLocaleString()}{" "}
          {tr("pages logged|পৃষ্ঠা পড়েছি")}
        </small>
      </div>
      <div className="readingGrid">
        {current.map((x) => (
          <Current
            key={x.id + "-" + x.pages_read + "-" + x.total_pages}
            book={x}
            actions={actions}
          />
        ))}
      </div>
      {!current.length && (
        <button
          className="empty"
          onClick={() => actions.edit({ page: "books" })}
        >
          <Plus />
          {tr("Start a book|বই পড়া শুরু করুন")}
        </button>
      )}
      <div className="readHeading">
        <h2>{tr("My bookshelf|আমার বইয়ের তাক")}</h2>
        <small>
          {books.length} {tr("books|বই")}
        </small>
      </div>
      {note}
      {books.length > 0 && (
        <details className="favShelf">
          <summary>
            <Heart /> {tr("Favourites|প্রিয় বই")} ·{" "}
            {books.filter((x) => favorites.includes(x.id)).length}
          </summary>
          <List
            actions={actions}
            data={books.filter((x) => favorites.includes(x.id))}
          />
        </details>
      )}
      <div className="strip favStrip">
        {books.map((x) => (
          <button
            key={x.id}
            aria-pressed={favorites.includes(x.id)}
            onClick={() => toggle(x.id)}
          >
            <Heart fill={favorites.includes(x.id) ? "currentColor" : "none"} />
            {x.title}
          </button>
        ))}
      </div>
    </>
  );
}
