import * as stylex from "@stylexjs/stylex";
import { ChevronDown, ChevronRight } from "lucide-react";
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
import NavFlyout from "./NavFlyout";

type NavChildrenListProps = {
  item: NavItem;
  currentPath: string;
  lang: AppLang;
  /** `item` — entries of the bar dropdown, `subItem` — nested drawer entries. */
  variant: "item" | "subItem";
  /** `menuitem` inside the bar dropdown; the drawer list carries no roles. */
  itemRole?: "menuitem";
  onNavigate?: () => void;
};

const styles = stylex.create({
  group: { position: "relative" },
  groupRow: { display: "flex", alignItems: "center" },
  groupLink: { flexGrow: 1 },
  toggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    padding: 0,
    border: "none",
    backgroundColor: "transparent",
    color: tokens.colorTextSecondary,
    cursor: "pointer",
    borderRadius: tokens.radiusShape,
    ":hover": { backgroundColor: tokens.colorActionHover },
  },
  indicator: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    color: tokens.colorTextSecondary,
  },
  chevron: { transition: `transform ${tokens.durationShortest} ease` },
  chevronOpen: { transform: "rotate(180deg)" },
  nested: { display: "flex", flexDirection: "column" },
  nestedItem: { paddingInlineStart: tokens.spacing4 },
});

function toIcon(icon: NavChild["icon"]) {
  if (!icon) return undefined;
  return typeof icon === "string" ? resolveEntityIcon(icon) : icon;
}

