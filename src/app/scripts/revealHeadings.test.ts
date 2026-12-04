import { gsap } from "gsap";
import { afterEach, describe, expect, it } from "vitest";
import { revealHeadings } from "./revealHeadings";

const realMatchMedia = window.matchMedia;

function matchOnly(queries: string[]) {
  window.matchMedia = ((query: string) => ({
    matches: queries.includes(query),
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

function renderPage() {
  document.body.innerHTML = `
    <h1 data-reveal>Заголовок страницы</h1>
    <div class="prose"><h2>Заголовок статьи</h2></div>
  `;
  return {
    hero: document.querySelector("h1") as HTMLElement,
    article: document.querySelector(".prose h2") as HTMLElement,
  };
}

afterEach(() => {
  window.matchMedia = realMatchMedia;
  document.body.innerHTML = "";
  for (const tween of gsap.globalTimeline.getChildren(true)) tween.kill();
});

describe("revealHeadings", () => {
  it("оставляет текст целым и доступным для скринридера", () => {
    matchOnly(["(prefers-reduced-motion: no-preference)"]);
    const { hero } = renderPage();

    revealHeadings(document.body);

    expect(hero.textContent).toBe("Заголовок страницы");
    expect(hero.querySelector("span")).toBeNull();
    expect(hero.getAttribute("aria-label")).toBeNull();
  });

  it("анимирует заголовки статей без разбиения на слова", () => {
    matchOnly(["(prefers-reduced-motion: no-preference)"]);
    const { article } = renderPage();

    revealHeadings(document.body);

    expect(article.textContent).toBe("Заголовок статьи");
    expect(article.querySelector("span")).toBeNull();
  });

  it("не создаёт анимацию при включённом уменьшении движения", () => {
    matchOnly([]);
    const { hero } = renderPage();

    revealHeadings(document.body);

    expect(hero.textContent).toBe("Заголовок страницы");
    expect(hero.querySelector("span")).toBeNull();
  });
});
