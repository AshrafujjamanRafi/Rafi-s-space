import { Features } from "./Features";
import { Scene, Clock, seasons, season } from "./Scenes";
import "./style.css";
import "./motion.css";
import "./reading.css";
import "./noir.css";
import "./navigation.css";
document.body.dataset.motion =
  localStorage.motion ||
  (matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on");
document.body.dataset.paper = localStorage.paper || "rain";
document.documentElement.style.fontSize = (localStorage.font || 15) + "px";
if (
  ["#C6A66B", "#A6A6A6", "#F5F5F0", "#929292", "#666666"].includes(
    localStorage.noirAccent,
  )
)
  document.documentElement.style.setProperty(
    "--choice",
    localStorage.noirAccent,
  );
import { Home } from "./Home";
import { Remove, EditButton } from "./List";
import { Trash2, MountainSnow } from "lucide-react";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { Menu, Moon, Sun, Plus, Search, X, RefreshCw } from "lucide-react";
import { db, bucket, read, write } from "./api";
import {
  pages,
  keys,
  areas,
  label,
  tr,
  today,
  pct,
  progress,
  type Page,
  type Row,
} from "./model";
import { Account, Password } from "./Account";
import { Edit, type Draft } from "./Edit";
import { List, Archive, type Actions } from "./List";
import { Calendar, Snapshot, Stats, Trends } from "./Stats";

function App() {
  const [bn, L] = useState(localStorage.lang === "bn"),
    [light, H] = useState(localStorage.noirAppearance === "day"),
    [auth, A] = useState<boolean | null>(db ? null : false);
  document.documentElement.lang = bn ? "bn" : "en";
  document.documentElement.className = light ? "light" : "";
  localStorage.lang = document.documentElement.lang;
  localStorage.noirAppearance = light ? "day" : "night";
  useEffect(() => {
    const sub = db?.auth.onAuthStateChange((_, session) => A(!!session));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  const prefs = (
    <>
      <button onClick={() => L(!bn)}>{bn ? "EN" : "বাংলা"}</button>
      <button aria-label="Theme" onClick={() => H(!light)}>
        {light ? <Moon /> : <Sun />}
      </button>
    </>
  );
  return auth ? (
    <Workspace prefs={prefs} />
  ) : (
    <div className="login">
      <section>
        <div className="line">
          <h2>
            <MountainSnow className="logo" /> Rafi’s Space
          </h2>
          {prefs}
        </div>
        <h1>{tr("Welcome back, Rafi.|স্বাগতম, রাফি।")}</h1>
        <p>
          {tr(
            "Your Life. Your Progress. Your Space.|আপনার জীবন। আপনার অগ্রগতি। আপনার জগৎ।",
          )}
        </p>
        {auth === null ? "…" : <Password login />}
        {!db && (
          <small>
            {tr(
              "Connect Supabase using the setup guide to enable login.|লগইন চালু করতে নির্দেশিকা অনুযায়ী Supabase যুক্ত করুন।",
            )}
          </small>
        )}
      </section>
    </div>
  );
}
const narrow = matchMedia("(max-width: 950px)");
function Workspace({ prefs }: { prefs: React.ReactNode }) {
  const route = () =>
    keys.find((k) => k !== "course" && location.hash === "#" + k) || "home";
  const [p, G] = useState<Page>(route),
    [raw, R] = useState<Row[]>([]),
    [ready, U] = useState(false),
    [error, E] = useState(""),
    [toast, N] = useState(""),
    [pending, undo] = useState<Row>(),
    [party, celebrate] = useState(false),
    [remove, ask] = useState<Row>(),
    [busy, lock] = useState(false),
    [draft, D] = useState<Draft>(),
    [quick, Q] = useState(false),
    [search, S] = useState(""),
    [mobile, setMobile] = useState(narrow.matches),
    [expanded, expand] = useState(
      () => localStorage.getItem("rafi.sidebar") === "expanded",
    ),
    [drawer, setDrawer] = useState(false),
    [date, T] = useState(today()),
    [now, Y] = useState(today());
  const rail = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const open = mobile && drawer;
  const compact = !mobile && !expanded;
  const menuLabel = mobile
    ? tr("Open navigation|মেনু খুলুন")
    : expanded
      ? tr("Collapse sidebar|মেনু ছোট করুন")
      : tr("Expand sidebar|মেনু বড় করুন");
  function hideTip() {
    tip.current?.removeAttribute("data-show");
  }
  function showTip(e: React.SyntheticEvent<HTMLAnchorElement>) {
    if (!compact || !tip.current) return;
    const link = e.currentTarget;
    const rect = link.getBoundingClientRect();
    tip.current.textContent = link.getAttribute("aria-label");
    tip.current.style.top = rect.top + rect.height / 2 + "px";
    tip.current.dataset.show = "";
  }
  function toggleRail() {
    hideTip();
    if (mobile) setDrawer(true);
    else {
      localStorage.setItem("rafi.sidebar", expanded ? "collapsed" : "expanded");
      expand(!expanded);
    }
  }
  useLayoutEffect(() => {
    function resize() {
      hideTip();
      setDrawer(false);
      setMobile(narrow.matches);
      if (narrow.matches && rail.current?.contains(document.activeElement))
        toggle.current?.focus({ preventScroll: true });
    }
    narrow.addEventListener("change", resize);
    return () => narrow.removeEventListener("change", resize);
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const panel = rail.current!;
    panel
      .querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
    panel.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
    function handle(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawer(false);
      if (e.key !== "Tab") return;
      const links = panel.querySelectorAll<HTMLElement>("a,button");
      const first = links[0],
        last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handle);
    return () => {
      document.removeEventListener("keydown", handle);
      requestAnimationFrame(() =>
        toggle.current?.focus({ preventScroll: true }),
      );
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!mobile)
      rail.current
        ?.querySelector("[aria-current]")
        ?.scrollIntoView({ block: "nearest" });
  }, [p, mobile, expanded]);
  const rows = pending
    ? raw.filter((x) => x.id !== pending.id && x.goal !== pending.id)
    : raw;
  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => {
      undo(undefined);
      destroy(pending);
    }, 5500);
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(id);
      window.removeEventListener("beforeunload", warn);
    };
  }, [pending]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>("header input")?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  async function refresh() {
    try {
      const data = await read();
      R(data);
      U(true);
      E("");
    } catch (e) {
      E((e as Error).message);
    }
  }
  useEffect(() => {
    refresh();
    const nav = () => {
      G(route());
      setDrawer(false);
      S("");
      T(today());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", nav);
    const timer = setInterval(() => Y(today()), 30000);
    return () => {
      window.removeEventListener("hashchange", nav);
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => N(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  const edit = (d: Draft) => {
    Q(false);
    D(d);
  };
  const actions: Actions = {
    refresh: async () => {
      await refresh();
      N(tr("Progress saved|অগ্রগতি সেভ হয়েছে"));
    },
    rows,
    edit,
    change: async (x, b) => {
      if (!b) {
        if (pending || busy) {
          N(tr("Finish the previous deletion first|আগেরটি মুছে ফেলা শেষ হোক"));
          return;
        }
        ask(x);
        return;
      }
      try {
        await write(x.page, x.id, b);
        if (
          b.done &&
          x.page === "tasks" &&
          rows.every(
            (r) =>
              r.page !== "tasks" || r.day !== x.day || r.id === x.id || r.done,
          )
        ) {
          celebrate(true);
          setTimeout(() => celebrate(false), 2400);
        }
        N(b ? tr("Updated|হালনাগাদ হয়েছে") : tr("Deleted|মুছে ফেলা হয়েছে"));
        refresh();
      } catch (e) {
        E((e as Error).message);
      }
    },
  };
  async function destroy(x: Row) {
    lock(true);
    try {
      await write(x.page, x.id);
      ask(undefined);
      R((old) => old.filter((a) => a.id !== x.id && a.goal !== x.id));
      N(tr("Deleted|মুছে ফেলা হয়েছে"));
      if (x.files?.length) {
        const cleanup = await bucket!.remove(x.files);
        if (cleanup.error) E(cleanup.error.message);
      }
      await refresh();
    } catch (e) {
      ask(undefined);
      E((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const linked =
    remove?.page === "goals"
      ? rows.filter((x) => x.goal === remove.id).length
      : 0;
  const used =
    remove?.page === "categories"
      ? rows.filter((x) => x.page === "finance" && x.category === remove.title)
          .length
      : 0;
  const by = (page: Page) => rows.filter((r) => r.page === page);
  const goals = by("goals"),
    active = goals.filter((x) => progress(rows, x) < 100),
    month = date.slice(0, 7),
    review = by("reviews").find((r) => r.day.startsWith(month));
  const add = (page: Page, row?: Row, d?: string) => (
    <button key={page} onClick={() => edit({ page, row, date: d })}>
      {row ? tr("Edit|সম্পাদনা") : <Plus />}
      {areas.includes(page) && page === p
        ? tr("Save resource|নতুন নোট বা ফাইল")
        : page === "books"
          ? tr("Add book|বই যোগ করুন")
          : label(page)}
    </button>
  );
  const list = (data: Row[]) => <List data={data} actions={actions} />;
  const goalStats = (
    <Stats
      items={[
        ["Active goals|চলমান লক্ষ্য", active.length],
        [
          "Progress|অগ্রগতি",
          Math.round(
            goals.reduce((n, x) => n + progress(rows, x), 0) /
              (goals.length || 1),
          ) + "%",
        ],
        [
          "Milestones reached|সম্পন্ন মাইলফলক",
          by("milestones").filter((x) => x.done).length,
        ],
        ["Pending|বাকি", by("milestones").filter((x) => !x.done).length],
      ]}
    />
  );
  const events = rows.filter(
    (r) =>
      !["categories", "course", "reviews", "goals"].includes(r.page) && r.day,
  );
  const brand = (
    <a
      className="brand"
      href="#home"
      aria-label="Rafi’s Space"
      onClick={() => {
        setDrawer(false);
        S("");
        G("home");
        window.scrollTo(0, 0);
      }}
    >
      <MountainSnow className="logo" />
      <span>Rafi’s Space</span>
    </a>
  );
  const extra = (
    <Features key={p} p={p} actions={actions} date={date} set={T} />
  );
  return (
    <div
      data-page={p}
      className="wrap"
      data-nav={
        mobile ? (open ? "open" : "closed") : compact ? "compact" : "expanded"
      }
    >
      <aside
        ref={rail}
        id="navigation"
        className="rail"
        aria-label={tr("Navigation|মেনু")}
        role={mobile ? "dialog" : "navigation"}
        aria-modal={open || undefined}
        inert={mobile && !open}
        onScroll={hideTip}
      >
        <div className="railTop">
          {mobile && (
            <button
              className="closeRail"
              onClick={() => setDrawer(false)}
              aria-label={tr("Close navigation|মেনু বন্ধ করুন")}
            >
              <X />
            </button>
          )}
          <h2>{brand}</h2>
        </div>
        {keys.slice(0, 14).map((k, i) => {
          const Icon = pages[k][1];
          return (
            <div
              className="navRow"
              key={k}
              style={{ "--i": i } as React.CSSProperties}
            >
              {[0, 2, 7, 13].includes(i) && (
                <small>
                  {tr(
                    (
                      {
                        0: "Overview|সারসংক্ষেপ",
                        2: "Life management|দৈনন্দিন জীবন",
                        7: "Productivity|উৎপাদনশীলতা",
                        13: "Preferences|পছন্দ",
                      } as Record<number, string>
                    )[i],
                  )}
                </small>
              )}
              <a
                className={p === k ? "navLink on" : "navLink"}
                aria-label={label(k)}
                onMouseEnter={showTip}
                onMouseLeave={hideTip}
                onFocus={showTip}
                onBlur={hideTip}
                onKeyDown={(e) => {
                  if (e.key === "Escape") hideTip();
                }}
                aria-current={p === k ? "page" : undefined}
                href={"#" + k}
                onClick={() => {
                  hideTip();
                  S("");
                  setDrawer(false);
                }}
              >
                <span className="navGlyph">
                  <Icon />
                </span>
                <span>{label(k)}</span>
                {k === "books" && by(k).some((r) => r.status === "Reading") ? (
                  <span className="badge">
                    {by(k).filter((r) => r.status === "Reading").length}
                  </span>
                ) : k === "tasks" &&
                  by(k).some((r) => !r.done && r.day === now) ? (
                  <span className="badge">
                    {by(k).filter((r) => !r.done && r.day === now).length}
                  </span>
                ) : (
                  <span className="navDot" />
                )}
              </a>
            </div>
          );
        })}
      </aside>
      <div ref={tip} className="railTip" aria-hidden="true" />
      <div
        className="shade"
        aria-hidden="true"
        onClick={() => setDrawer(false)}
      />
      <main inert={open}>
        <header>
          <button
            ref={toggle}
            aria-controls="navigation"
            aria-expanded={mobile ? open : expanded}
            title={menuLabel}
            aria-label={menuLabel}
            onClick={toggleRail}
          >
            <Menu />
          </button>
          {brand}
          <div className="search">
            <Search />
            <input
              type="search"
              aria-label={tr("Search your space|খুঁজুন")}
              placeholder={tr("Search your space|খুঁজুন")}
              value={search}
              onChange={(e) => S(e.target.value)}
            />
          </div>
          {prefs}
          <button aria-label="Refresh" onClick={refresh}>
            <RefreshCw />
          </button>
          <button
            aria-label={tr("Quick add|যোগ করুন")}
            className="primary"
            disabled={!ready}
            onClick={() => Q(true)}
          >
            <Plus />
            <span>{tr("Quick add|যোগ করুন")}</span>
          </button>
        </header>
        {error && (
          <section role="alert">
            {error}
            <button onClick={() => E("")}>×</button>
            <button onClick={() => db!.auth.signOut({ scope: "local" })}>
              {tr("Log out|লগ আউট")}
            </button>
          </section>
        )}
        {!ready ? (
          <section className="skeleton" />
        ) : search ? (
          <section>
            {list(
              rows.filter(
                (x) =>
                  x.page !== "course" &&
                  JSON.stringify(x)
                    .toLowerCase()
                    .includes(search.toLowerCase()),
              ),
            )}
          </section>
        ) : (
          <div className="enter" key={p}>
            <div
              className={p === "home" ? "heading hero" : "heading pageTitle"}
            >
              <div>
                <small>
                  {new Date(now).toLocaleDateString(
                    document.documentElement.lang,
                    { dateStyle: "full", timeZone: "Asia/Dhaka" },
                  )}
                </small>
                {p === "home" ? (
                  <Clock />
                ) : (
                  <>
                    <h1>{label(p)}</h1>
                    {p === "calendar" && (
                      <small>{tr(seasons[season(date)])}</small>
                    )}
                    {p === "books" ? (
                      <>
                        <p className="riverLine" lang="bn">
                          পাতার ফাঁকে একটুখানি নদী, এক আকাশ গল্প।
                        </p>
                        <div className="motes" aria-hidden>
                          {Array.from({ length: 14 }, (_, i) => (
                            <i
                              key={i}
                              style={{
                                left: 27 + i * 5 + "%",
                                bottom: 10 + ((i * 17) % 66) + "%",
                                animationDelay: -i * 0.83 + "s",
                              }}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <Scene p={p} rows={rows} date={date} />
                    )}
                  </>
                )}
                {p === "home" && (
                  <div className="heroActions">
                    <button onClick={() => edit({ page: "tasks" })}>
                      <Plus />
                      {tr("New task|নতুন কাজ")}
                    </button>
                    <button onClick={() => edit({ page: "finance" })}>
                      <Plus />
                      {tr("Add expense|খরচ লিখুন")}
                    </button>
                  </div>
                )}
              </div>
              {!["home", "calendar", "settings", "course"].includes(p) &&
                add(
                  p,
                  p === "reviews" ? review : undefined,
                  p === "reviews"
                    ? month + "-01"
                    : p === "tasks"
                      ? date
                      : undefined,
                )}
            </div>
            {p === "home" ? (
              <>
                <Home actions={actions} now={now} />
                {extra}
              </>
            ) : p === "settings" ? (
              <>
                <div className="flow">{prefs}</div>
                {extra}
                <Account rows={rows} />
              </>
            ) : p === "calendar" ? (
              <>
                <Calendar rows={events} date={date} set={T} />
                {extra}
                <section>
                  <div className="flow">
                    <b>{date}</b>
                    {add("tasks", undefined, date)}
                    {add("journal", undefined, date)}
                  </div>
                  {list(events.filter((x) => x.day === date))}
                </section>
              </>
            ) : (
              <>
                {extra}
                {p === "finance" && (
                  <>
                    <Snapshot rows={rows} date={now} />
                    <section>
                      <details>
                        <summary>{label("categories")}</summary>
                        {add("categories")}
                        {list(by("categories"))}
                      </details>
                    </section>
                  </>
                )}
                {p === "goals" && (
                  <>
                    {goalStats}
                    {add("milestones")}
                  </>
                )}
                {p === "reviews" && (
                  <>
                    <input
                      type="month"
                      value={month}
                      onChange={(e) =>
                        T((e.target.value || now.slice(0, 7)) + "-01")
                      }
                    />
                    <Snapshot rows={rows} date={date} monthOnly />
                    {review && (
                      <section>
                        {review.title}
                        <div className="recordActions">
                          <EditButton x={review} actions={actions} />
                          <Remove x={review} actions={actions} />
                        </div>
                        <p>{String(review.notes)}</p>
                      </section>
                    )}
                  </>
                )}
                <Archive key={"archive-" + p} p={p} actions={actions} />
              </>
            )}
          </div>
        )}
      </main>
      {remove && (
        <div className="overlay">
          <section role="alertdialog" className="confirm">
            <Trash2 />
            <h2>
              {tr("Delete|মুছুন")} “{remove.title}”?
            </h2>
            <p>
              {used
                ? tr("Reassign expenses first|আগে খরচের বিভাগ পরিবর্তন করুন") +
                  " (" +
                  used +
                  ")"
                : linked
                  ? tr(
                      "Linked milestones will also be deleted|সংযুক্ত মাইলফলকও মুছে যাবে",
                    ) +
                    " (" +
                    linked +
                    ")"
                  : remove.page === "course"
                    ? tr("Your lessons will remain.|পাঠগুলো থাকবে।")
                    : tr("This cannot be undone.|মুছে ফেললে আর ফেরানো যাবে না।")}
            </p>
            <div className="flow">
              <button autoFocus disabled={busy} onClick={() => ask(undefined)}>
                {tr("Cancel|বাতিল")}
              </button>
              {!used && (
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => {
                    undo(remove);
                    ask(undefined);
                  }}
                >
                  {busy ? "…" : tr("Delete|মুছুন")}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
      {(draft || quick) && (
        <div className="overlay">
          <section
            className={draft?.page === "journal" ? "writer" : ""}
            role="dialog"
            aria-modal="true"
          >
            {draft ? (
              <Edit
                draft={draft}
                rows={rows}
                close={() => D(undefined)}
                reload={() => {
                  D(undefined);
                  N(tr("Saved|সংরক্ষিত"));
                  refresh();
                }}
              />
            ) : (
              <>
                <button onClick={() => Q(false)}>
                  <X />
                </button>
                <h2>{tr("Quick add|যোগ করুন")}</h2>
                <div className="flow">
                  {keys.slice(2, 11).map((k) => add(k))}
                </div>
              </>
            )}
          </section>
        </div>
      )}
      {pending ? (
        <div role="status">
          {tr("Deleting|মুছে ফেলা হচ্ছে")} · {pending.title}{" "}
          <button onClick={() => undo(undefined)}>{tr("Undo|ফেরান")}</button>
        </div>
      ) : (
        toast && <div role="status">{toast}</div>
      )}
      {party && (
        <div className="party">{tr("All tasks complete!|সব কাজ শেষ!")} ✨</div>
      )}
      {ready && !draft && !quick && !remove && (
        <button
          aria-label="Quick add"
          className="fab primary"
          onClick={() => Q(true)}
        >
          <Plus />
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
