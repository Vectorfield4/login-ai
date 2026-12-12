import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { importArchiveBytes, importArchiveFromUrl } from "../scripts/import-ai-finance-bundle.mjs";

const publishedAt = "2026-12-10T10:00:00.000Z";
const imagePath = "assets/images/articles/af-market-outlook.png";
const imageBytes = Buffer.from("local image fixture");
const imageSha256 = sha256(imageBytes);
const locales = {
  ru: {
    title: "Обзор рынка за декабрь",
    description: "Подробный материал о проверяемых изменениях корпоративного рынка и их контексте.",
    excerpt: "Краткий обзор корпоративных событий и рыночных сигналов.",
  },
  en: {
    title: "December market outlook",
    description: "A detailed account of verifiable corporate market changes and their context.",
    excerpt: "A concise overview of corporate events and market signals.",
  },
};
type Locale = keyof typeof locales;

function manifest(items: Locale[] = ["ru", "en"]) {
  return {
    version: 1,
    source: "ai-finance",
    generatedAt: "2026-12-11T12:00:00.000Z",
    items: items.map((lang) => {
      const localized = locales[lang];
      const slug = "af-market-outlook";
      const articlePath = `articles/${slug}.${lang}.md`;
      const article = articleBytes(lang);
      return {
        source: "ai-finance",
        id: "news-42",
        slug,
        lang,
        ...localized,
        publishedAt,
        canonicalUrl: `/${lang}/news/${slug}/`,
        articlePath,
        articleSha256: sha256(article),
        assets: [{ path: imagePath, sha256: imageSha256 }],
        image: imagePath,
        provenance: {
          eventSources: ["https://finance.example.test/news/42"],
          enrichmentSources: [],
        },
      };
    }),
  };
}

function articleBytes(lang: "ru" | "en"): Buffer {
  const localized = locales[lang];
  const canonicalUrl = `/${lang}/news/af-market-outlook/`;
  return Buffer.from(
    [
      "---",
      `title: ${JSON.stringify(localized.title)}`,
      `description: ${JSON.stringify(localized.description)}`,
      `excerpt: ${JSON.stringify(localized.excerpt)}`,
      `publishedAt: ${JSON.stringify(publishedAt)}`,
      "draft: false",
      `canonicalUrl: ${JSON.stringify(canonicalUrl)}`,
      "source: ai-finance",
      "category: industry",
      "---",
      "",
      "Published article body with the source citation https://finance.example.test/news/42.",
      "",
    ].join("\n"),
  );
}

function archiveBytes(items: Locale[] = ["ru", "en"], typeOverride?: string): Buffer {
  const value = manifest(items);
  const entries = new Map<string, Buffer>([
    ["manifest.json", Buffer.from(`${JSON.stringify(value)}\n`)],
  ]);
  if (items.length > 0) {
    for (const lang of items)
      entries.set(`articles/af-market-outlook.${lang}.md`, articleBytes(lang));
    entries.set(imagePath, imageBytes);
  }
  return gzipSync(makeTar(entries, typeOverride));
}

function makeTar(entries: Map<string, Buffer>, typeOverride?: string): Buffer {
  const chunks: Buffer[] = [];
  for (const [path, content] of entries) {
    const header = Buffer.alloc(512);
    writeField(header, 0, 100, Buffer.from(path));
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, content.length);
    writeOctal(header, 136, 12, 0);
    header.fill(32, 148, 156);
    header[156] = typeOverride ? typeOverride.charCodeAt(0) : 48;
    header.write("ustar\0", 257, "ascii");
    header.write("00", 263, "ascii");
    const checksum = header.reduce((sum, byte) => sum + byte, 0);
    header.write(`${checksum.toString(8).padStart(6, "0")}\0 `, 148, "ascii");
    chunks.push(header, content);
    const remainder = content.length % 512;
    if (remainder) chunks.push(Buffer.alloc(512 - remainder));
  }
  chunks.push(Buffer.alloc(1024));
  return Buffer.concat(chunks);
}

function writeField(target: Buffer, offset: number, length: number, value: Buffer): void {
  value.copy(target, offset, 0, length);
}

