import { useEffect, useRef, useState } from "react";
import { Expand, X, Film, ExternalLink } from "lucide-react";
import { bucket } from "./api";
import { type Row, tr } from "./model";
import "./movie.css";

export function MovieQuote({ row }: { row: Row }) {
  const line = String(row.notes ?? "").trim();
  return line ? (
    <blockquote className="movieQuote" dir="auto">
      {line}
    </blockquote>
  ) : null;
}
export function MovieArt({ row }: { row: Row }) {
  const path = row.files?.[0];
  const [source, setSource] = useState(""),
    [failed, fail] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const url = path ? source : String(row.cover || "");
  useEffect(() => {
    fail(false);
    if (!path) return;
    let live = true;
    setSource("");
    const load = async () => {
      try {
        const { data, error } = await bucket!.createSignedUrl(path, 3600);
        if (live) {
          setSource(data?.signedUrl || "");
          fail(!!error);
        }
      } catch {
        if (live) fail(true);
      }
    };
    load();
    const timer = setInterval(load, 3300000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [path, row.cover]);
  const full = tr("View full photo|সম্পূর্ণ ছবি দেখুন");
  if (!url || failed)
    return (
      <div className="still placeholder">
        <Film />
        {failed
          ? tr("Image unavailable|ছবি পাওয়া যায়নি")
          : path
            ? "…"
            : row.title}
      </div>
    );
  return (
    <div className="still">
      <button
        className="openStill"
        aria-label={full + " · " + row.title}
        onClick={() => dialog.current?.showModal()}
      >
        <img alt={row.title} src={url} onError={() => fail(true)} />
        <span>
          <Expand />
        </span>
      </button>
      <dialog
        ref={dialog}
        className="cinemaView"
        aria-label={row.title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="viewBar">
          <b>{row.title}</b>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tr("Open in new tab|নতুন ট্যাবে খুলুন")}
          >
            <ExternalLink />
          </a>
          <button
            autoFocus
            aria-label={tr("Close|বন্ধ করুন")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <img alt={row.title} src={url} />
      </dialog>
    </div>
  );
}
