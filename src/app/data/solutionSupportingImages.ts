import type { ImageMetadata } from "astro";
import type { AppLang } from "@/shared/hooks/useT";
import imageCatalog from "../../../assets/images/solutions/supporting/catalog.json";

type CatalogEntry = {
  solution: string;
  file: string;
  sourceAsset: string;
  provenance: string;
  alt: Record<AppLang, string>;
};

export type SolutionSupportingImage = {
  image: ImageMetadata;
  alt: string;
};

type LocalizedSolutionSupportingImage = {
  image: ImageMetadata;
  alt: Record<AppLang, string>;
};

const catalog = imageCatalog as CatalogEntry[];
const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  "../../../assets/images/solutions/supporting/**/*.png",
  { eager: true },
);

const imagesBySolution = new Map<string, LocalizedSolutionSupportingImage[]>();

for (const entry of catalog) {
  const suffix = `/supporting/${entry.file.replaceAll("\\", "/")}`;
  const imageModule = Object.entries(imageModules).find(([path]) =>
    path.replaceAll("\\", "/").endsWith(suffix),
  )?.[1];

  if (!imageModule?.default) {
    throw new Error(`Missing solution supporting image: ${entry.file}`);
  }

  const images = imagesBySolution.get(entry.solution) ?? [];
  images.push({ image: imageModule.default, alt: entry.alt });
  imagesBySolution.set(entry.solution, images);
}

export function getSolutionSupportingImages(
  slug: string,
  lang: AppLang,
): SolutionSupportingImage[] {
  return (
    imagesBySolution.get(slug)?.map((item) => ({
      image: item.image,
      alt: item.alt[lang],
    })) ?? []
  );
}
