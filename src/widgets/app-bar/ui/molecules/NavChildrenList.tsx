import * as stylex from "@stylexjs/stylex";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { resolveEntityIcon } from "@/shared/data/iconCatalog";
import { routeUrl } from "@/shared/data/routes";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import {
  childPath,
  currentServiceSlug,
  type NavChild,
  type NavItem,
  resolveChildPath,
} from "../../model/nav";
import NavLink from "../atoms/NavLink";

type NavChildrenListProps = {
  item: NavItem;
  currentPath: string;
  lang: AppLang;
  onNavigate: () => void;
};

const styles = stylex.create({
  groupRow: { display: "flex", alignItems: "center" },
  groupLink: { flexGrow: 1 },
  toggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    flexShrink: 0,
    padding: 0,
    border: "none",
    backgroundColor: "transparent",
    color: tokens.colorText,
    cursor: "pointer",
    borderRadius: tokens.radiusShape,
    ":hover": { backgroundColor: tokens.colorActionHover },
    ":focus-visible": { outline: "2px solid currentColor" },
  },
  chevron: {
    transition: "transform .25s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  chevronOpen: { transform: "rotate(180deg)" },
  nested: { display: "flex", flexDirection: "column" },
  nestedItem: { paddingInlineStart: tokens.spacing4 },
});

function symbol(child: NavChild) {
  const Icon = typeof child.icon === "string" ? resolveEntityIcon(child.icon) : child.icon;
  return Icon ? <Icon size={17} /> : undefined;
}

/** The touch drawer deliberately stops at service groups. */
export default function NavChildrenList({
  item,
  currentPath,
  lang,
  onNavigate,
}: NavChildrenListProps) {
  const t = useT(lang);
  const slug = currentServiceSlug(currentPath);
  const holds = (child: NavChild) => !!slug && !!child.serviceSlugs?.includes(slug);
  const contains = (child: NavChild) =>
    holds(child) ||
    child.children?.some((entry) => currentPath === resolveChildPath(child.path, entry));
  const [open, setOpen] = useState(() => item.children?.find(contains)?.slug);
  return (
    <>
      {item.allKey && item.path && (
        <NavLink
          variant="subItem"
          tone="primary"
          href={routeUrl(item.path, lang)}
          current={item.path === currentPath ? "page" : undefined}
          active={item.path === currentPath}
          onNavigate={onNavigate}
        >
          {t(item.allKey)}
        </NavLink>
      )}
      {item.children?.map((child) => {
        const path = childPath(item, child);
        const current = currentPath === path;
        const expanded = open === child.slug;
        return (
          <div key={child.slug}>
            <div {...stylex.props(styles.groupRow)}>
              <NavLink
                variant="subItem"
                style={styles.groupLink}
                icon={symbol(child)}
                target={child.target}
                active={current || contains(child)}
                underline={current}
                current={current ? "page" : undefined}
                onNavigate={onNavigate}
                href={routeUrl(path, lang)}
              >
                {t(child.titleKey)}
              </NavLink>
              {child.children && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-label={t(child.titleKey)}
                  onClick={() => setOpen(expanded ? undefined : child.slug)}
                  {...stylex.props(styles.toggle)}
                >
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    {...stylex.props(styles.chevron, expanded && styles.chevronOpen)}
                  />
                </button>
              )}
            </div>
            {expanded && child.children && (
              <div {...stylex.props(styles.nested)}>
                {child.children.map((entry) => {
                  const target = resolveChildPath(path, entry);
                  const selected = currentPath === target;
                  return (
                    <NavLink
                      key={entry.slug}
                      variant="subItem"
                      style={styles.nestedItem}
                      href={routeUrl(target, lang)}
                      target={entry.target}
                      icon={symbol(entry)}
                      active={selected || holds(entry)}
                      underline={selected}
                      current={selected ? "page" : undefined}
                      onNavigate={onNavigate}
                    >
                      {t(entry.titleKey)}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
