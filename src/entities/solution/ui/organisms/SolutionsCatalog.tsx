import * as stylex from "@stylexjs/stylex";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import type { AppLang } from "@/shared/hooks/useT";
import { Container } from "@/shared/ui/atoms/Container";
import { Grid } from "@/shared/ui/atoms/Grid";
import { Section } from "@/shared/ui/atoms/Section";
import { SectionHeader } from "@/shared/ui/molecules/SectionHeader";
import type { Solution } from "../../model/solutions";
import { SolutionCard } from "./SolutionCard";

interface SolutionsCatalogProps {
  lang: AppLang;
  title: string;
  subtitle: string;
  solutions: Array<Pick<Solution, "slug" | "navTitle" | "tagline" | "image">>;
}

const styles = stylex.create({
  section: {
    paddingBlock: `${tokens.spacing4} ${tokens.spacing6}`,
    "@media (max-width: 640px)": { paddingBlock: `${tokens.spacing3} ${tokens.spacing5}` },
  },
  header: {
    maxWidth: 760,
    marginInline: 0,
    marginBlockEnd: tokens.spacing3,
    textAlign: "start",
  },
});

/** Catalog layout keeps the buyer's choice and every solution card in one owned section. */
export function SolutionsCatalog({ lang, title, subtitle, solutions }: SolutionsCatalogProps) {
  return (
    <Section alt style={styles.section}>
      <Container>
        <SectionHeader title={title} subtitle={subtitle} align="start" style={styles.header} />
        <Grid container spacing={3} equalRows itemScope itemType={schemaIri(SCHEMA_TYPE.itemList)}>
          {solutions.map((solution, index) => (
            <Grid item key={solution.slug} size={12} sm={6} md={4}>
              <SolutionCard solution={solution} lang={lang} position={index + 1} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Section>
  );
}
