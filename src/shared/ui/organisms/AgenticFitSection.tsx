import * as stylex from "@stylexjs/stylex";
import { CircleCheck, CircleSlash } from "lucide-react";
import { tokens } from "@/shared/design/tokens.stylex";
import { type AppLang, useT } from "@/shared/hooks/useT";
import type { FitItem } from "@/shared/types/content";
import { Button } from "@/shared/ui/atoms/Button";
import { Typography } from "@/shared/ui/atoms/Typography";
import { BlockSection } from "@/shared/ui/organisms/BlockSection";

const styles = stylex.create({
  groups: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacing2,
    "@media (min-width: 900px)": {
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: tokens.spacing3,
    },
  },
  group: {
    minWidth: 0,
    padding: tokens.spacing3,
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusBorder,
    backgroundColor: tokens.colorSurface,
  },
  heading: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing1,
    marginBottom: tokens.spacing2,
  },
  iconReady: { color: tokens.colorSuccess, flexShrink: 0 },
  iconPrepare: { color: tokens.colorSecondary, flexShrink: 0 },
  list: { display: "grid", gap: tokens.spacing2, listStyle: "none", margin: 0, padding: 0 },
  item: { paddingTop: tokens.spacing2, borderTop: `1px solid ${tokens.colorDivider}` },
  itemBody: { display: "grid", gap: tokens.spacing05 },
  nextStep: {
    marginTop: tokens.spacing2,
    paddingTop: tokens.spacing2,
    borderTop: `1px solid ${tokens.colorDivider}`,
  },
  action: { marginTop: tokens.spacing3 },
});

/** Solution-specific readiness view; the shared FitBlock remains unchanged for other pages. */
export function AgenticFitSection({
  lang,
  alt,
  items,
  contactHref,
}: {
  lang: AppLang;
  alt?: boolean;
  items: FitItem[];
  contactHref: string;
}) {
  const t = useT(lang);
  const groups = [
    {
      key: "ready",
      title: "solutions.agentic-systems.fit.readyTitle",
      positive: true,
      entries: items.filter((item) => item.positive),
    },
    {
      key: "prepare",
      title: "solutions.agentic-systems.fit.prepareTitle",
      positive: false,
      entries: items.filter((item) => !item.positive),
    },
  ].filter((group) => group.entries.length > 0);

  return (
    <BlockSection
      alt={alt}
      title={t("solutions.agentic-systems.fit.title")}
      subtitle={t("solutions.agentic-systems.fit.intro")}
    >
      <div {...stylex.props(styles.groups)}>
        {groups.map((group) => {
          const Icon = group.positive ? CircleCheck : CircleSlash;
          return (
            <section key={group.key} {...stylex.props(styles.group)}>
              <div {...stylex.props(styles.heading)}>
                <Icon
                  size={20}
                  aria-hidden="true"
                  {...stylex.props(group.positive ? styles.iconReady : styles.iconPrepare)}
                />
                <Typography variant="h5" component="h3">
                  {t(group.title)}
                </Typography>
              </div>
              <ul {...stylex.props(styles.list)}>
                {group.entries.map((item) => (
                  <li key={item.title} {...stylex.props(styles.item)}>
                    <div {...stylex.props(styles.itemBody)}>
                      <Typography variant="h6" component="h4">
                        {t(item.title)}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {t(item.text)}
                      </Typography>
                    </div>
                  </li>
                ))}
              </ul>
              {!group.positive ? (
                <Typography variant="body2" {...stylex.props(styles.nextStep)}>
                  {t("solutions.agentic-systems.fit.nextStep")}
                </Typography>
              ) : null}
            </section>
          );
        })}
      </div>
      <div {...stylex.props(styles.action)}>
        <Button href={contactHref} size="large">
          {t("solutions.agentic-systems.fit.cta")}
        </Button>
      </div>
    </BlockSection>
  );
}
