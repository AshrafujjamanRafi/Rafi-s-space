import { createClient } from "@supabase/supabase-js";
import { keys, table, type Row, type Page, areas } from "./model";
const e = import.meta.env;
export const email = e.VITE_RAFI_EMAIL;
export const db =
  e.VITE_SUPABASE_URL && e.VITE_SUPABASE_ANON_KEY && email
    ? createClient(e.VITE_SUPABASE_URL, e.VITE_SUPABASE_ANON_KEY)
    : null;
export const bucket = db?.storage.from("rafi");
export async function read() {
  const a = await db!.from("space_owner").select().single();
  if (a.error) throw Error("Check authorized account and setup.sql");
  return (
    await Promise.all(
      [...new Set(keys.map(table))]
        .filter((t) => !["home", "calendar", "settings"].includes(t))
        .map(async (t) => {
          const out: Row[] = [];
          for (let n = 0; ; n += 500) {
            const { data, error } = await db!
              .from(t)
              .select()
              .order("created_at")
              .order("id")
              .range(n, n + 499);
            if (error) throw error;
            out.push(...data.map((x) => ({ ...x, page: x.area || t }) as Row));
            if (data.length < 500) return out;
          }
        }),
    )
  )
    .flat()
    .sort(
      (a, b) =>
        (b.day || "").localeCompare(a.day || "") ||
        String(b.created_at).localeCompare(String(a.created_at)),
    );
}
export async function write(
  p: Page,
  id: string | undefined,
  body?: Record<string, unknown>,
) {
  const q = db!.from(table(p));
  const { error } = await (
    body
      ? id
        ? q.update(body).eq("id", id)
        : q.insert(areas.includes(p) ? { ...body, area: p } : body)
      : q.delete().eq("id", id!)
  )
    .select()
    .single();
  if (error) throw error;
}
export async function covers(p: Page, title: string): Promise<string[]> {
  const book = p === "books",
    q = encodeURIComponent(title);
  if (!book && !e.VITE_TMDB_KEY) throw Error("VITE_TMDB_KEY required");
  const res = await fetch(
    book
      ? "https://openlibrary.org/search.json?fields=cover_i&limit=12&q=" + q
      : "https://api.themoviedb.org/3/search/movie?api_key=" +
          e.VITE_TMDB_KEY +
          "&query=" +
          q,
  );
  if (!res.ok) throw Error(res.statusText);
  const data = await res.json();
  return book
    ? data.docs
        .filter((x: { cover_i: number }) => x.cover_i)
        .map(
          (x: { cover_i: number }) =>
            "https://covers.openlibrary.org/b/id/" + x.cover_i + "-M.jpg",
        )
    : data.results
        .filter((x: { poster_path: string }) => x.poster_path)
        .map(
          (x: { poster_path: string }) =>
            "https://image.tmdb.org/t/p/w342" + x.poster_path,
        );
}
