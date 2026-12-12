import * as stylex from "@stylexjs/stylex";
import { ArrowUpRight } from "lucide-react";
import { tokens } from "@/shared/design/tokens.stylex";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Button } from "@/shared/ui/atoms/Button";
import { Typography } from "@/shared/ui/atoms/Typography";
import { BlockSection } from "@/shared/ui/organisms/BlockSection";

type TimelineStage = {
  title: string;
  duration: string;
  scope: string;
  limit: string;
  start: string;
  packageLabel?: string;
};

const styles = stylex.create({
  list: { listStyle: "none", margin: 0, padding: 0 },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacing1,
    paddingBlock: tokens.spacing2,
    borderBottom: `1px solid ${tokens.colorDivider}`,
    "@media (min-width: 700px)": {
      gridTemplateColumns: "minmax(170px, 0.35fr) minmax(0, 1fr)",
      gap: tokens.spacing3,
    },
  },
  period: { display: "flex", flexDirection: "column", gap: tokens.spacing05 },
  duration: {
    color: tokens.colorPrimary,
    fontSize: "1.4rem",
    fontWeight: 700,
    lineHeight: 1.2,
    fontVariantNumeric: "tabular-nums",
  },
  detail: { minWidth: 0, display: "grid", gap: tokens.spacing05 },
  package: {
    width: "fit-content",
    padding: `${tokens.spacing05} ${tokens.spacing1}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurfaceSunken,
    color: tokens.colorTextSecondary,
    fontSize: tokens.sizeBody2,
  },
  note: {
    marginTop: tokens.spacing3,
    padding: tokens.spacing2,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorPrimarySoft,
  },
  action: { marginTop: tokens.spacing2 },
});

/** Planning ranges distinguish prototype, pilot, production rollout, and scale-up. */
export function AgenticTimelineSection({
  lang,
  alt,
  stages,
}: {
  lang: AppLang;
  alt?: boolean;
  stages: TimelineStage[];
}) {
  const t = useT(lang);

  return (
    <BlockSection
      alt={alt}
      title={t("solutions.agentic-systems.timeline.title")}
      subtitle={t("solutions.agentic-systems.timeline.intro")}
    >
      <ol {...stylex.props(styles.list)}>
        {stages.map((stage) => (
          <li key={stage.title} {...stylex.props(styles.row)}>
            <div {...stylex.props(styles.period)}>
              <Typography variant="body2" color="textSecondary">
                {t(stage.title)}
              </Typography>
              <span {...stylex.props(styles.duration)}>{t(stage.duration)}</span>
              {stage.packageLabel ? (
                <span {...stylex.props(styles.package)}>{t(stage.packageLabel)}</span>
              ) : null}
            </div>
            <div {...stylex.props(styles.detail)}>
              <Typography variant="body2">{t(stage.scope)}</Typography>
              <Typography variant="caption" color="textSecondary">
                <strong>{t("solutions.agentic-systems.timeline.limitLabel")}</strong>{" "}
                {t(stage.limit)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                <strong>{t("solutions.agentic-systems.timeline.startLabel")}</strong>{" "}
                {t(stage.start)}
              </Typography>
            </div>
          </li>
        ))}
      </ol>
      <Typography variant="body2" {...stylex.props(styles.note)}>
        {t("solutions.agentic-systems.timeline.note")}
      </Typography>
      <div {...stylex.props(styles.action)}>
        <Button href="#calculator" variant="outlined">
          {t("solutions.agentic-systems.timeline.cta")}
          <ArrowUpRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </BlockSection>
  );
}
