import {
  House,
  CalendarDays,
  Wallet,
  CheckSquare,
  BookOpen,
  Clapperboard,
  NotebookPen,
  GraduationCap,
  Code,
  Landmark,
  Target,
  Flag,
  ChartColumn,
  Settings,
  Tags,
  ListOrdered,
} from "lucide-react";
export const pages = {
  home: ["Dashboard|ড্যাশবোর্ড", House],
  calendar: ["Calendar|ক্যালেন্ডার", CalendarDays],
  finance: ["Finance|আয় ও ব্যয়", Wallet],
  tasks: ["Daily tasks|দৈনিক কাজ", CheckSquare],
  books: ["Book tracker|বইয়ের খাতা", BookOpen],
  movies: ["Movies|সিনেমা", Clapperboard],
  journal: ["Personal journal|দিনলিপি", NotebookPen],
  academic: ["Academic|একাডেমিক", GraduationCap],
  fde: ["FDE|এফডিই", Code],
  bcs: ["BCS|বিসিএস", Landmark],
  goals: ["Goals|লক্ষ্য", Target],
  milestones: ["Milestones|মাইলফলক", Flag],
  reviews: ["Monthly review|মাসিক পর্যালোচনা", ChartColumn],
  settings: ["Settings|সেটিংস", Settings],
  categories: ["Categories|বিভাগ", Tags],
  course: ["Course|কোর্স", ListOrdered],
} as const;
export type Page = keyof typeof pages;
export const keys = Object.keys(pages) as Page[];
export const areas = ["academic", "fde", "bcs"];
export const table = (p: Page) => (areas.includes(p) ? "learning" : p);
export type Row = {
  id: string;
  page: Page;
  title: string;
  day: string;
  files?: string[];
  links?: import("./urls").Link[];
  filenames?: Record<string, string>;
  star?: boolean;
  done?: boolean;
  fixed?: boolean;
  amount?: number;
  total?: number;
  pages_read?: number;
  total_pages?: number | null;
  manual?: number | null;
  [key: string]: unknown;
};
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format();
export function shift(d: string, n: number, months = 0) {
  let a = new Date(d + "T00:00Z");
  a.setUTCMonth(a.getUTCMonth() + months);
  a.setUTCDate(a.getUTCDate() + n);
  return a.toISOString().slice(0, 10);
}
export const saturday = (d: string) =>
  shift(d, -((new Date(d).getUTCDay() + 1) % 7));
export const pct = (r: Row[], total = r.length) =>
  total
    ? Math.min(100, Math.round((100 * r.filter((x) => x.done).length) / total))
    : 0;
export const progress = (r: Row[], x: Row) =>
  x.manual ?? pct(r.filter((m) => m.goal === x.id));
export const sum = (r: Row[], k = "expense") =>
  r.reduce(
    (s, x) => s + (x.kind === k ? Math.round(Number(x.amount) * 100) : 0),
    0,
  ) / 100;
export const cash = (v: number) =>
  "৳" + v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const fields: Record<string, string> = {
  title: "Title|শিরোনাম",
  kind: "Type|ধরন",
  day: "Date|তারিখ",
  amount: "Amount (৳)|পরিমাণ (৳)",
  category: "Category|বিভাগ",
  description: "Description|বিবরণ",
  notes: "Notes|নোট",
  priority: "Priority|গুরুত্ব",
  author: "Author|লেখক",
  genre: "Genre|ধরন",
  status: "Status|অবস্থা",
  review: "Review|পর্যালোচনা",
  year: "Release year|মুক্তির বছর",
  rating: "Rating / 10|রেটিং / ১০",
  subject: "Subject or module|বিষয় বা মডিউল",
  tags: "Tags|ট্যাগ",
  target: "Target date|শেষ তারিখ",
  manual:
    "Progress % · blank for automatic|অগ্রগতি % · স্বয়ংক্রিয় রাখতে ফাঁকা রাখুন",
  goal: "Goal|লক্ষ্য",
  total: "Total lessons|মোট পাঠ",
};
export const forms: Record<string, string> = {
  finance: "kind title amount category day notes",
  tasks: "title day priority description",
  books: "title author genre status day review notes",
  movies: "title year genre status day rating review notes",
  learning: "title subject day tags description notes",
  journal: "title day tags notes",
  goals: "title category day target manual description notes",
  milestones: "goal title day description",
  reviews: "title day notes",
  categories: "title",
  course: "title total",
};
export const choices: Record<string, string[]> = {
  kind: ["expense|ব্যয়", "income|আয়", "saving|সঞ্চয়", "budget|বাজেট"],
  priority: ["Normal|সাধারণ", "High|উচ্চ", "Low|কম"],
  books: [
    "Want to read|পড়তে চাই",
    "Reading|পড়ছি",
    "Completed|পড়া শেষ",
    "Paused|বিরতি",
  ],
  movies: ["Want to watch|দেখতে চাই", "Watched|দেখেছি"],
  goals: [
    "Academic|একাডেমিক",
    "Programming|প্রোগ্রামিং",
    "Career|কর্মজীবন",
    "Personal|ব্যক্তিগত",
    "Reading|পড়া",
    "Other|অন্যান্য",
  ],
};
export const en = (s: string) => s.split("|")[0];
export function tr(s: string) {
  return document.documentElement.lang === "bn" ? s.split("|")[1] || s : en(s);
}
export const label = (p: Page) => tr(pages[p][0]);
export const value = (v: unknown) =>
  tr(
    Object.values(choices)
      .flat()
      .find((c) => en(c) === v) || String(v ?? ""),
  );
