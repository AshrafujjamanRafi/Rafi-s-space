import { useState } from "react";
import { Link2, Copy, Share2, ArrowUpRight, X } from "lucide-react";
import { tr } from "./model";
import { type Link, webURL } from "./urls";
export function LinkEditor({
  links,
  set,
}: {
  links: Link[];
  set: (v: Link[]) => void;
}) {
  function update(i: number, k: keyof Link, v: string) {
    set(links.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
  }
  return (
    <div className="linkEditor">
      {links.map((a, i) => (
        <div className="linkItem" key={i}>
          <input
            aria-label={tr("Link title|লিংকের নাম")}
            placeholder={tr("Label (optional)|নাম (ঐচ্ছিক)")}
            value={a.name}
            onChange={(e) => update(i, "name", e.target.value)}
          />
          <input
            aria-label="URL"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="https://…"
            value={a.url}
            onChange={(e) => update(i, "url", e.target.value)}
          />
          <button
            type="button"
            aria-label={tr("Remove link|লিংক সরান")}
            onClick={() => set(links.filter((_, j) => j !== i))}
          >
            <X />
          </button>
          {a.url && !webURL(a.url) && (
            <small>
              {tr("Enter an HTTP or HTTPS web address.|সঠিক ওয়েব লিংক দিন।")}
            </small>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => set([...links, { url: "", name: "" }])}
      >
        <Link2 />
        {tr("Add link|লিংক যোগ করুন")}
      </button>
    </div>
  );
}
function One({ link }: { link: Link }) {
  const [msg, M] = useState(""),
    [manual, F] = useState(false);
  const url = webURL(link.url);
  if (!url) return null;
  const site = new URL(url).hostname;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      M(tr("Copied|কপি হয়েছে"));
      setTimeout(() => M(""), 2200);
    } catch {
      F(true);
    }
  }
  return (
    <div className="webLink">
      <a href={url} target="_blank" rel="noopener noreferrer" title={url}>
        <Link2 />
        <span>
          {link.name || site}
          <small>{link.name ? site : url}</small>
        </span>
        <ArrowUpRight />
      </a>
      <button
        title={tr("Copy link|লিংক কপি করুন")}
        aria-label="Copy link"
        onClick={copy}
      >
        {msg || <Copy />}
      </button>
      {typeof navigator.share === "function" && (
        <button
          aria-label="Share link"
          onClick={() =>
            navigator.share({ url, title: link.name || site }).catch((e) => {
              if (e.name !== "AbortError") F(true);
            })
          }
        >
          <Share2 />
        </button>
      )}
      {manual && (
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      )}
    </div>
  );
}
export function Links({ links = [] }: { links?: Link[] }) {
  return (
    <>
      {links.map((link, i) => (
        <One key={link.url + i} link={link} />
      ))}
    </>
  );
}
