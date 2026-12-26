import * as stylex from "@stylexjs/stylex";
import { useCallback, useEffect, useRef, useState } from "react";
import { routeUrl } from "@/shared/data/routes";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { NAV_ITEMS } from "../../model/nav";
import NavLink from "../atoms/NavLink";
import NavDropdown from "../molecules/NavDropdown";

type AppBarNavProps = {
  currentPath: string;
  lang: AppLang;
  onOpenChange: (open: boolean) => void;
};

/**
 * Delay before the open section closes on mouse leave (ms). It only covers the
 * gap between the trigger and its panel; hovering another section or a plain
 * link closes the current one at once.
 */
const CLOSE_DELAY_MS = 180;

const styles = stylex.create({
  nav: {
    // Served to every width, shown only from `md`: the desktop nav ships in the
    // static HTML while `isMobile` is still `false` before hydration, and without
    // this gate a phone painted the full menu and widened the page until the
    // island mounted.
    display: {
      default: "none",
      "@media (min-width: 900px)": "flex",
    },
    alignItems: "center",
    gap: tokens.spacing05,
    position: "relative",
    fontSize: "clamp(15px,1.05vw,18px)",
    letterSpacing: "-.016em",
  },
});

/**
 * Desktop navigation of the app shell: sections with menus, plain links
 * otherwise. The open section lives here, so opening one section — or hovering
 * a plain link — closes the others without the old delay lingering.
 */
export default function AppBarNav({ currentPath, lang, onOpenChange }: AppBarNavProps) {
  const t = useT(lang);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const nav = useRef<HTMLElement>(null);
  const cancelClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openSection = (key: string) => {
    cancelClose();
    setOpenKey(key);
    onOpenChange(true);
  };

  const closeNow = useCallback(() => {
    cancelClose();
    setOpenKey(null);
    onOpenChange(false);
  }, [cancelClose, onOpenChange]);

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      if (!nav.current?.querySelector('[role="menu"] :focus-visible')) closeNow();
    }, CLOSE_DELAY_MS);
  };

  useEffect(() => cancelClose, [cancelClose]);
  useEffect(() => {
    if (!openKey) return;
    const outside = (event: Event) => {
      if (!(event.target instanceof Node)) return;
      const section = nav.current?.querySelector('button[aria-expanded="true"]')?.parentElement;
      if (
        !nav.current?.contains(event.target) ||
        (event.type === "focusin" && !section?.contains(event.target))
      )
        closeNow();
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (nav.current?.contains(document.activeElement)) {
        nav.current.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      }
      closeNow();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openKey, closeNow]);

  return (
    <nav
      ref={nav}
      itemScope
      itemType={schemaIri(SCHEMA_TYPE.siteNavigationElement)}
      {...stylex.props(styles.nav)}
    >
      {NAV_ITEMS.map((item) =>
        item.children ? (
          <NavDropdown
            key={item.titleKey}
            item={item}
            currentPath={currentPath}
            lang={lang}
            open={openKey === item.titleKey}
            onEnter={() => openSection(item.titleKey)}
            onLeave={scheduleClose}
            onNavigate={closeNow}
          />
        ) : (
          <NavLink
            key={item.titleKey}
            href={routeUrl(item.path ?? "/", lang)}
            variant="bar"
            active={currentPath === item.path}
            current={currentPath === item.path ? "page" : undefined}
            onMouseEnter={closeNow}
          >
            {t(item.titleKey)}
          </NavLink>
        ),
      )}
    </nav>
  );
}
