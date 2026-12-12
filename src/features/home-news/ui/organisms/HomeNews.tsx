import * as stylex from "@stylexjs/stylex";
import type { HomeNewsColumn } from "@/features/home-news/model/newsFeed";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { useT } from "@/shared/hooks/useT";

interface HomeNewsProps {
  columns: HomeNewsColumn[];
  lang: "ru" | "en";
}

const styles = stylex.create({
  columns: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: tokens.spacing3,
    "@media (max-width: 760px)": { gridTemplateColumns: "minmax(0, 1fr)" },
  },
  column: {
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacing2,
  },
  heading: {
    margin: 0,
    fontSize: tokens.sizeH5,
    fontWeight: tokens.weightH5,
    lineHeight: tokens.lineH5,
  },
  list: { display: "grid", gap: tokens.spacing2, margin: 0, padding: 0, listStyle: "none" },
  card: {
    display: "grid",
    gap: tokens.spacing1,
    padding: tokens.spacing2,
    borderRadius: tokens.radiusBorder,
    color: "inherit",
    textDecoration: "none",
    backgroundColor: "var(--color-surface-raised)",
    boxShadow: tokens.cardShadowRaised,
    transition: `transform ${tokens.transitionNormal} ${tokens.easingOut}`,
    ":hover": { transform: "translateY(-2px)" },
    ":focus-visible": { outline: `3px solid ${tokens.colorPrimary}`, outlineOffset: 3 },
  },
  title: {
    margin: 0,
    fontSize: tokens.sizeH6,
    fontWeight: tokens.weightH6,
    lineHeight: tokens.lineH6,
  },
  excerpt: {
    margin: 0,
    color: "var(--color-text-secondary)",
    fontSize: tokens.sizeBody2,
    lineHeight: tokens.lineBody2,
  },
  metadata: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: tokens.spacing1,
    color: "var(--color-text-secondary)",
    fontSize: "0.75rem",
  },
  empty: { margin: 0, color: "var(--color-text-secondary)", fontSize: tokens.sizeBody2 },
  status: { margin: 0, color: "var(--color-text-secondary)", fontSize: "0.75rem" },
});

export function HomeNews({ columns, lang }: HomeNewsProps) {
  const t = useT(lang);
  const locale = lang === "ru" ? "ru-RU" : "en-GB";
  const languageLabel = (itemLang: string) =>
    itemLang === "ru" ? t("home.newsSourceLangRu") : t("home.newsSourceLangEn");

  return (
    <div {...stylex.props(styles.columns)}>
      {columns.map((column) => (
        <section
          key={column.source}
          aria-labelledby={`home-news-source-${column.source}`}
          {...stylex.props(styles.column)}
        >
          <h3 id={`home-news-source-${column.source}`} {...stylex.props(styles.heading)}>
            {column.title}
          </h3>
          {column.stale && <p {...stylex.props(styles.status)}>{t("home.newsSnapshot")}</p>}
          {column.items.length === 0 ? (
            <p {...stylex.props(styles.empty)}>{t("home.newsEmpty")}</p>
          ) : (
            <ul {...stylex.props(styles.list)}>
              {column.items.map((item) => (
                <li key={`${item.source}:${item.id}`}>
                  <a
                    href={item.canonicalUrl}
                    aria-label={`${t("home.newsRead")}: ${item.title}`}
                    {...stylex.props(styles.card)}
                  >
                    <h4 {...stylex.props(styles.title)}>{item.title}</h4>
                    <p {...stylex.props(styles.excerpt)}>{item.excerpt}</p>
                    <span {...stylex.props(styles.metadata)}>
                      <time dateTime={item.publishedAt}>
                        {new Intl.DateTimeFormat(locale, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(item.publishedAt))}
                      </time>
                      {item.isLanguageFallback && <span>{languageLabel(item.lang)}</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
