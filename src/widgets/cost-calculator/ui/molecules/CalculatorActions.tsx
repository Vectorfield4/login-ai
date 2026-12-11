import * as stylex from "@stylexjs/stylex";
import { routeUrl } from "@/shared/data/routes";
import { YM_GOALS } from "@/shared/data/ymGoals";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Button } from "@/shared/ui/atoms";

type CalculatorActionsProps = {
  /** Encoded configuration carried into the CTA URL and the `mailto:` body. */
  config: string;
  lang: AppLang;
};

// Stacked full-width buttons on phones (column cross-axis stretch), a row from
// tablet up.
const styles = stylex.create({
  actions: {
    marginTop: tokens.spacing3,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacing2,
    "@media (min-width: 500px)": { flexDirection: "row", flexWrap: "wrap" },
  },
});

/**
 * Both calculator actions go to contacts. Only the primary action is a
 * conversion; the secondary link stays available without double-counting it.
 */
export function CalculatorActions({ config, lang }: CalculatorActionsProps) {
  const t = useT(lang);
  const contacts = `${routeUrl("/contacts", lang)}?config=${encodeURIComponent(config)}`;
  return (
    <div {...stylex.props(styles.actions)}>
      <Button href={contacts} variant="contained" size="large" ymGoal={YM_GOALS.calculatorPrimary}>
        {t("calculator.cta")}
      </Button>
      <Button href={contacts} variant="outlined" size="large" openContactForm>
        {t("calculator.contacts")}
      </Button>
    </div>
  );
}

export default CalculatorActions;