/** "All entries" link, then the flat or grouped entry list of a nav section. */
export default function NavChildrenList({
  item,
  currentPath,
  lang,
  variant,
  itemRole,
  onNavigate,
}: NavChildrenListProps) {
  const t = useT(lang);
  const isDropdown = variant === "item";
  const sectionCurrent = item.path !== undefined && currentPath === item.path;
  const serviceSlug = currentServiceSlug(currentPath);
  const isCurrent = (path: string) => currentPath === path;
  const holdsCurrent = (child: NavChild) =>
    Boolean(serviceSlug && child.serviceSlugs?.includes(serviceSlug)) ||
    (child.children ?? []).some((entry) => isCurrent(resolveChildPath(child.path, entry)));

  const [openGroup, setOpenGroup] = useState<string | null>(
    () => item.children?.find(holdsCurrent)?.slug ?? null,
  );
  const [openNested, setOpenNested] = useState<string | null>(null);

  const allLink =
    item.allKey && item.path ? (
      <NavLink
        href={routeUrl(item.path, lang)}
        variant={variant}
        tone="primary"
        role={itemRole}
        active={sectionCurrent}
        current={sectionCurrent ? "page" : undefined}
        onNavigate={onNavigate}
      >
        {t(item.allKey)}
      </NavLink>
    ) : null;

  const childLinks = (item.children ?? []).map((child) => {
    if (child.children) {
      const groupCurrent = isCurrent(resolveChildPath(item.path, child));
      const groupHoldsCurrent = holdsCurrent(child);
      const open = openGroup === child.slug;
      const Icon = toIcon(child.icon);
      // Built once so both wrappers — the drawer list and the bar flyout —
      // render the same entries.
      const nestedEntries = open
        ? child.children.map((entry) => {
            const path = resolveChildPath(child.path, entry);
            const current = isCurrent(path);
            const holds = Boolean(serviceSlug && entry.serviceSlugs?.includes(serviceSlug));
            const Icon = toIcon(entry.icon);
            if (!isDropdown || !entry.children?.length) {
              return (
                <NavLink
                  key={entry.slug}
                  href={routeUrl(path, lang)}
                  target={entry.target}
                  variant={variant}
                  role={itemRole}
                  active={current || holds}
                  underline={!holds}
                  current={current ? "page" : undefined}
                  icon={Icon ? <Icon size={16} /> : undefined}
                  style={isDropdown ? undefined : styles.nestedItem}
                  onNavigate={onNavigate}
                >
                  {entry.emoji ? (
                    <>
                      <span aria-hidden="true">{entry.emoji}</span> {t(entry.titleKey)}
                    </>
                  ) : (
                    t(entry.titleKey)
                  )}
                </NavLink>
              );
            }

            const nestedOpen = openNested === entry.slug;
            return (
              <div key={entry.slug} {...stylex.props(styles.group)}>
                {/* biome-ignore lint/a11y/noStaticElementInteractions: hover expands the group */}
                <div
                  onMouseEnter={() => setOpenNested(entry.slug)}
                  {...stylex.props(styles.groupRow)}
                >
                  <NavLink
                    href={routeUrl(path, lang)}
                    variant={variant}
                    role={itemRole}
                    active={current || holds}
                    underline={false}
                    current={current ? "page" : undefined}
                    icon={Icon ? <Icon size={16} /> : undefined}
                    style={styles.groupLink}
                    onNavigate={onNavigate}
                  >
                    {t(entry.titleKey)}
                  </NavLink>
                  <span aria-hidden="true" {...stylex.props(styles.indicator)}>
                    <ChevronRight size={16} />
                  </span>
                </div>
                {nestedOpen ? (
                  <NavFlyout>
                    {entry.children.map((service) => {
                      const servicePath = resolveChildPath(entry.path, service);
                      const serviceCurrent = isCurrent(servicePath);
                      const serviceHolds = Boolean(
                        serviceSlug && service.serviceSlugs?.includes(serviceSlug),
                      );
                      const ServiceIcon = toIcon(service.icon);
                      return (
                        <NavLink
                          key={service.slug}
                          href={routeUrl(servicePath, lang)}
                          target={service.target}
                          variant={variant}
                          role={itemRole}
                          active={serviceCurrent || serviceHolds}
                          underline={!serviceHolds}
                          current={serviceCurrent ? "page" : undefined}
                          icon={ServiceIcon ? <ServiceIcon size={16} /> : undefined}
                          onNavigate={onNavigate}
                        >
                          {t(service.titleKey)}
                        </NavLink>
                      );
                    })}
                  </NavFlyout>
                ) : null}
              </div>
            );
          })
        : null;

      return (
        <div key={child.slug} {...stylex.props(isDropdown && styles.group)}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: hover expands the group */}
          <div
            onMouseEnter={
              isDropdown
                ? () => {
                    setOpenGroup(child.slug);
                    setOpenNested(null);
                  }
                : undefined
            }
            {...stylex.props(styles.groupRow)}
          >
            <NavLink
              href={routeUrl(resolveChildPath(item.path, child), lang)}
              variant={variant}
              role={itemRole}
              active={groupCurrent || groupHoldsCurrent}
              underline={false}
              current={groupCurrent ? "page" : undefined}
              icon={Icon ? <Icon size={16} /> : undefined}
              style={styles.groupLink}
              onNavigate={onNavigate}
            >
              {t(child.titleKey)}
            </NavLink>
            {isDropdown ? (
              <span aria-hidden="true" {...stylex.props(styles.indicator)}>
                <ChevronRight size={16} />
              </span>
            ) : (
              <button
                type="button"
                aria-expanded={open}
                aria-label={t(child.titleKey)}
                onClick={() => {
                  setOpenGroup(open ? null : child.slug);
                  setOpenNested(null);
                }}
                {...stylex.props(styles.toggle)}
              >
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  {...stylex.props(styles.chevron, open && styles.chevronOpen)}
                />
              </button>
            )}
          </div>
          {open ? (
            isDropdown ? (
              <NavFlyout>{nestedEntries}</NavFlyout>
            ) : (
              <div {...stylex.props(styles.nested)}>{nestedEntries}</div>
            )
          ) : null}
        </div>
      );
    }

    const Icon = toIcon(child.icon);
    const path = childPath(item, child);
    const childCurrent = isCurrent(path);
    return (
      <NavLink
        key={child.slug}
        href={routeUrl(path, lang)}
        variant={variant}
        role={itemRole}
        active={childCurrent}
        current={childCurrent ? "page" : undefined}
        icon={Icon ? <Icon size={16} /> : undefined}
        onNavigate={onNavigate}
      >
        {child.emoji ? (
          <>
            <span aria-hidden="true">{child.emoji}</span> {t(child.titleKey)}
          </>
        ) : (
          t(child.titleKey)
        )}
      </NavLink>
    );
  });

  return (
    <>
      {allLink}
      {childLinks}
    </>
  );
}
