import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import catalog from "../../../assets/images/solutions/supporting/catalog.json";
import { getSolutionSupportingImages } from "./solutionSupportingImages";

const solutionSlugs = ["ai-training", "computer-vision", "people-operations"] as const;

describe("изображения решений", () => {
  it("связывает по две иллюстрации с каждым решением на русском и английском", () => {
    for (const slug of solutionSlugs) {
      const russian = getSolutionSupportingImages(slug, "ru");
      const english = getSolutionSupportingImages(slug, "en");

      expect(russian).toHaveLength(2);
      expect(english).toHaveLength(2);
      expect(russian.map(({ image }) => image.src)).toEqual(english.map(({ image }) => image.src));
      expect(russian.every(({ alt }) => alt.trim().length > 0)).toBe(true);
      expect(english.every(({ alt }) => alt.trim().length > 0)).toBe(true);
      expect(russian.map(({ alt }) => alt)).not.toEqual(english.map(({ alt }) => alt));
    }
  });

  it("хранит локальные источники, происхождение и изображения нужного размера", () => {
    expect(catalog).toHaveLength(solutionSlugs.length * 2);

    for (const item of catalog) {
      expect(item.provenance.trim().length).toBeGreaterThan(0);
      expect(item.sourceAsset.startsWith("assets/images/")).toBe(true);
      expect(item.alt.ru.trim().length).toBeGreaterThan(0);
      expect(item.alt.en.trim().length).toBeGreaterThan(0);

      const supportingPath = join(process.cwd(), "assets/images/solutions/supporting", item.file);
      const sourcePath = join(process.cwd(), item.sourceAsset);
      const bytes = readFileSync(supportingPath);
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.readUInt32BE(16)).toBeGreaterThanOrEqual(1200);
      expect(bytes.readUInt32BE(20)).toBeGreaterThanOrEqual(630);
      expect(readFileSync(sourcePath).equals(bytes)).toBe(true);
    }
  });
});
