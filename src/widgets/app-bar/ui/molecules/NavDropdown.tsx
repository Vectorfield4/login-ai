import * as stylex from "@stylexjs/stylex";
import { ChevronDown } from "lucide-react";
import { type KeyboardEvent, useCallback, useId, useLayoutEffect, useRef } from "react";
import { routeUrl } from "@/shared/data/routes";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { isItemActive, type NavItem } from "../../model/nav";
import NavLink from "../atoms/NavLink";
import NavFlyout from "./NavFlyout";

type NavDropdownProps = {
  item: NavItem;
  currentPath: string;
  lang: AppLang;
  /** Whether this section's panel is open; owned by the nav for exclusivity. */
  open: boolean;
  /** Opens this section at once, closing any other that was open. */
  onEnter: () => void;
  /** Schedules closing after the cursor leaves the trigger and panel. */
  onLeave: () => void;
  /** Navigates away: closes the panel at once. */
  onNavigate: () => void;
};

const styles = stylex.create({
  root: {
    display: "flex",
    alignItems: "stretch",
    color: tokens.colorText,
    borderRadius: 6,
    transition: "background-color .24s, color .2s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  current: { backgroundColor: tokens.colorPrimarySoft, color: tokens.colorPrimarySoftText },
  open: {
    backgroundColor: `var(--nav-selected, ${tokens.colorPrimary})`,
    color: `var(--nav-ink, ${tokens.colorPrimaryContrastText})`,
  },
  trigger: {
    minHeight: 44,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    paddingInline: "clamp(10px, 1vw, 18px)",
    backgroundColor: "transparent",
    border: "none",
    borderRadius: "inherit",
    color: "inherit",
    fontWeight: 610,
    fontSize: "inherit",
    letterSpacing: "inherit",
    fontFamily: "inherit",
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid currentColor", outlineOffset: -3 },
  },
  arrowButton: {
    minWidth: 32,
    paddingInline: "4px 12px",
    "@media (pointer: coarse)": { minWidth: 44 },
  },
  chevron: {
    transition: "transform .28s cubic-bezier(.2,.7,.2,1)",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  chevronOpen: { transform: "rotate(180deg)" },
  panel: {
    position: "absolute",
    top: "100%",
    right: 0,
    minWidth: "100%",
    // Gaps between columns must not cover the buttons or film underneath.
    pointerEvents: "none",
    paddingTop: 10,
    display: "flex",
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 5,
    zIndex: tokens.zAppbar,
  },
});

/** Keep each index reachable as a link, with its own independent disclosure control. */
export default function NavDropdown({
  item,
  currentPath,
  lang,
  open,
  onEnter,
  onLeave,
  onNavigate,
}: NavDropdownProps) {
  const t = useT(lang);
  const sectionActive = isItemActive(currentPath, item);
  const panelId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const focusEdge = useRef<"first" | "last" | null>(null);
  const pinned = useRef(false);
  const focusItem = useCallback((last: boolean) => {
    const links = panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    if (links?.length) links[last ? links.length - 1 : 0].focus();
  }, []);

  useLayoutEffect(() => {
    if (!open) pinned.current = false;
    if (open && focusEdge.current) focusItem(focusEdge.current === "last");
    focusEdge.current = null;
  }, [open, focusItem]);

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (panel.current?.contains(event.target as Node)) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const last = event.key === "ArrowUp";
    if (open) focusItem(last);
    else {
      focusEdge.current = last ? "last" : "first";
      onEnter();
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the native link and disclosure share a hover area
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onKeyDown={handleKey}
      {...stylex.props(styles.root, sectionActive && styles.current, open && styles.open)}
    >
      {item.path && (
        <NavLink
          href={routeUrl(item.path, lang)}
          variant="barTrigger"
          onNavigate={onNavigate}
          current={sectionActive ? (currentPath === item.path ? "page" : "true") : undefined}
        >
          {t(item.titleKey)}
        </NavLink>
      )}
      <button
        type="button"
        aria-label={t(item.titleKey)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          if (open && pinned.current) onNavigate();
          else {
            pinned.current = true;
            onEnter();
          }
        }}
        {...stylex.props(styles.trigger, Boolean(item.path) && styles.arrowButton)}
      >
        {!item.path && t(item.titleKey)}
        <ChevronDown
          size={15}
          strokeWidth={1.7}
          aria-hidden="true"
          {...stylex.props(styles.chevron, open && styles.chevronOpen)}
        />
      </button>
      {open && (
        <div id={panelId} ref={panel} {...stylex.props(styles.panel)}>
          <NavFlyout item={item} lang={lang} currentPath={currentPath} onNavigate={onNavigate} />
        </div>
      )}
    </div>
  );
}
