import { describe, expect, it } from "vitest";
import { buildReport, parseSitemapXml, routeKey } from "../scripts/crawler-site-qa.mjs";

describe("Login AI crawler QA report", () => {
  it("parses sitemap URLs and decodes XML entities", () => {
    const urls = parseSitemapXml(
      "<urlset><url><loc>https://loginai.ru/ru/?a=1&amp;b=2</loc></url><url><loc>https://loginai.ru/en/</loc></url></urlset>",
    );

    expect(urls).toEqual(["https://loginai.ru/ru/?a=1&b=2", "https://loginai.ru/en/"]);
  });

  it("rejects sitemap indexes so callers compare actual page URLs", () => {
    expect(() => parseSitemapXml("<sitemapindex><sitemap /></sitemapindex>")).toThrow(
      "pass the built sitemap-0.xml",
    );
  });

  it("matches crawled, errored, and missing routes by locale and pathname", () => {
    const report = buildReport({
      sitemapUrls: [
        "https://loginai.ru/",
        "https://loginai.ru/en/",
        "https://loginai.ru/ru/services/",
        "https://loginai.ru/en/services/",
      ],
      pageEvents: [
        {
          requested_url: "https://loginai.ru/",
          final_url: "https://loginai.ru/",
          canonical_url: "https://loginai.ru/",
          title: "Login AI",
          language: "ru",
          http_status: 200,
          content_type: "text/html",
        },
        {
          requested_url: "https://loginai.ru/en/",
          final_url: "https://loginai.ru/en/",
          canonical_url: "https://loginai.ru/en/",
          title: "Login AI",
          language: "en",
          http_status: 200,
          content_type: "text/html",
        },
      ],
      errorEvents: [
        {
          requested_url: "https://loginai.ru/ru/services/",
          error_code: "FETCH_FAILED",
          message: "timeout",
          retryable: true,
        },
      ],
      baseUrl: "https://loginai.ru",
      jobId: "job-1",
      job: { state: "CompletedWithErrors", counters: { fetched: 2, failed: 1 } },
    });

    expect(routeKey("https://other-host.invalid/en/services").key).toBe("en:/en/services/");
    expect(report.summary).toMatchObject({
      sitemapPages: 4,
      discoveredPages: 2,
      sitemapErrors: 1,
      missingPages: 1,
      locales: {
        ru: { sitemap: 2, discovered: 1, errors: 1, missing: 0 },
        en: { sitemap: 2, discovered: 1, errors: 0, missing: 1 },
      },
    });
    expect(report.errors[0]?.path).toBe("/ru/services/");
    expect(report.missing[0]?.path).toBe("/en/services/");
    expect(report.discovered[0]?.title).toBe("Login AI");
  });
});
