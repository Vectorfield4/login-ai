import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { Container } from "../atoms/Container";
import { Section } from "../atoms/Section";
import { SectionHeader } from "../molecules/SectionHeader";

type BlockSectionProps = {
  alt?: boolean;
  /** Let the content own its frame when it spans the viewport. */
  fullBleed?: boolean;
  /** Anchor id, e.g. `calculator` for a deep link. */
  id?: string;
  /** Rendered section title (already translated). */
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  semanticType?: string;
  children: ReactNode;
};

const styles = stylex.create({ fullBleed: { paddingBlock: 0 } });

/**
 * Content section shell: Section (alternating background) + Container +
 * an optional header + the block body. Page sections (cases, investors) use
 * it as a common frame.
 */
export function BlockSection({
  alt,
  fullBleed,
  id,
  title,
  eyebrow,
  subtitle,
  semanticType,
  children,
}: BlockSectionProps) {
  const content = (
    <>
      {title ? <SectionHeader eyebrow={eyebrow} title={title} subtitle={subtitle} /> : null}
      {children}
    </>
  );
  return (
    <Section alt={alt} id={id} semanticType={semanticType} style={fullBleed && styles.fullBleed}>
      {fullBleed ? content : <Container>{content}</Container>}
    </Section>
  );
}
