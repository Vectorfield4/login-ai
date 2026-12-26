import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import stylex from "@stylexjs/unplugin/vite";
import { defineConfig } from "astro/config";
import { dropDraftLinks } from "./src/app/integrations/dropDraftLinks";

const srcRoot = fileURLToPath(new URL("./src", import.meta.url));

const robotsIntegration = () => ({
  name: "robots-txt",
  hooks: {
    "astro:build:done": async ({ dir, site }: { dir: URL; site?: URL }) => {
      const baseUrl = site?.href ?? "https://loginai.ru";
      const robotsContent = `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap-index.xml", baseUrl).href}\n`;
      await writeFile(new URL("robots.txt", dir), robotsContent, "utf-8");
    },
  },
});

/**
 * Конфиг Astro: SSG-сборка в dist, интеграции react/sitemap/robots, StyleX через
 * unplugin-плагин, алиас `@` → src/.
 */
export default defineConfig({
  site: "https://loginai.ru",
  outDir: "dist",
  srcDir: "./src",
  trailingSlash: "always",
  image: {
    dangerouslyProcessSVG: true,
  },
  build: {
    inlineStylesheets: "never",
  },
  // Inline links to a not-yet-published entity are unwrapped to plain text by
  // this post-build pass; block relations are dropped by the entity getters.
  // See plan, section 7.
  integrations: [
    react(),
    sitemap({
      filter: (page) => !["/ru/", "/ru/404/", "/en/404/"].includes(new URL(page).pathname),
    }),
    robotsIntegration(),
    dropDraftLinks(),
  ],
  vite: {
    // StyleX-плагин: компилирует stylex.create/build в CSS на этапе сборки.
    // useCSSLayers держит вывод в @layer, чтобы не конфликтовать с легаси-CSS.
    // aliases: бейл-плагин резолвит тему через относительный/абсолютный путь,
    // поэтому `@/*` маппится на абсолютный каталог src (как resolve.alias ниже).
    plugins: [stylex({ useCSSLayers: true, aliases: { "@/*": `${srcRoot}/*` } })],
    // Алиас для чтения фикстур/словарей/констант из src: фикстуры используют
    // внутренние `@/...` импорты (constants, svg-ассеты), ссылки идут в src/.
    resolve: {
      alias: { "@": srcRoot },
    },
  },
  i18n: {
    defaultLocale: "ru",
    locales: ["ru", "en"],
    // Both languages have explicit [lang] routes. The extra Russian home
    // at / must remain directly accessible alongside /ru/ and /en/.
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
