import type { StyleXStyles } from "@stylexjs/stylex";
import * as stylex from "@stylexjs/stylex";
import { ArrowRight } from "lucide-react";
import { routeUrl } from "@/shared/data/routes";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Card, CardContent } from "@/shared/ui/atoms/Card";
import { ListItemScope } from "@/shared/ui/atoms/ListItemScope";
import { Typography } from "@/shared/ui/atoms/Typography";
import type { Solution } from "../../model/solutions";

interface SolutionCardProps {
  solution: Pick<Solution, "slug" | "navTitle" | "tagline" | "image">;
  lang: AppLang;
  /** Ordinal in the enclosing `ItemList`, mirrored into microdata. */
  position: number;
  style?: StyleXStyles;
}

const styles = stylex.create({
  link: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    textDecoration: "none",
    color: "inherit",
  },
  card: { flexGrow: 1, display: "flex", flexDirection: "column" },
  media: {
    display: "block",
    width: "100%",
    aspectRatio: "8 / 5",
    objectFit: "cover",
    borderTopLeftRadius: tokens.radiusBorder,
    borderTopRightRadius: tokens.radiusBorder,
  },
  content: { flexGrow: 1, display: "flex", flexDirection: "column", gap: tokens.spacing1 },
  action: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing1,
    marginTop: "auto",
    paddingTop: tokens.spacing2,
    color: tokens.colorPrimary,
    fontWeight: 600,
  },
});

export function SolutionCard({ solution, lang, position, style }: SolutionCardProps) {
  const t = useT(lang);
  const href = routeUrl(`/solutions/${solution.slug}`, lang);
  return (
    <a
      href={href}
      itemScope
      itemProp="itemListElement"
      itemType={schemaIri(SCHEMA_TYPE.listItem)}
      {...stylex.props(styles.link, style)}
    >
      <ListItemScope position={position} type={SCHEMA_TYPE.product}>
        <Card style={styles.card}>
          {solution.image ? (
            <img src={solution.image} alt="" itemProp="image" {...stylex.props(styles.media)} />
          ) : null}
          <CardContent style={styles.content}>
            <Typography variant="h6" component="h3" itemProp="name">
              {t(solution.navTitle)}
            </Typography>
            <Typography variant="body2" color="textSecondary" itemProp="description">
              {t(solution.tagline)}
            </Typography>
            <span {...stylex.props(styles.action)}>
              {t("solutionPage.openDetails")}
              <ArrowRight size={18} aria-hidden="true" />
            </span>
          </CardContent>
        </Card>
      </ListItemScope>
    </a>
  );
}
