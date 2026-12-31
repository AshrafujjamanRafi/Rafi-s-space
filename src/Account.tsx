import { useState } from "react";
import { db, email } from "./api";
import { tr, type Row } from "./model";
export function Password({ login = false }: { login?: boolean }) {
  const [msg, M] = useState(""),
    [busy, B] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget,
          password = String(new FormData(f).get("password"));
        B(true);
        try {
          const { error } = login
            ? await db!.auth.signInWithPassword({ email, password })
            : await db!.auth.updateUser({ password });
          M(error?.message || tr("Saved|সংরক্ষিত"));
          if (!error) f.reset();
        } catch (e) {
          M((e as Error).message);
        } finally {
          B(false);
        }
      }}
    >
      <label>
        {login ? tr("Password|পাসওয়ার্ড") : tr("New password|নতুন পাসওয়ার্ড")}
        <input
          required
          type="password"
          name="password"
          autoComplete={login ? "current-password" : "new-password"}
        />
      </label>
      <button className="primary" disabled={!db || busy}>
        {busy
          ? "…"
          : login
            ? tr("Sign in|প্রবেশ করুন")
            : tr("Change password|পাসওয়ার্ড পরিবর্তন")}
      </button>
      <p>{msg}</p>
    </form>
  );
}
function download(rows: Row[], csv = false) {
  const keys = ["day", "title", "kind", "category", "amount", "notes"];
  const body = csv
    ? "\ufeff" +
      keys.join(",") +
      "\n" +
      rows
        .filter((x) => x.page === "finance")
        .map((x) =>
          keys
            .map(
              (k) =>
                '"' +
                String(x[k] ?? "")
                  .replace(/^([=+@-])/, "'$1")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\n")
    : JSON.stringify(rows, null, 2);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body]));
  a.download = csv ? "Finance.csv" : "Rafi.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function Account({ rows }: { rows: Row[] }) {
  return (
    <section>
      <h2>Rafi</h2>
      <Password />
      <div className="flow">
        <button onClick={() => download(rows)}>
          {tr("Export records|তথ্য ডাউনলোড")} · JSON
        </button>
        <button onClick={() => download(rows, true)}>
          {tr("Finance|আয় ও ব্যয়")} · CSV
        </button>
        <button onClick={() => db!.auth.signOut({ scope: "local" })}>
          {tr("Log out|লগ আউট")}
        </button>
      </div>
      <p>
        {tr(
          "JSON includes file paths only. Download attachments separately.|JSON-এ শুধু ফাইলের ঠিকানা থাকে। সংযুক্তি আলাদাভাবে ডাউনলোড করুন।",
        )}
      </p>
      <small>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
        Book covers via Open Library.
      </small>
    </section>
  );
}
