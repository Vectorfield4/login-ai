import * as stylex from "@stylexjs/stylex";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import type { AppLang } from "@/shared/hooks/useT";
import type { DeliverableItem } from "@/shared/types/content";
import { Grid } from "../atoms/Grid";
import { DeliverableRow } from "../molecules/DeliverableRow";

/**
 * Состав поставки: сетка компонентов «что входит», одна колонка на мобильном,
 * две на широком экране. Внутренний блок — страница оборачивает его в
 * собственный Section/BlockSection (не задаёт собственный фон).
 */
const styles = stylex.create({
  dossier: {
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacing1,
  },
});

export function DeliverablesBlock({
  items,
  lang,
  presentation = "cards",
}: {
  items: DeliverableItem[];
  lang: AppLang;
  presentation?: "cards" | "dossier";
}) {
  if (!items.length) return null;
  return (
    <Grid
      container
      spacing={presentation === "dossier" ? 1 : 3}
      style={presentation === "dossier" ? styles.dossier : undefined}
      itemScope
      itemType={schemaIri(SCHEMA_TYPE.itemList)}
    >
      {items.map((item, index) => (
        <Grid key={item.title} item size={12} md={presentation === "dossier" ? 12 : 6}>
          <DeliverableRow
            lang={lang}
            title={item.title}
            text={item.text}
            position={index + 1}
            presentation={presentation}
          />
        </Grid>
      ))}
    </Grid>
  );
}

export default DeliverablesBlock;
