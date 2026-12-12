import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/data/newsCollection", () => ({ getAllNews: vi.fn().mockResolvedValue([]) }));

import {
  type NewsFeedRecord,
  parsePublishedFeedV1,
  resolveHellorobotFeed,
  selectFeedItems,
} from "./newsFeed";

const now = new Date("2026-12-09T12:00:00.000Z");

function item(overrides: Partial<NewsFeedRecord> = {}): NewsFeedRecord {
  return {
    source: "hellorobot",
    id: "story-1",
    lang: "ru",
    title: "Заголовок статьи",
    excerpt: "Краткое описание публикации.",
    publishedAt: "2026-12-08T10:00:00.000Z",
    canonicalUrl: "https://hello-robot.ru/story-1/",
    provenance: "hellorobot-live",
    ...overrides,
  };
}

describe("homepage news feed contract", () => {
  it("prefers the requested language and preserves source-language records as fallback", () => {
    const records = [
      item({ lang: "ru", title: "Русский оригинал" }),
      item({ lang: "en", title: "English translation" }),
      item({ id: "story-2", title: "Только русский оригинал" }),
    ];

    const selected = selectFeedItems(records, "en", now);

    expect(
      selected.map(({ title, lang, isLanguageFallback }) => ({ title, lang, isLanguageFallback })),
    ).toEqual([
      { title: "English translation", lang: "en", isLanguageFallback: false },
      { title: "Только русский оригинал", lang: "ru", isLanguageFallback: true },
    ]);
  });

  it("sorts deterministically, deduplicates stories, and limits each source to three", () => {
    const records = [
      item({ id: "z", publishedAt: "2026-12-08T10:00:00.000Z" }),
      item({ id: "a", publishedAt: "2026-12-08T10:00:00.000Z" }),
      item({ id: "b", publishedAt: "2026-12-09T08:00:00.000Z" }),
      item({ id: "b", lang: "en", canonicalUrl: "https://hello-robot.ru/b-en/" }),
      item({ id: "c", publishedAt: "2026-12-07T08:00:00.000Z" }),
      item({ id: "d", publishedAt: "2026-12-06T08:00:00.000Z" }),
    ];

    expect(selectFeedItems(records, "ru", now).map(({ id }) => id)).toEqual(["b", "a", "z"]);
  });

  it("excludes future and unpublished records and rejects malformed feed envelopes", () => {
    const records = [
      item({ id: "future", publishedAt: "2026-12-10T00:00:00.000Z" }),
      item({ id: "draft", draft: true }),
      item({ id: "unpublished", published: false }),
      item({ id: "invalid-url", canonicalUrl: "javascript:alert(1)" }),
    ];

    expect(selectFeedItems(records, "ru", now)).toEqual([]);
    expect(
      parsePublishedFeedV1({
        version: 2,
        source: "hellorobot",
        generatedAt: now.toISOString(),
        items: [],
      }),
    ).toBeNull();
    expect(
      parsePublishedFeedV1({
        version: 1,
        source: "hellorobot",
        generatedAt: "bad-date",
        items: [],
      }),
    ).toBeNull();
  });

  it("accepts a valid cached-feed envelope without rewriting its publication dates", () => {
    const cached = item({ provenance: "hellorobot-snapshot" });
    const feed = parsePublishedFeedV1({
      version: 1,
      source: "hellorobot",
      generatedAt: "2026-12-08T11:00:00.000Z",
      items: [cached],
    });

    expect(feed?.items[0]?.publishedAt).toBe(cached.publishedAt);
    expect(feed?.items[0]?.provenance).toBe("hellorobot-snapshot");
  });

  it("uses the last valid snapshot after an unavailable or malformed primary feed", () => {
    const snapshot = {
      version: 1,
      source: "hellorobot",
      generatedAt: "2026-12-08T11:00:00.000Z",
      items: [item({ provenance: "hellorobot-snapshot" })],
    };

    expect(resolveHellorobotFeed(null, snapshot).stale).toBe(true);
    expect(resolveHellorobotFeed({ version: 1, items: "bad" }, snapshot).feed.items).toHaveLength(
      1,
    );
    expect(resolveHellorobotFeed(null, null).feed.items).toEqual([]);
  });
});
