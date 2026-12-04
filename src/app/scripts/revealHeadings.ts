import { gsap } from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const revealedSelector = "[data-reveal], .prose h2, .prose h3, .prose h4";

export function revealHeadings(root: ParentNode = document): void {
  const headings = Array.from(root.querySelectorAll<HTMLElement>(revealedSelector));
  if (headings.length === 0) return;

  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    for (const heading of headings) {
      gsap.fromTo(
        heading,
        { y: 8, filter: "blur(2px)" },
        {
          y: 0,
          filter: "blur(0px)",
          duration: 0.55,
          ease: "expo.out",
          immediateRender: false,
          scrollTrigger: { trigger: heading, start: "top 85%", once: true },
          clearProps: "transform,filter",
        },
      );
    }
  });
}
