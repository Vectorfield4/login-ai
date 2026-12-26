import * as stylex from "@stylexjs/stylex";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/shared/config/constants";
import { getCleanPath, routeUrl } from "@/shared/data/routes";
import { darkTheme, tokens } from "@/shared/design/tokens.stylex.ts";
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
    borderBottom: `1px solid ${tokens.colorDivider}`,
    transition: "transform 180ms cubic-bezier(0.16, 1, 0.3, 1)",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  floating: {
    height: 76,
    marginBottom: -76,
    display: "flex",
    alignItems: "center",
    "@media (max-width: 899px)": { height: 64, marginBottom: -64 },
  },
  clear: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    fontFamily: "Manrope, system-ui, sans-serif",
  },
  wide: {
    maxWidth: "none",
    paddingInline: "clamp(20px, 5vw, 112px)",
    "@media (max-width: 1180px)": { paddingInline: 16 },
  },
  homeBrand: { paddingInlineStart: 0 },
  menuButton: {
    flexShrink: 0,
    "@media (min-width: 900px)": { display: "none" },
    ":focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 },
  },
  hidden: { transform: "translateY(-100%)" },
  row: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing05,
    paddingBlock: tokens.spacing1,
  },
  tools: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    padding: 4,
    borderRadius: 10,
    "@media (max-width: 899px)": { gap: 0, paddingBlock: 0 },
  },
  onFilm: {
    color: "#fbfcff",
    "--nav-sheet": "#202c3c",
    "--nav-selected": "#ffe493",
    "--nav-ink": "#12243b",
    "--nav-frame": "#151e2b",
    "--nav-background": "#fbfcff",
    "--nav-foreground": "#12243b",
  },
  spacer: { flexGrow: 1 },
  email: {
    fontSize: tokens.sizeBody2,
    color: tokens.colorTextSecondary,
    textDecoration: "none",
    whiteSpace: "nowrap",
    "@media (max-width: 899px)": { display: "none" },
    ":hover": { color: tokens.colorPrimary, textDecoration: "underline" },
  },
});

/** App shell header: brand, navigation, language and theme toggles, mobile drawer. */
export function AppBar({ lang, overlayId }: { lang: AppLang; overlayId?: string }) {
  const [overFilm, setOverFilm] = useState(Boolean(overlayId));
  useEffect(() => {
    if (!overlayId) return;
    const hero = document.getElementById(overlayId);
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setOverFilm(entry.isIntersecting), {
      rootMargin: "-76px 0px 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [overlayId]);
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
        Boolean(overlayId) && styles.floating,
        overFilm && darkTheme,
        overFilm && styles.clear,
        hidden && !overFilm && !focusWithin && !drawerOpen && !menuOpen && styles.hidden,
      )}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setFocusWithin(false);
        }
      }}
    >
      <Container style={[styles.row, Boolean(overlayId) && styles.wide]}>
        {isMobile || overlayId ? (
          <IconButton
            label={t("ui.menu.openMenu")}
            onClick={() => setDrawerOpen(true)}
            style={styles.menuButton}
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
          >
            <Menu size={20} />
          </IconButton>
        ) : null}
        <Brand
          href={routeUrl("/", lang)}
          lang={lang}
          style={Boolean(overlayId) && styles.homeBrand}
        />
        {isMobile ? null : (
          <a href={`mailto:${CONTACT_EMAIL}`} {...stylex.props(styles.email)}>
            {CONTACT_EMAIL}
          </a>
        )}
        <div {...stylex.props(styles.spacer)} />
        <div {...stylex.props(styles.tools, overFilm && styles.onFilm)}>
          {isMobile ? null : (
            <AppBarNav currentPath={currentPath} lang={lang} onOpenChange={setMenuOpen} />
          )}
          <LanguageToggle lang={lang} />
          <ThemeToggle lang={lang} />
        </div>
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
