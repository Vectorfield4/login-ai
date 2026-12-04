import * as stylex from "@stylexjs/stylex";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { type AppLang, useT } from "@/shared/hooks/useT";
import type { PrecedentItem } from "@/shared/types/content";
import { Card, CardContent } from "@/shared/ui/atoms/Card";
import { Grid } from "@/shared/ui/atoms/Grid";
import { Typography } from "@/shared/ui/atoms/Typography";

const styles = stylex.create({
  card: { height: "100%", display: "flex", flexDirection: "column" },
  content: { flexGrow: 1, display: "flex", flexDirection: "column", gap: tokens.spacing1 },
});

export function PrecedentBlock({ items, lang }: { items: PrecedentItem[]; lang: AppLang }) {
  const t = useT(lang);
  return (
    <Grid container spacing={3}>
      {items.map((item) => (
        <Grid key={item.title} item size={12} md={4}>
          <Card style={styles.card}>
            <CardContent style={styles.content}>
              <Typography variant="h6" component="p" color="primary">
                {t(item.metricValue)}
              </Typography>
              <Typography variant="body2">{t(item.metricLabel)}</Typography>
              <Typography variant="body2" color="textSecondary">
                {t(item.text)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
