import * as stylex from "@stylexjs/stylex";
import { YM_GOALS } from "@/shared/data/ymGoals";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Button, Typography } from "@/shared/ui/atoms";

interface NewsEmptyStateProps {
  lang: AppLang;
  /** Link to the contacts page, already localized. */
  contactsHref: string;
}

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: tokens.spacing2,
    maxWidth: "60ch",
  },
});

/**
 * Заглушка индекса новостей, когда в локали ещё нет опубликованных статей
 * (или все файлы помечены `draft: true`). Ссылка на контакты оставляет
 * страницу полезной, а не пустой.
 */
export function NewsEmptyState({ lang, contactsHref }: NewsEmptyStateProps) {
  const t = useT(lang);
  return (
    <div {...stylex.props(styles.root)}>
      <Typography variant="h3" component="h2">
        {t("newsPage.emptyTitle")}
      </Typography>
      <Typography variant="body1" color="textSecondary">
        {t("newsPage.emptyText")}
      </Typography>
      <Button href={contactsHref} variant="contained" ymGoal={YM_GOALS.newsEmptyState}>
        {t("newsPage.relatedButton")}
      </Button>
    </div>
  );
}
