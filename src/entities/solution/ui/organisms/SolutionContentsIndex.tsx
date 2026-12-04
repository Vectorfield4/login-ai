import * as stylex from "@stylexjs/stylex";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import type { SolutionContentsGroup } from "../../model/contents";

interface SolutionContentsIndexProps {
  lang: AppLang;
  title: string;
  groups: SolutionContentsGroup[];
}

const styles = stylex.create({
  root: {
    position: "sticky",
    zIndex: tokens.zSticky,
    top: tokens.spacing8,
    paddingBlock: tokens.spacing1,
    paddingInline: "max(1.5rem, calc((100vw - 1120px) / 2))",
    borderBlock: `1px solid ${tokens.colorDivider}`,
    backgroundColor: tokens.colorSurface,
    scrollbarColor: `${tokens.colorSecondary} transparent`,
    scrollbarWidth: "thin",
    "@media (max-width: 640px)": { padding: `${tokens.spacing15} ${tokens.spacing2}` },
    "@media (min-width: 1600px)": {
      paddingBlock: tokens.spacing1,
    },
  },
  summary: {
    display: "none",
    "@media (max-width: 640px)": {
      display: "flex",
      alignItems: "center",
      minHeight: 40,
      width: "100%",
      padding: 0,
      color: tokens.colorText,
      cursor: "pointer",
      fontSize: "1rem",
      fontWeight: 600,
    },
    "::after": {
      width: "0.5rem",
      height: "0.5rem",
      marginInlineEnd: tokens.spacing05,
      borderRight: `2px solid ${tokens.colorSecondary}`,
      borderBottom: `2px solid ${tokens.colorSecondary}`,
      content: '""',
      transform: "translateY(-0.125rem) rotate(45deg)",
      transition: `transform ${tokens.durationShort} ${tokens.easingInOut}`,
    },
  },
  title: {
    display: "block",
    marginBlockEnd: tokens.spacing05,
    color: tokens.colorTextSecondary,
    fontSize: "0.75rem",
    fontWeight: 700,
    lineHeight: 1.4,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    "@media (max-width: 640px)": { display: "none" },
  },
  nav: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: tokens.spacing3,
    "@media (max-width: 640px)": { gridTemplateColumns: "minmax(0, 1fr)", gap: tokens.spacing2 },
    "@media (min-width: 1600px)": {
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      gap: tokens.spacing3,
    },
  },
  groupTitle: {
    display: "block",
    marginBlockEnd: tokens.spacing05,
    color: tokens.colorText,
    fontSize: "0.75rem",
    fontWeight: 700,
    lineHeight: 1.4,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  links: {
    display: "flex",
    alignItems: "flex-start",
    flexWrap: "wrap",
    columnGap: tokens.spacing1,
    "@media (max-width: 640px)": {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    },
    "@media (min-width: 1600px)": { display: "flex" },
  },
  link: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: 40,
    paddingBlock: tokens.spacing05,
    paddingInline: tokens.spacing1,
    color: tokens.colorText,
    fontSize: "0.875rem",
    lineHeight: 1.4,
    textDecoration: "none",
    overflowWrap: "anywhere",
    ":hover": {
      color: tokens.colorPrimary,
      textDecoration: "underline",
      textDecorationThickness: 2,
      textUnderlineOffset: "0.2em",
    },
    ":focus-visible": { outline: `3px solid ${tokens.colorPrimary}`, outlineOffset: 2 },
    "@media (max-width: 640px)": { paddingInline: tokens.spacing05 },
    "@media (min-width: 1600px)": { paddingInline: tokens.spacing05 },
  },
  expanded: {
    ":open > summary::after": {
      transform: "translateY(0.125rem) rotate(225deg)",
    },
  },
});

/** Native disclosure for small screens and grouped sticky navigation elsewhere. */
export function SolutionContentsIndex({ lang, title, groups }: SolutionContentsIndexProps) {
  const t = useT(lang);
  return (
    <details
      open
      className={`dossier-index ${stylex.props(styles.root, styles.expanded).className}`}
      data-solution-index
    >
      <summary className={stylex.props(styles.summary).className}>{title}</summary>
      <span aria-hidden="true" className={stylex.props(styles.title).className}>
        {title}
      </span>
      <nav
        className={`dossier-index-links ${stylex.props(styles.nav).className}`}
        aria-label={title}
      >
        {groups.map((group) => (
          <div className="dossier-index-group" key={group.label}>
            <strong className={stylex.props(styles.groupTitle).className}>{t(group.label)}</strong>
            <div className={`dossier-index-group-links ${stylex.props(styles.links).className}`}>
              {group.entries.map((entry) => (
                <a
                  key={entry.href}
                  className={stylex.props(styles.link).className}
                  href={entry.href}
                  data-folio-link
                >
                  {t(entry.label)}
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </details>
  );
}
