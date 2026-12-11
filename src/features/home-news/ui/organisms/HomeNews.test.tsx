import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { HomeNewsColumn } from "@/features/home-news/model/newsFeed";
import { HomeNews } from "./HomeNews";

function column(source: HomeNewsColumn["source"], title: string, count = 1): HomeNewsColumn {
  return {
    source,
    title,
    stale: source === "hellorobot",
    items: Array.from({ length: count }, (_, index) => ({
      source,
      id: `${source}-${index}`,
      lang: "ru" as const,
      title: `Title ${index}`,
      excerpt: `Excerpt ${index}`,
      publishedAt: "2026-01-01T00:00:00.000Z",
      canonicalUrl: `https://example.org/${source}-${index}`,
      provenance:
        source === "hellorobot" ? ("hellorobot-snapshot" as const) : ("login-ai-content" as const),
      isLanguageFallback: false,
    })),
  };
}

const columns: HomeNewsColumn[] = [
  column("login-ai", "LoginAI"),
  column("hellorobot", "Hellorobot"),
  column("ai-finance", "AI Finance"),
];

describe("HomeNews", () => {
  it("рендерит три источника, публикации и ссылку с доступным названием", () => {
    render(<HomeNews columns={columns} lang="ru" />);
    expect(screen.getByRole("heading", { name: "LoginAI" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hellorobot" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "AI Finance" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Читать статью: Title 0" })).toHaveLength(3);
    expect(screen.getAllByText("Excerpt 0")).toHaveLength(3);
    expect(screen.getByText("Данные ленты могут быть устаревшими.")).toBeInTheDocument();
  });

  it("показывает локализованное пустое состояние для каждого источника без статей", () => {
    render(
      <HomeNews
        columns={columns.map((item) => ({ ...item, items: [], stale: false }))}
        lang="ru"
      />,
    );
    expect(screen.getAllByText("Пока нет опубликованных статей.")).toHaveLength(3);
  });
});
