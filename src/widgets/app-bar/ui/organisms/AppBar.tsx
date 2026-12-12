import * as stylex from "@stylexjs/stylex";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/shared/config/constants";
import { getCleanPath, routeUrl } from "@/shared/data/routes";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { useBreakpointDown } from "@/shared/hooks/useMatchMedia";
import { type AppLang, useT } from "@/shared/hooks/useT";
import Container from "@/shared/ui/atoms/Container";
import IconButton from "@/shared/ui/atoms/IconButton";
import LanguageToggle from "@/shared/ui/molecules/LanguageToggle";
import ThemeToggle from "@/shared/ui/molecules/ThemeToggle";
import Drawer from "@/shared/ui/organisms/Drawer";
import { updateAppBarVisibility } from "../../model/visibility";
import Brand from "../atoms/Brand";
import AppBarDrawer from "./AppBarDrawer";
import AppBarNav from "./AppBarNav";

/** Current path without the locale prefix; empty before hydration. */
function useCurrentPathname(): string {
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    const updatePathname = () => setPathname(window.location.pathname);
    updatePathname();
    window.addEventListener("popstate", updatePathname);
    return () => window.removeEventListener("popstate", updatePathname);
  }, []);

  return pathname;
}

const styles = stylex.create({
  bar: {
    position: "sticky",
    top: 0,
    zIndex: tokens.zAppbar,
    backgroundColor: tokens.colorSurface,
    boxShadow: tokens.shadow1,
    transition: "transform 180ms cubic-bezier(0.16, 1, 0.3, 1)",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  hidden: { transform: "translateY(-100%)" },
  row: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing05,
    paddingBlock: tokens.spacing1,
  },
  spacer: { flexGrow: 1 },
  email: {
    fontSize: tokens.sizeBody2,
    color: tokens.colorTextSecondary,
    textDecoration: "none",
    whiteSpace: "nowrap",
    ":hover": { color: tokens.colorPrimary, textDecoration: "underline" },
  },
});

/** App shell header: brand, navigation, language and theme toggles, mobile drawer. */
export function AppBar({ lang }: { lang: AppLang }) {
  const t = useT(lang);
  const currentPath = getCleanPath(useCurrentPathname());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);
  const isMobile = useBreakpointDown("md");

  useEffect(() => {
    if (focusWithin || drawerOpen || menuOpen) {
      hiddenRef.current = false;
      setHidden(false);
    }
  }, [drawerOpen, focusWithin, menuOpen]);

  useEffect(() => {
    let previousY = window.scrollY;
    let accumulatedDelta = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const state = updateAppBarVisibility({
        currentY,
        previousY,
        accumulatedDelta,
        hidden: hiddenRef.current,
        forcedVisible: focusWithin || drawerOpen || menuOpen,
      });
      previousY = currentY;
      accumulatedDelta = state.accumulatedDelta;
      hiddenRef.current = state.hidden;
      setHidden(state.hidden);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [drawerOpen, focusWithin, menuOpen]);

  return (
    <header
      {...stylex.props(
        styles.bar,
        hidden && !focusWithin && !drawerOpen && !menuOpen && styles.hidden,
      )}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setFocusWithin(false);
        }
      }}
    >
      <Container style={styles.row}>
        {isMobile ? (
          <IconButton label={t("ui.menu.openMenu")} onClick={() => setDrawerOpen(true)}>
            <Menu size={20} />
          </IconButton>
        ) : null}
        <Brand href={routeUrl("/", lang)} lang={lang} />
        {isMobile ? null : (
          <a href={`mailto:${CONTACT_EMAIL}`} {...stylex.props(styles.email)}>
            {CONTACT_EMAIL}
          </a>
        )}
        <div {...stylex.props(styles.spacer)} />
        {isMobile ? null : (
          <AppBarNav currentPath={currentPath} lang={lang} onOpenChange={setMenuOpen} />
        )}
        <LanguageToggle lang={lang} />
        <ThemeToggle lang={lang} />
      </Container>
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} label={t("ui.menu.openMenu")}>
        <AppBarDrawer
          currentPath={currentPath}
          lang={lang}
          onNavigate={() => setDrawerOpen(false)}
        />
      </Drawer>
    </header>
  );
}
