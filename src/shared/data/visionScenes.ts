export interface VisionScene {
  slug: string;
  detailPath: string;
  label: string;
  headline: string;
  description: string;
  poster: string;
  film?: { desktop: string; mobile: string; portrait?: { poster: string; src: string } };
}

export const portraitGate = "(max-aspect-ratio: 4/5)";

/** Order on the home page. Still frames remain usable without a film or JavaScript. */
export const visionScenes: VisionScene[] = [
  {
    slug: "computer-vision",
    detailPath: "/solutions/computer-vision",
    label: "solutions.computer-vision.navTitle",
    headline: "home.vision.sight",
    description: "home.vision.sightText",
    poster: "/media/vision/hover.webp",
    film: { desktop: "/media/vision/hover.mp4", mobile: "/media/vision/hover-small.mp4" },
  },
  {
    slug: "ai-training",
    detailPath: "/services/corporate-ai-training",
    label: "solutions.ai-training.navTitle",
    headline: "home.vision.training",
    description: "home.vision.trainingText",
    poster: "/media/vision/training.webp",
    film: {
      desktop: "/media/vision/training.mp4",
      mobile: "/media/vision/training-small.mp4",
    },
  },
  {
    slug: "people-operations",
    detailPath: "/services/speech-analytics",
    label: "solutions.people-operations.navTitle",
    headline: "home.vision.people",
    description: "home.vision.peopleText",
    poster: "/media/vision/duet.webp",
    film: {
      desktop: "/media/vision/duet.mp4",
      mobile: "/media/vision/duet-small.mp4",
      portrait: {
        poster: "/media/vision/duet-portrait.webp",
        src: "/media/vision/duet-portrait.mp4",
      },
    },
  },
];
