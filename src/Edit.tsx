import { PageFields } from "./Reading";
import { LinkEditor } from "./Links";
import { webURL } from "./urls";
import { useState, useEffect, useRef } from "react";
import {
  forms,
  fields,
  choices,
  en,
  tr,
  label,
  table,
  today,
  areas,
  type Page,
  type Row,
} from "./model";
import { bucket, covers, write } from "./api";
export function Asset({ path, name }: { path: string; name?: string }) {
  const [url, set] = useState("");
  useEffect(() => {
    let valid = true;
    const load = () =>
      bucket!.createSignedUrl(path, 3600).then((r) => {
        if (valid) set(r.data?.signedUrl || "error");
      });
    load();
    const timer = setInterval(load, 3300000);
    return () => {
      valid = false;
      clearInterval(timer);
    };
  }, [path]);
  if (url === "error")
    return <small>{tr("Could not open file|ফাইল খোলা যায়নি")}</small>;
  if (url && !/\.(pdf|img|png|jpe?g|webp|gif)$/i.test(path))
    return (
      <a className="doc" target="_blank" rel="noopener noreferrer" href={url}>
        {name || path} ↗
      </a>
    );
  return url ? (
    <a href={url} target="_blank" rel="noreferrer">
      {path.endsWith(".pdf") ? (
        <>
          <object
            data={url + "#page=1"}
            type="application/pdf"
            width="160"
            height="180"
          />{" "}
          {name || "PDF"} ↗
        </>
      ) : (
        <img src={url} alt={name || ""} title={name} />
      )}
    </a>
  ) : (
    <>…</>
  );
}
export type Draft = { page: Page; row?: Row; date?: string; parent?: string };
export function Edit({
  draft,
  rows,
  close,
  reload,
}: {
  draft: Draft;
  rows: Row[];
  close: () => void;
  reload: () => void;
}) {
  const { page: p, row: x, date, parent } = draft;
  const fileInput = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  function clearPhoto() {
    if (fileInput.current) fileInput.current.value = "";
    setPhoto(undefined);
  }
  const [links, setLinks] = useState(x?.links || []);
  const [kind, K] = useState(x?.kind || "expense"),
    [status, S] = useState(x?.status || (p === "books" ? "Reading" : "")),
    [busy, B] = useState(false),
    [err, E] = useState(""),
    [pics, P] = useState<string[]>([]),
    [cover, C] = useState(String(x?.cover || "")),
    [files, F] = useState(x?.files || []);
  const media = ["books", "movies"].includes(p),
    learn = areas.includes(p),
    finished = ["Watched", "Completed"].includes(String(status));
  const opts: Record<string, string[][]> = {};
  for (const k of ["kind", "priority", "status", "category"]) {
    opts[k] = (
      choices[k === "status" ? p : k === "category" ? "goals" : k] || []
    ).map((v) => [en(v), tr(v)]);
  }
  if (p === "finance")
    opts.category = rows
      .filter((r) => r.page === "categories")
      .map((r) => [r.title, r.title]);
  opts.goal = rows
    .filter((r) => r.page === "goals")
    .map((r) => [r.id, r.title]);
  async function save(form: HTMLFormElement) {
    B(true);
    E("");
    const added: string[] = [];
    try {
      const data = new FormData(form),
        body: Record<string, unknown> = {};
      for (const [k, v] of data)
        if (typeof v === "string") body[k] = v.trim() || null;
      const clean = links
        .filter((l) => l.name.trim() || l.url.trim())
        .map((l) => ({ name: l.name.trim(), url: webURL(l.url) }));
      if (clean.some((l) => !l.url))
        throw Error(
          tr(
            "Check the web address in each link.|প্রতিটি লিংকের ঠিকানা যাচাই করুন।",
          ),
        );
      if (clean.length || x?.links?.length) body.links = clean;
      if (p === "finance" && kind !== "expense") body.category = null;
      if (media) {
        body.cover = cover || null;
        if (!finished) body.day = null;
      }
      if (p === "books") {
        const total = Number(body.total_pages) || null,
          read = Number(body.pages_read) || 0;
        if (read > 0 && (!total || read > total))
          throw Error(tr("Check page counts|পৃষ্ঠা সংখ্যা যাচাই করুন"));
        body.total_pages = total;
        body.pages_read = body.status === "Completed" && total ? total : read;
        if (total && read === total) {
          body.status = "Completed";
          body.day = body.day || today();
        } else if (read > 0 && body.status === "Want to read")
          body.status = "Reading";
      }
      if (p !== "categories") {
        const uploads = data
          .getAll("upload")
          .filter((v) => typeof v !== "string" && v.size) as File[];
        const names: Record<string, string> = {};
        for (const f of files) if (x?.filenames?.[f]) names[f] = x.filenames[f];
        for (const f of uploads) {
          const ext = f.name.split(".").pop()?.toLowerCase() || "";
          if (
            learn &&
            ![
              "jpg",
              "jpeg",
              "png",
              "gif",
              "webp",
              "pdf",
              "doc",
              "docx",
              "ppt",
              "pptx",
              "xls",
              "xlsx",
              "txt",
              "md",
              "csv",
            ].includes(ext)
          )
            throw Error(tr("Unsupported file format|এই ফাইলের ধরন সমর্থিত নয়"));
          const key = crypto.randomUUID() + "." + (learn ? ext : "img");
          if (learn) names[key] = f.name;
          const { error } = await bucket!.upload(key, f);
          if (error) throw error;
          added.push(key);
        }
        if (learn && (added.length || x?.filenames)) body.filenames = names;
        body.files = !learn && added.length ? [...added] : [...files, ...added];
        if (media && added.length) body.cover = null;
      }
      await write(p, x?.id, body);
      added.length = 0; // Committed files must survive any cleanup failure.
      const removed = x?.files?.filter(
        (v) => !(body.files as string[])?.includes(v),
      );
      if (removed?.length) await bucket!.remove(removed).catch(() => undefined);
      reload();
    } catch (e) {
      if (added.length) await bucket!.remove(added);
      E((e as Error).message);
    } finally {
      B(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(e.currentTarget);
      }}
    >
      <h2>
        {x ? tr("Edit · |সম্পাদনা · ") : ""}
        {label(p)}
      </h2>
      {p === "journal" && (
        <button
          type="button"
          onClick={(e) =>
            e.currentTarget.closest(".writer")?.classList.toggle("full")
          }
        >
          ⛶ {tr("Focus|ফোকাস")}
        </button>
      )}
      <fieldset disabled={busy}>
        {(p === "books"
          ? forms.books.replace("status", "status pageCount")
          : forms[table(p)]
        )
          .split(" ")
          .map((k) => {
            if (k === "pageCount") return <PageFields key={k} book={x} />;
            if (
              (k === "category" && p === "finance" && kind !== "expense") ||
              (k === "day" && media && !finished)
            )
              return null;
            const v = String(
                x?.[k] ??
                  (k === "day"
                    ? date || today()
                    : k === "goal"
                      ? parent || ""
                      : ""),
              ),
              required =
                [
                  "title",
                  "day",
                  "amount",
                  "goal",
                  "total",
                  "category",
                  "target",
                ].includes(k) ||
                (k === "notes" && ["journal", "reviews"].includes(p));
            return (
              <label key={k}>
                {tr(
                  k === "day" && media
                    ? "Completion date|শেষ করার তারিখ"
                    : k === "notes" && p === "journal"
                      ? "Journal entry|দিনলিপি"
                      : k === "notes" && p === "movies"
                        ? "Quotes & notes|উক্তি ও নোট"
                        : fields[k],
                )}
                {required ? " *" : ""}
                {opts[k] ? (
                  <select
                    name={k}
                    defaultValue={
                      k === "status" && p === "books" ? String(status) : v
                    }
                    required={required}
                    onChange={(e) => {
                      if (k === "kind") K(e.target.value);
                      if (k === "status") S(e.target.value);
                    }}
                  >
                    {opts[k].map(([a, b]) => (
                      <option key={a} value={a}>
                        {b}
                      </option>
                    ))}
                  </select>
                ) : ["description", "review", "notes"].includes(k) ? (
                  <textarea
                    name={k}
                    defaultValue={v}
                    required={required}
                    rows={
                      k === "notes" && ["journal", "reviews"].includes(p)
                        ? 12
                        : 3
                    }
                  />
                ) : (
                  <input
                    name={k}
                    defaultValue={v}
                    required={required}

                    type={
                      ["day", "target"].includes(k)
                        ? "date"
                        : [
                              "amount",
                              "manual",
                              "year",
                              "rating",
                              "total",
                            ].includes(k)
                          ? "number"
                          : "text"
                    }
                    min={k === "amount" ? 0.01 : k === "total" ? 1 : 0}
                    max={k === "manual" ? 100 : k === "rating" ? 10 : undefined}
                    step={["rating", "amount"].includes(k) ? 0.01 : undefined}
                  />
                )}
              </label>
            );
          })}
        {media && (
          <>
            <button
              type="button"
              onClick={async (e) => {
                const q = String(
                  new FormData(e.currentTarget.form!).get("title"),
                ).trim();
                if (!q) return E(tr("Enter a title|শিরোনাম দিন"));
                B(true);
                try {
                  const r = await covers(p, q);
                  P(r);
                  E(r.length ? "" : tr("No results|ফলাফল নেই"));
                } catch (e) {
                  E((e as Error).message);
                } finally {
                  B(false);
                }
              }}
            >
              {tr("Find cover online|অনলাইনে ছবি খুঁজুন")}
            </button>
            <div className="flow">
              {pics.map((u, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    clearPhoto();
                    C(u);
                    F([]);
                  }}
                >
                  <img src={u} />
                </button>
              ))}
            </div>
            {cover && !photo && (
              <button type="button" onClick={() => C("")}>
                <img src={cover} /> ×
              </button>
            )}
          </>
        )}
        <LinkEditor links={links} set={setLinks} />
        {p !== "categories" && (
          <>
            {learn && (
              <small>
                {tr(
                  "Attachments · Images, PDF, Word, PowerPoint, Excel, TXT, Markdown, CSV|ফাইল · ছবি, পিডিএফ, ওয়ার্ড, পাওয়ারপয়েন্ট, এক্সেল, টেক্সট, মার্কডাউন, CSV",
                )}
              </small>
            )}
            {!learn && (
              <label className="photoLabel" htmlFor="recordUpload">
                {x
                  ? tr("Replace photo|ছবি পরিবর্তন করুন")
                  : tr("Upload photo|ছবি যোগ করুন")}
              </label>
            )}
            <input
              ref={fileInput}
              id="recordUpload"
              onChange={(e) => {
                if (!learn) setPhoto(e.currentTarget.files?.[0]);
              }}
              type="file"
              name="upload"
              accept={
                !learn
                  ? "image/*"
                  : ".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.md,.txt,.csv"
              }
              multiple={learn}
            />
            {!learn && preview && (
              <div className="photoReview">
                <img src={preview} alt={tr("New photo|নতুন ছবি")} />
                <button type="button" onClick={clearPhoto}>
                  {tr("Undo selection|নির্বাচন বাতিল")}
                </button>
              </div>
            )}
            {(learn || !photo) &&
              files.map((f) => (
                <div key={f}>
                  <Asset path={f} name={x?.filenames?.[f]} />
                  <button
                    type="button"
                    onClick={() => F(files.filter((a) => a !== f))}
                  >
                    ×
                  </button>
                </div>
              ))}
          </>
        )}
        <div className="flow">
          <button className="primary">{busy ? "…" : tr("Save|সংরক্ষণ")}</button>
          <button type="button" onClick={close}>
            {tr("Cancel|বাতিল")}
          </button>
        </div>
      </fieldset>
      <p>{err}</p>
    </form>
  );
}
