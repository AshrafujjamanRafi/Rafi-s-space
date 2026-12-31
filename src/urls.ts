export type Link = { name: string; url: string };
export function webURL(raw: string) {
  const s = raw.trim();
  if (!s || /[\u0000-\u001f\\]/.test(s)) return "";
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "https://" + s);
    if (
      !["https:", "http:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      (!u.hostname.includes(".") &&
        u.hostname !== "localhost" &&
        !u.hostname.includes(":"))
    )
      return "";
    return u.href;
  } catch {
    return "";
  }
}
