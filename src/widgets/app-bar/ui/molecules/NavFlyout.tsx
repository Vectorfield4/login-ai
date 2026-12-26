import * as stylex from "@stylexjs/stylex";
import { LayoutGrid } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { resolveEntityIcon } from "@/shared/data/iconCatalog";
import { routeUrl } from "@/shared/data/routes";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { useViewportFit } from "@/shared/hooks/useViewportFit";
import { currentServiceSlug, type NavChild, type NavItem, resolveChildPath } from "../../model/nav";
import NavLink from "../atoms/NavLink";

type Props = {
  item: NavItem;
  currentPath: string;
  lang: AppLang;
  onNavigate: () => void;
};

const unfold = stylex.keyframes({
  from: { transform: "translateY(-9px)", opacity: 0 },
  to: { transform: "translateY(0)", opacity: 1 },
});

const styles = stylex.create({
  column: {
    position: "relative",
    pointerEvents: "auto",
    display: "grid",
    gap: 3,
    flexShrink: 0,
    width: "clamp(330px, 27vw, 455px)",
    maxHeight: "calc(100dvh - 100px)",
    overflowY: "auto",
    scrollbarWidth: "thin",
    overscrollBehavior: "contain",
    backgroundColor: `var(--nav-frame, ${tokens.colorDivider})`,
    padding: 4,
    borderRadius: 9,
  },
  deeper: { width: "clamp(195px, 21.2vw, 330px)" },
  row: (i: number) => ({
    animationName: unfold,
    animationDuration: "370ms",
    animationDelay: `${Math.min(i, 7) * 23}ms`,
    animationTimingFunction: "cubic-bezier(.16,.95,.3,1.12)",
    animationFillMode: "backwards",
    "@media (prefers-reduced-motion: reduce)": { animationName: "none" },
  }),
});

function move(event: KeyboardEvent<HTMLDivElement>) {
  const menu = event.currentTarget;
  const rows = Array.from(menu.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]'));
  if (!(event.target instanceof HTMLAnchorElement)) return;
  const i = rows.indexOf(event.target);
  if (i < 0) return;
  const destinations: Record<string, Element | null | undefined> = {
    ArrowDown: rows[(i + 1) % rows.length],
    ArrowUp: rows[(i + rows.length - 1) % rows.length],
    Home: rows[0],
    End: rows.at(-1),
    ArrowLeft: menu.nextElementSibling?.querySelector('[role="menuitem"]'),
    ArrowRight: menu.previousElementSibling?.querySelector('[aria-expanded="true"]'),
  };
  const target = destinations[event.key];
  if (target instanceof HTMLElement) {
    event.preventDefault();
    target.focus();
  }
}

function belongs(child: NavChild, path: string, current: string) {
  const service = currentServiceSlug(current);
  return (
    current === path ||
    (service && child.serviceSlugs?.includes(service)) ||
    child.children?.some((entry) => resolveChildPath(path, entry) === current)
  );
}

/** Sibling columns open towards the centre. Each scrolls within the viewport. */
function Column({
  item,
  lang,
  currentPath,
  onNavigate,
  parentOffset,
}: Props & { parentOffset?: number }) {
  const t = useT(lang);
  const { ref, offsetTop } = useViewportFit<HTMLDivElement>(parentOffset);
  const [selected, setSelected] = useState(() =>
    item.children?.find(
      (child) =>
        child.children?.length && belongs(child, resolveChildPath(item.path, child), currentPath),
    ),
  );
  const children = item.children ?? [];
  const active = item.path === currentPath;
  return (
    <>
      <div
        role="menu"
        ref={ref}
        style={{ top: offsetTop }}
        aria-label={t(item.titleKey)}
        onKeyDown={move}
        {...stylex.props(styles.column, parentOffset !== undefined && styles.deeper)}
      >
        {item.allKey && item.path && (
          <div
            role="none"
            onMouseEnter={() => setSelected(undefined)}
            onFocus={() => setSelected(undefined)}
            {...stylex.props(styles.row(0))}
          >
            <NavLink
              variant="item"
              role="menuitem"
              active={active}
              current={active ? "page" : undefined}
              href={routeUrl(item.path, lang)}
              icon={<LayoutGrid size={18} />}
              onNavigate={onNavigate}
            >
              {t(item.allKey)}
            </NavLink>
          </div>
        )}
        {children.map((child, i) => {
          const path = resolveChildPath(item.path, child);
          const current = path === currentPath;
          const Icon = typeof child.icon === "string" ? resolveEntityIcon(child.icon) : child.icon;
          const branch = !!child.children?.length;
          const show = () => setSelected(branch ? child : undefined);
          const row = styles.row(i + (item.allKey ? 1 : 0));
          const link = (
            <NavLink
              key={child.slug}
              style={branch ? undefined : row}
              onMouseEnter={branch ? undefined : show}
              onFocus={branch ? undefined : show}
              href={routeUrl(path, lang)}
              target={child.target}
              variant="item"
              role="menuitem"
              expanded={branch ? selected === child : undefined}
              active={!!belongs(child, path, currentPath)}
              underline={current}
              current={current ? "page" : undefined}
              icon={Icon ? <Icon size={18} strokeWidth={1.7} /> : undefined}
              onNavigate={onNavigate}
            >
              {t(child.titleKey)}
            </NavLink>
          );
          return branch ? (
            <div
              role="none"
              key={child.slug}
              onMouseEnter={show}
              onFocus={show}
              {...stylex.props(row)}
            >
              {link}
            </div>
          ) : (
            link
          );
        })}
      </div>
      {selected && (
        <Column
          key={selected.slug}
          item={selected}
          parentOffset={offsetTop}
          currentPath={currentPath}
          lang={lang}
          onNavigate={onNavigate}
        />
      )}
    </>
  );
}

export default function NavFlyout(props: Props) {
  return <Column {...props} />;
}
