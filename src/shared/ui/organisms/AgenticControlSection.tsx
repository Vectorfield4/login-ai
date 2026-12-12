import * as stylex from "@stylexjs/stylex";
import { CircleCheck, CircleDashed, Clock3, FileText, UserRound } from "lucide-react";
import { tokens } from "@/shared/design/tokens.stylex";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Typography } from "@/shared/ui/atoms/Typography";
import { BlockSection } from "@/shared/ui/organisms/BlockSection";

const styles = stylex.create({
  preview: {
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusBorder,
    backgroundColor: tokens.colorSurface,
    overflow: "hidden",
  },
  topbar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing1,
    padding: `${tokens.spacing15} ${tokens.spacing2}`,
    borderBottom: `1px solid ${tokens.colorDivider}`,
    backgroundColor: tokens.colorSurfaceSunken,
  },
  demoLabel: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacing05,
    padding: `${tokens.spacing05} ${tokens.spacing1}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorPrimarySoft,
    color: tokens.colorPrimarySoftText,
    fontSize: tokens.sizeBody2,
    fontWeight: 600,
  },
  content: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacing2,
    padding: tokens.spacing2,
    "@media (min-width: 900px)": { gridTemplateColumns: "minmax(0, 1.65fr) minmax(260px, 1fr)" },
  },
  column: { minWidth: 0 },
  task: {
    padding: tokens.spacing2,
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusShape,
  },
  taskHeader: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing1,
    marginBottom: tokens.spacing2,
  },
  status: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacing05,
    padding: `${tokens.spacing05} ${tokens.spacing1}`,
    border: `1px solid ${tokens.colorPrimary}`,
    borderRadius: 999,
    color: tokens.colorPrimaryDark,
    fontSize: tokens.sizeBody2,
    fontWeight: 600,
  },
  events: { display: "grid", gap: tokens.spacing15, listStyle: "none", margin: 0, padding: 0 },
  event: {
    display: "grid",
    gridTemplateColumns: "24px minmax(0, 1fr)",
    gap: tokens.spacing1,
    alignItems: "start",
  },
  eventIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
    borderRadius: "50%",
    backgroundColor: tokens.colorSuccessSoft,
    color: tokens.colorSuccess,
  },
  eventMeta: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: tokens.spacing1 },
  eventTime: { color: tokens.colorTextSecondary, fontVariantNumeric: "tabular-nums" },
  eventActor: {
    paddingInline: tokens.spacing1,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurfaceSunken,
    color: tokens.colorTextSecondary,
  },
  handoff: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacing2,
    height: "100%",
    padding: tokens.spacing2,
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurfaceSunken,
  },
  sourceList: { display: "grid", gap: tokens.spacing1, margin: 0, padding: 0, listStyle: "none" },
  source: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing1,
    padding: `${tokens.spacing1} ${tokens.spacing15}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurface,
  },
  sourceIcon: { color: tokens.colorSecondary },
  handoffStatus: {
    display: "grid",
    gridTemplateColumns: "24px minmax(0, 1fr)",
    gap: tokens.spacing1,
    alignItems: "start",
    paddingTop: tokens.spacing2,
    borderTop: `1px solid ${tokens.colorDivider}`,
  },
  note: { paddingInline: tokens.spacing2, paddingBottom: tokens.spacing2 },
});

/** Static, clearly labeled preview; its sample events do not imply a shipped product screen. */
export function AgenticControlSection({ lang, alt }: { lang: AppLang; alt?: boolean }) {
  const t = useT(lang);
  const eventKeys = [0, 1, 2, 3] as const;
  const sourceKeys = [0, 1] as const;

  return (
    <BlockSection
      alt={alt}
      title={t("solutions.agentic-systems.control.title")}
      subtitle={t("solutions.agentic-systems.control.subtitle")}
    >
      <section
        aria-label={t("solutions.agentic-systems.control.demoLabel")}
        {...stylex.props(styles.preview)}
      >
        <div {...stylex.props(styles.topbar)}>
          <Typography variant="h6" component="h3">
            {t("solutions.agentic-systems.control.taskTitle")}
          </Typography>
          <span {...stylex.props(styles.demoLabel)}>
            <FileText size={14} aria-hidden="true" />
            {t("solutions.agentic-systems.control.demoLabel")}
          </span>
        </div>
        <div {...stylex.props(styles.content)}>
          <div {...stylex.props(styles.column, styles.task)}>
            <div {...stylex.props(styles.taskHeader)}>
              <div>
                <Typography variant="overline" color="textSecondary">
                  {t("solutions.agentic-systems.control.taskLabel")}
                </Typography>
                <Typography variant="body1">
                  {t("solutions.agentic-systems.control.taskName")}
                </Typography>
              </div>
              <span {...stylex.props(styles.status)}>
                <Clock3 size={15} aria-hidden="true" />
                {t("solutions.agentic-systems.control.pending")}
              </span>
            </div>
            <ol {...stylex.props(styles.events)}>
              {eventKeys.map((index) => (
                <li key={index} {...stylex.props(styles.event)}>
                  <span {...stylex.props(styles.eventIcon)}>
                    {index === 3 ? (
                      <CircleDashed size={16} aria-hidden="true" />
                    ) : (
                      <CircleCheck size={16} aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <div {...stylex.props(styles.eventMeta)}>
                      <Typography variant="caption" {...stylex.props(styles.eventTime)}>
                        {t(`solutions.agentic-systems.control.events.${index}.time`)}
                      </Typography>
                      <Typography variant="caption" {...stylex.props(styles.eventActor)}>
                        {t(`solutions.agentic-systems.control.events.${index}.actor`)}
                      </Typography>
                    </div>
                    <Typography variant="body2">
                      {t(`solutions.agentic-systems.control.events.${index}.label`)}
                    </Typography>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside {...stylex.props(styles.handoff)}>
            <Typography variant="h6" component="h3">
              {t("solutions.agentic-systems.control.handoffTitle")}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {t("solutions.agentic-systems.control.handoffReason")}
            </Typography>
            <ul {...stylex.props(styles.sourceList)}>
              {sourceKeys.map((index) => (
                <li key={index} {...stylex.props(styles.source)}>
                  <FileText size={16} aria-hidden="true" {...stylex.props(styles.sourceIcon)} />
                  <Typography variant="body2">
                    {t(`solutions.agentic-systems.control.sources.${index}`)}
                  </Typography>
                </li>
              ))}
            </ul>
            <div {...stylex.props(styles.handoffStatus)}>
              <UserRound size={18} aria-hidden="true" {...stylex.props(styles.sourceIcon)} />
              <div>
                <Typography variant="body2">
                  {t("solutions.agentic-systems.control.assignee")}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {t("solutions.agentic-systems.control.nextStep")}
                </Typography>
              </div>
            </div>
          </aside>
        </div>
      </section>
      <Typography variant="caption" color="textSecondary" {...stylex.props(styles.note)}>
        {t("solutions.agentic-systems.control.disclaimer")}
      </Typography>
    </BlockSection>
  );
}
