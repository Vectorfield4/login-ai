import type { StyleXStyles } from "@stylexjs/stylex";
import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { Container } from "../atoms/Container";
import { Section } from "../atoms/Section";
import { Typography } from "../atoms/Typography";

type PageHeroProps = {
  title: string;
  subtitle?: string;
  text?: string;
  /** Дополнительный контент под текстом (например, Alert-demoNotice). */
  children?: ReactNode;
  alt?: boolean;
  align?: "start" | "center";
  layout?: "stack" | "split";
  compact?: boolean;
  style?: StyleXStyles;
};

const styles = stylex.create({
  compactSection: {
    paddingBlock: tokens.spacing4,
    "@media (max-width: 640px)": { paddingBlock: tokens.spacing3 },
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacing2,
  },
  centered: {
    width: "100%",
    maxWidth: 840,
    marginInline: "auto",
    textAlign: "center",
  },
  description: { maxWidth: 680, marginInline: "auto" },
  subtitle: {
    fontWeight: 600,
    color: tokens.colorPrimary,
  },
  splitContent: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.05fr) minmax(20rem, 0.95fr)",
    alignItems: "end",
    columnGap: "clamp(2rem, 8vw, 8rem)",
    rowGap: tokens.spacing2,
    "@media (max-width: 700px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
      alignItems: "start",
      rowGap: tokens.spacing15,
    },
  },
  splitTitle: {
    gridColumn: "1",
    maxWidth: "9ch",
    fontSize: "clamp(3rem, 5.5vw, 4.5rem)",
    lineHeight: 1,
    "@media (max-width: 700px)": {
      gridColumn: "1",
      maxWidth: "none",
      fontSize: "clamp(3rem, 12vw, 3.5rem)",
    },
  },
  splitDescription: {
    gridColumn: "2",
    maxWidth: 680,
    marginBottom: "0.35rem",
    fontSize: "1.125rem",
    "@media (max-width: 700px)": {
      gridColumn: "1",
      marginBottom: 0,
      fontSize: "1rem",
    },
  },
});

export function PageHero({
  title,
  subtitle,
  text,
  children,
  alt,
  align = "start",
  layout = "stack",
  compact = false,
  style,
}: PageHeroProps) {
  const centered = align === "center";
  return (
    <Section alt={alt} style={[compact && styles.compactSection, style]}>
      <Container>
        <div
          {...stylex.props(
            styles.content,
            centered && styles.centered,
            layout === "split" && styles.splitContent,
          )}
        >
          {subtitle ? (
            <Typography variant="body1" style={styles.subtitle}>
              {subtitle}
            </Typography>
          ) : null}
          <Typography
            variant="h1"
            itemProp="name"
            style={layout === "split" ? styles.splitTitle : undefined}
          >
            {title}
          </Typography>
          {text ? (
            <Typography
              variant="body1"
              color="textSecondary"
              style={
                centered
                  ? styles.description
                  : layout === "split"
                    ? styles.splitDescription
                    : undefined
              }
              itemProp="description"
            >
              {text}
            </Typography>
          ) : null}
          {children}
        </div>
      </Container>
    </Section>
  );
}
