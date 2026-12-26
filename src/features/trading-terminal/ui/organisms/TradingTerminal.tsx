import * as stylex from "@stylexjs/stylex";
import { ArrowUpRight, ChartCandlestick, Unplug, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { routeUrl } from "@/shared/data/routes";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { YM_GOAL_TARGETS, YM_GOALS } from "@/shared/data/ymGoals";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Button, Container, Section } from "@/shared/ui/atoms";
import { TerminalScene } from "./TerminalScene";
import { styles } from "./terminalStyles";

type Props = {
  lang: AppLang;
  title: string;
  description: string;
  tagline: string;
};

function reportActivation(lang: AppLang) {
  const { ym } = window as Window & { ym?: (...args: unknown[]) => void };
  const placement = YM_GOALS.tradingTerminal;
  ym?.(109615934, "reachGoal", YM_GOAL_TARGETS[placement], {
    page: window.location.pathname,
    lang,
    placement,
  });
}

export function TradingTerminal({ lang, title, description, tagline }: Props) {
  const t = useT(lang);
  const reported = useRef(false);
  const [interactive, setInteractive] = useState(false);
  const [halted, setHalted] = useState(false);

  useEffect(() => setInteractive(true), []);

  function toggle() {
    setHalted(!halted);
    if (!reported.current) {
      reported.current = true;
      reportActivation(lang);
    }
  }

  return (
    <Section
      itemScope
      itemProp="mainEntity"
      itemType={schemaIri(SCHEMA_TYPE.service)}
      style={[styles.shell, halted && styles.stopped]}
    >
      <div aria-hidden="true" {...stylex.props(styles.sweep)} />
      <Container style={styles.container}>
        <div {...stylex.props(styles.grid)} data-trading-terminal={halted ? "halted" : "ready"}>
          <div {...stylex.props(styles.offer)}>
            <div {...stylex.props(styles.eyebrow, halted && styles.alarm)}>
              <ChartCandlestick size={19} aria-hidden="true" />
              {t("tradingTerminal.label")}
            </div>
            <h1 itemProp="name" {...stylex.props(styles.heading)}>
              {t(title)}
            </h1>
            <p itemProp="description" {...stylex.props(styles.description)}>
              {t(description)}
            </p>
            <div {...stylex.props(styles.actions)}>
              <Button
                href={routeUrl("/contacts", lang)}
                ymGoal={YM_GOALS.serviceDetailHero}
                size="large"
                style={[styles.cta, halted && styles.ctaStopped]}
              >
                {t("servicePage.ctaButton")}
                <ArrowUpRight aria-hidden="true" size={18} />
              </Button>
            </div>
            <p {...stylex.props(styles.tagline)}>{t(tagline)}</p>
          </div>
          <div {...stylex.props(styles.instrument)}>
            <TerminalScene halted={halted} />
            <div {...stylex.props(styles.controls)}>
              <div {...stylex.props(styles.signal, halted && styles.alarm)}>
                <span {...stylex.props(styles.light)} />
                <span {...stylex.props(styles.demo)}>{t("tradingTerminal.demo")}</span>
                <output>{t(halted ? "tradingTerminal.stopped" : "tradingTerminal.ready")}</output>
              </div>
              {interactive && (
                <button
                  data-terminal-switch=""
                  type="button"
                  onClick={toggle}
                  {...stylex.props(styles.toggle)}
                >
                  {halted ? (
                    <Zap size={16} aria-hidden="true" />
                  ) : (
                    <Unplug size={16} aria-hidden="true" />
                  )}
                  {t(halted ? "tradingTerminal.reconnect" : "tradingTerminal.disconnect")}
                </button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
