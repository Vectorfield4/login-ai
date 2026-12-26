import type { StyleXStyles } from "@stylexjs/stylex";
import * as stylex from "@stylexjs/stylex";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { tokens } from "@/shared/design/tokens.stylex.ts";

/**
 * Visual form of the link: a bar entry, a bar entry with a chevron, an item of
 * the bar dropdown, a drawer entry, or a nested drawer entry.
 */
export type NavLinkVariant = "bar" | "barTrigger" | "item" | "drawer" | "subItem";

type NavLinkProps = {
  href: string;
  target?: "_blank" | "_self";
  children: ReactNode;
  variant?: NavLinkVariant;
  /** Highlights the entry of the open section. */
  active?: boolean;
  /** Underlines the active entry. Off for ancestor groups that only carry the tint. */
  underline?: boolean;
  /** `aria-current` value: the current page or the open section. */
  current?: "page" | "true";
  /** Accent tone for "all entries" links. */
  tone?: "default" | "primary";
  /** Optional inline icon (no circular background), e.g. a service menu entry. */
  icon?: ReactNode;
  expanded?: boolean;
  onNavigate?: () => void;
  onMouseEnter?: () => void;
  onFocus?: () => void;
  role?: string;
  style?: StyleXStyles;
};

const styles = stylex.create({
  bar: {
    padding: `${tokens.spacing1} ${tokens.spacing2}`,
    borderRadius: "0px",
    backgroundColor: "transparent",
    border: "1px solid transparent",
    color: tokens.colorText,
    textDecoration: "none",
    fontWeight: 600,
    outline: "none",
    transition: `background-color ${tokens.durationShortest} ease, border-radius ${tokens.durationShortest} ease, border-color ${tokens.durationShortest} ease`,
    ":hover": {
      backgroundColor: tokens.colorActionHover,
      borderRadius: tokens.radiusBorder,
      borderColor: tokens.colorDivider,
    },
    ":focus-visible": {
      outline: `2px solid ${tokens.colorPrimary}`,
      outlineOffset: "2px",
    },
  },
  barTrigger: {
    display: "inline-flex",
    alignItems: "center",
    paddingInline: "clamp(12px,1.1vw,20px) 2px",
    color: "inherit",
    fontWeight: 610,
    whiteSpace: "nowrap",
    borderRadius: "inherit",
    textDecoration: "none",
    ":focus-visible": { outline: "2px solid currentColor", outlineOffset: -3 },
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "10px 15px",
    minHeight: "clamp(45px, 5.8dvh, 61px)",
    borderRadius: 7,
    backgroundColor: `var(--nav-sheet, ${tokens.colorSurface})`,
    color: tokens.colorText,
    fontSize: "clamp(15px, 1.08vw, 18px)",
    lineHeight: 1.18,
    letterSpacing: "-.013em",
    fontWeight: 570,
    textDecoration: "none",
    transition: "background-color .24s, color .2s",
    "--nav-icon": `var(--nav-selected, ${tokens.colorPrimary})`,
    ":is(:hover,:focus-visible)": {
      backgroundColor: `var(--nav-background, ${tokens.colorPrimary})`,
      color: `var(--nav-foreground, ${tokens.colorPrimaryContrastText})`,
      "--nav-icon": "currentColor",
      "--nav-step": "3px",
      "--nav-arrow": "1",
    },
    ":focus-visible": { outline: "2px solid currentColor", outlineOffset: -4 },
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  ancestor: {
    color: `var(--nav-ink, ${tokens.colorPrimaryContrastText})`,
    backgroundColor: `var(--nav-selected, ${tokens.colorPrimary})`,
    "--nav-icon": "currentColor",
  },
  rowText: {
    display: "inline-flex",
    alignItems: "center",
    gap: 13,
    transform: "translateX(var(--nav-step, 0px))",
    transition: "transform .24s cubic-bezier(.22,.61,.36,1)",
    "@media (prefers-reduced-motion: reduce)": { transition: "none", transform: "none" },
  },
  arrow: {
    flexShrink: 0,
    opacity: "var(--nav-arrow, 0)",
    transition: "opacity .2s",
    "@media (hover: none)": { opacity: 1 },
  },
  drawer: {
    padding: `${tokens.spacing2} ${tokens.spacing2}`,
    borderRadius: tokens.radiusBorder,
    color: tokens.colorText,
    textDecoration: "none",
    fontWeight: 600,
    fontSize: tokens.sizeBody1,
  },
  subItem: {
    padding: `${tokens.spacing1} ${tokens.spacing2}`,
    paddingInlineStart: tokens.spacing4,
    borderRadius: tokens.radiusBorder,
    color: tokens.colorTextSecondary,
    textDecoration: "none",
    fontWeight: 500,
    fontSize: tokens.sizeBody2,
  },
  primary: {
    color: tokens.colorPrimary,
    fontWeight: 600,
  },
  activeTint: {
    backgroundColor: tokens.colorPrimarySoft,
    color: tokens.colorPrimarySoftText,
    fontWeight: 700,
  },
  activeUnderline: {
    boxShadow: `inset 0 -2px 0 ${tokens.colorPrimary}`,
  },
  withIcon: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing1,
  },
  icon: {
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    color: `var(--nav-icon, ${tokens.colorPrimary})`,
  },
});

/** Tint-only active state, shared with the drawer disclosure button, a `<button>`. */
export const activeNavLinkTint = styles.activeTint;
/** Underline that marks the current page, shared with the drawer disclosure button. */
export const activeNavLinkUnderline = styles.activeUnderline;
/** Full active state of a current page: tint plus underline. */
export const activeNavLink = [activeNavLinkTint, activeNavLinkUnderline] as const;

/** A navigation link: the single element every menu entry of the app shell is built from. */
export default function NavLink({
  href,
  target,
  children,
  variant = "bar",
  active = false,
  underline = true,
  current,
  tone = "default",
  icon,
  expanded,
  onNavigate,
  onMouseEnter,
  onFocus,
  role,
  style,
}: NavLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      onClick={onNavigate}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      role={role}
      aria-current={current}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? undefined : "menu"}
      {...stylex.props(
        styles[variant],
        tone === "primary" && styles.primary,
        active && styles.activeTint,
        active && underline && styles.activeUnderline,
        expanded && styles.ancestor,
        style,
      )}
    >
      {variant === "item" ? (
        <>
          <span {...stylex.props(styles.rowText)}>
            {icon && (
              <span aria-hidden="true" {...stylex.props(styles.icon)}>
                {icon}
              </span>
            )}
            <span>{children}</span>
          </span>
          {expanded === undefined ? (
            <ArrowUpRight size={17} aria-hidden="true" {...stylex.props(styles.arrow)} />
          ) : (
            <ChevronLeft size={16} aria-hidden="true" />
          )}
        </>
      ) : icon ? (
        <span {...stylex.props(styles.withIcon)}>
          <span {...stylex.props(styles.icon)} aria-hidden="true">
            {icon}
          </span>
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </a>
  );
}