function writeOctal(target: Buffer, offset: number, length: number, value: number): void {
  target.write(`${value.toString(8).padStart(length - 1, "0")}\0`, offset, "ascii");
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

describe("AI Finance article archive importer", () => {
  it("imports only manifest-approved locale articles and assets", async () => {
    const root = await mkdtemp(join(tmpdir(), "login-ai-af-import-"));
    try {
      const result = await importArchiveBytes(archiveBytes(), root);
      expect(result.importedFiles).toBe(3);
      expect(await readFile(join(root, "articles", "af-market-outlook.ru.md"), "utf8")).toContain(
        "source: ai-finance",
      );
      expect(await readFile(join(root, "articles", "af-market-outlook.en.md"), "utf8")).toContain(
        "draft: false",
      );
      expect(
        await readFile(join(root, "assets", "images", "articles", "af-market-outlook.png")),
      ).toEqual(imageBytes);
      const marker = JSON.parse(
        await readFile(join(root, "content", "feeds", "ai-finance-import.json"), "utf8"),
      );
      expect(marker.files).toHaveLength(3);

      await importArchiveBytes(archiveBytes([]), root);
      await expect(
        readFile(join(root, "articles", "af-market-outlook.ru.md")),
      ).rejects.toMatchObject({ code: "ENOENT" });
      expect(
        JSON.parse(await readFile(join(root, "content", "feeds", "ai-finance-import.json"), "utf8"))
          .files,
      ).toEqual([]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("does not overwrite a local article file without prior import ownership", async () => {
    const root = await mkdtemp(join(tmpdir(), "login-ai-af-collision-"));
    const path = join(root, "articles", "af-market-outlook.ru.md");
    try {
      await mkdir(join(root, "articles"), { recursive: true });
      await writeFile(path, "user-authored content");
      await expect(importArchiveBytes(archiveBytes(), root)).rejects.toThrow(
        /overwrite a file not owned/,
      );
      expect(await readFile(path, "utf8")).toBe("user-authored content");
      await expect(
        readFile(join(root, "content", "feeds", "ai-finance-import.json")),
      ).rejects.toMatchObject({ code: "ENOENT" });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects links, corrupt digests, and files outside the manifest", async () => {
    const root = await mkdtemp(join(tmpdir(), "login-ai-af-invalid-"));
    try {
      await expect(importArchiveBytes(archiveBytes(["ru"], "2"), root)).rejects.toThrow(
        /link or non-regular/,
      );
      const invalid = manifest(["ru"]);
      invalid.items[0].articleSha256 = "0".repeat(64);
      const entries = new Map<string, Buffer>([
        ["manifest.json", Buffer.from(JSON.stringify(invalid))],
      ]);
      entries.set("articles/af-market-outlook.ru.md", articleBytes("ru"));
      entries.set(imagePath, imageBytes);
      entries.set("articles/af-market-outlook.en.md", articleBytes("en"));
      await expect(importArchiveBytes(gzipSync(makeTar(entries)), root)).rejects.toThrow(
        /digest|not approved/,
      );
      await expect(
        readFile(join(root, "content", "feeds", "ai-finance-import.json")),
      ).rejects.toMatchObject({ code: "ENOENT" });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("downloads from the configured HTTPS origin without exposing its bearer token", async () => {
    const root = await mkdtemp(join(tmpdir(), "login-ai-af-download-"));
    const bytes = archiveBytes(["ru"]);
    try {
      const result = await importArchiveFromUrl({
        url: "https://archive.example.test/current.tar.gz",
        token: "archive-secret",
        repositoryRoot: root,
        fetchImpl: async (_url: URL | RequestInfo, init?: RequestInit) => {
          const headers = (init?.headers ?? {}) as Record<string, string>;
          expect(headers.authorization).toBe("Bearer archive-secret");
          return new Response(new Uint8Array(bytes), { status: 200 });
        },
      });
      expect(result.articleCount).toBe(1);
      const marker = await readFile(
        join(root, "content", "feeds", "ai-finance-import.json"),
        "utf8",
      );
      expect(marker).not.toContain("archive-secret");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
