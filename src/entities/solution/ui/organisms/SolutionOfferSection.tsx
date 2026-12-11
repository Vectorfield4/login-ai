import * as stylex from "@stylexjs/stylex";
import { SCHEMA_TYPE, schemaIri } from "@/shared/data/schema";
import { YM_GOALS } from "@/shared/data/ymGoals";
import { tokens } from "@/shared/design/tokens.stylex.ts";
import { Button } from "@/shared/ui/atoms/Button";
import { Container } from "@/shared/ui/atoms/Container";
import { Grid } from "@/shared/ui/atoms/Grid";
import { Section } from "@/shared/ui/atoms/Section";
import Stack from "@/shared/ui/atoms/Stack";
import { Typography } from "@/shared/ui/atoms/Typography";

interface SolutionOfferSectionProps {
  title: string;
  tagline: string;
  description: string;
  image?: string;
  serviceId: string;
  contactHref: string;
  contactLabel: string;
}

const styles = stylex.create({
  section: {
    paddingBlock: "clamp(2rem, 4vw, 3rem) 1.5rem",
    "@media (max-width: 640px)": { paddingBlock: "1.25rem 0.75rem" },
  },
  container: { maxWidth: 1280 },
  title: { maxWidth: "20ch", overflowWrap: "anywhere" },
  tagline: { maxWidth: "62ch" },
  cover: {
    display: "block",
    width: "100%",
    aspectRatio: "16 / 9",
    objectFit: "cover",
    borderRadius: tokens.radiusBorder,
  },
});

/** First viewport shared by every published solution. */
export function SolutionOfferSection({
  title,
  tagline,
  description,
  image,
  serviceId,
  contactHref,
  contactLabel,
}: SolutionOfferSectionProps) {
  return (
    <Section
      id="offer"
      style={styles.section}
      itemScope
      itemProp="mainEntity"
      itemType={schemaIri(SCHEMA_TYPE.service)}
      itemID={serviceId}
    >
      <Container style={styles.container}>
        <Grid container alignItems="center" spacing={3}>
          <Grid item size={12} md={image ? 7 : 12}>
            <Stack gap={2}>
              <Typography variant="h2" component="h1" itemProp="name" style={styles.title}>
                {title}
              </Typography>
              <Typography variant="h6" component="p" color="textSecondary" style={styles.tagline}>
                {tagline}
              </Typography>
              <meta itemProp="description" content={description} />
              <Stack direction="row" gap={1}>
                <Button
                  href={contactHref}
                  variant="contained"
                  size="large"
                  ymGoal={YM_GOALS.solutionDetailOffer}
                >
                  {contactLabel}
                </Button>
              </Stack>
            </Stack>
          </Grid>
          {image ? (
            <Grid item size={12} md={5}>
              <img className={stylex.props(styles.cover).className} src={image} alt="" />
            </Grid>
          ) : null}
        </Grid>
      </Container>
    </Section>
  );
}
