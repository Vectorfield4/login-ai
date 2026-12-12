import { getAllNews } from "@/app/data/newsCollection";
import type { NewsItem } from "@/entities/news";

export type NewsSource = "login-ai" | "hellorobot" | "ai-finance";
export type FeedProvenance =
  | "login-ai-content"
  | "hellorobot-live"
  | "hellorobot-snapshot"
  | "ai-finance-bundle";

export interface FeedNewsItem {
  source: NewsSource;
  id: string;
  lang: "ru" | "en";
  title: string;
  excerpt: string;
  publishedAt: string;
  canonicalUrl: string;
  image?: string;
  provenance: FeedProvenance;
  isLanguageFallback: boolean;
}

export interface NewsFeedRecord extends Omit<FeedNewsItem, "isLanguageFallback"> {
  isLanguageFallback?: boolean;
  draft?: boolean;
  published?: boolean;
}

export interface HomeNewsColumn {
  source: NewsSource;
  title: string;
  items: FeedNewsItem[];
  stale: boolean;
}

export interface PublishedFeedV1 {
  version: 1;
  source: "hellorobot";
  generatedAt: string;
  items: NewsFeedRecord[];
}

export const LOGIN_AI_TOPIC_TAGS: ReadonlySet<string> = new Set([
  "AI Act",
  "Агентные системы",
  "Agentic systems",
  "AI agents",
  "ИИ-агенты",
  "LLM",
  "RAG",
  "Дообучение",
  "Fine-tuning",
  "AI adoption",
  "Внедрение ИИ",
  "Компьютерное зрение",
  "Computer vision",
  "Prompt injection",
  "Промпт-инъекции",
  "LLM security",
  "LLM-безопасность",
  "Разработка",
  "Software development",
  "Архитектура",
  "Architecture",
  "Генерация текстов",
  "Контент-конвейер",
  "Content pipeline",
  "Video generation",
  "Видеогенерация",
  "Three.js",
  "WebGL",
  "CRM",
  "Интеграции",
  "Дизайн-система",
  "Design system",
  "UI/UX-дизайн",
  "UI/UX design",
  "AI Economics",
  "Экономика ИИ",
  "Распознавание речи",
  "Speech recognition",
]);

const SOURCE_TITLES: Record<"ru" | "en", Record<NewsSource, string>> = {
  ru: { "login-ai": "LoginAI", hellorobot: "Hellorobot", "ai-finance": "AI Finance" },
  en: { "login-ai": "LoginAI", hellorobot: "Hellorobot", "ai-finance": "AI Finance" },
};

const HELLOROBOT_PRIMARY = "content/feeds/hellorobot.json";
const HELLOROBOT_SNAPSHOT = "content/feeds/hellorobot.snapshot.json";
const HELLOROBOT_FEED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** Return the newest eligible record for each story, preferring the requested locale. */
export function selectFeedItems(
  records: readonly NewsFeedRecord[],
  lang: "ru" | "en",
  now: Date,
  limit = 3,
): FeedNewsItem[] {
  const eligible = records.filter((record) => {
    const time = Date.parse(record.publishedAt);
    return (
      Number.isFinite(time) &&
      time <= now.getTime() &&
      record.draft !== true &&
      record.published !== false &&
      record.title.trim().length > 0 &&
      record.excerpt.trim().length > 0 &&
      isSafeHttpUrl(record.canonicalUrl)
    );
  });
  const byStory = new Map<string, NewsFeedRecord[]>();
  for (const record of eligible) {
    const key = `${record.source}:${record.id}`;
    const group = byStory.get(key) ?? [];
    group.push(record);
    byStory.set(key, group);
  }

  const selected: FeedNewsItem[] = [];
  for (const group of byStory.values()) {
    group.sort((a, b) => {
      const localeRank = Number(b.lang === lang) - Number(a.lang === lang);
      return (
        localeRank || a.lang.localeCompare(b.lang) || a.canonicalUrl.localeCompare(b.canonicalUrl)
      );
    });
    const record = group[0];
    selected.push({ ...record, isLanguageFallback: record.lang !== lang });
  }
  return selected
    .sort(
      (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.id.localeCompare(b.id),
    )
    .slice(0, limit);
}

/** Validate a portable HELL-15 v1 feed without trusting unchecked artifact data. */
export function parsePublishedFeedV1(value: unknown): PublishedFeedV1 | null {
  if (!value || typeof value !== "object") return null;
  const feed = value as Partial<PublishedFeedV1>;
  if (
    feed.version !== 1 ||
    feed.source !== "hellorobot" ||
    typeof feed.generatedAt !== "string" ||
    !Number.isFinite(Date.parse(feed.generatedAt)) ||
    !Array.isArray(feed.items)
  )
    return null;

  const items = feed.items.filter(isNewsFeedRecord);
  if (items.length !== feed.items.length) return null;
  return { version: 1, source: "hellorobot", generatedAt: feed.generatedAt, items };
}

export function resolveHellorobotFeed(
  primary: unknown,
  snapshot: unknown,
  now = new Date(),
): { feed: PublishedFeedV1; stale: boolean } {
  const liveFeed = parsePublishedFeedV1(primary);
  if (liveFeed) {
    return {
      feed: liveFeed,
      stale:
        liveFeed.items.some((item) => item.provenance === "hellorobot-snapshot") ||
        now.getTime() - Date.parse(liveFeed.generatedAt) > HELLOROBOT_FEED_MAX_AGE_MS,
    };
  }
  const savedFeed = parsePublishedFeedV1(snapshot);
  if (savedFeed) return { feed: savedFeed, stale: true };
  return {
    feed: { version: 1, source: "hellorobot", generatedAt: "1970-01-01T00:00:00.000Z", items: [] },
    stale: false,
  };
}

/** Assemble all three columns from build-time content and local feed artifacts. */
export async function getHomeNewsColumns(
  lang: "ru" | "en",
  now = new Date(),
): Promise<HomeNewsColumn[]> {
  const news = await getAllNews();
  const loginItems = news
    .filter(
      (item) =>
        !item.slug.startsWith("af-") && item.tags.some((tag) => LOGIN_AI_TOPIC_TAGS.has(tag)),
    )
    .map((item) => toRecord(item, "login-ai", "login-ai-content"));
  const financeItems = news
    .filter((item) => item.source === "ai-finance" && item.slug.startsWith("af-"))
    .map((item) => toRecord(item, "ai-finance", "ai-finance-bundle"));

  const { feed: hellorobotFeed, stale } = await readHellorobotFeed(now);
  const title = SOURCE_TITLES[lang];
  return [
    {
      source: "login-ai",
      title: title["login-ai"],
      items: selectFeedItems(loginItems, lang, now),
      stale: false,
    },
    {
      source: "hellorobot",
      title: title.hellorobot,
      items: selectFeedItems(hellorobotFeed.items, lang, now),
      stale,
    },
    {
      source: "ai-finance",
      title: title["ai-finance"],
      items: selectFeedItems(financeItems, lang, now),
      stale: false,
    },
  ];
}

function toRecord(
  item: NewsItem,
  source: "login-ai" | "ai-finance",
  provenance: FeedProvenance,
): NewsFeedRecord {
  return {
    source,
    id: item.slug,
    lang: item.lang,
    title: item.title,
    excerpt: item.excerpt ?? item.description,
    publishedAt: item.publishedIso,
    canonicalUrl: absoluteUrl(item.canonicalUrl ?? item.href),
    image: item.ogImage?.src,
    provenance,
  };
}

async function readHellorobotFeed(now: Date): Promise<{ feed: PublishedFeedV1; stale: boolean }> {
  const current = await readJsonFile(HELLOROBOT_PRIMARY);
  const snapshot = await readJsonFile(HELLOROBOT_SNAPSHOT);
  return resolveHellorobotFeed(current, snapshot, now);
}

async function readJsonFile(path: string): Promise<unknown> {
  try {
    const { readFile } = await import("node:fs/promises");
    return JSON.parse(await readFile(path, "utf8")) as unknown;
  } catch {
    return null;
  }
}

function isNewsFeedRecord(value: unknown): value is NewsFeedRecord {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<NewsFeedRecord>;
  return (
    item.source === "hellorobot" &&
    typeof item.id === "string" &&
    item.id.length > 0 &&
    (item.lang === "ru" || item.lang === "en") &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    typeof item.excerpt === "string" &&
    item.excerpt.trim().length > 0 &&
    typeof item.publishedAt === "string" &&
    Number.isFinite(Date.parse(item.publishedAt)) &&
    typeof item.canonicalUrl === "string" &&
    isSafeHttpUrl(item.canonicalUrl) &&
    (item.image === undefined || (typeof item.image === "string" && isSafeHttpUrl(item.image))) &&
    ["hellorobot-live", "hellorobot-snapshot"].includes(item.provenance as string)
  );
}

function isSafeHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function absoluteUrl(value: string): string {
  return new URL(value, "https://loginai.ru").href;
}
