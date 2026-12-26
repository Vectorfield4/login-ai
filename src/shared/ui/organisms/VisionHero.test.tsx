import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { portraitGate, visionScenes } from "../../data/visionScenes";
import { VisionHero } from "./VisionHero";

const scroll = vi.hoisted(() => ({
  create: vi.fn(),
  kill: vi.fn(),
}));

vi.mock("gsap", () => ({ default: { registerPlugin: vi.fn() } }));
vi.mock("gsap/ScrollTrigger", () => ({ default: { create: scroll.create } }));

const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();
let setInView: (isIntersecting: boolean) => void;

beforeEach(() => {
  vi.clearAllMocks();
  scroll.create.mockReturnValue({ start: 0, end: 1400, kill: scroll.kill });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        callback: (entries: Pick<IntersectionObserverEntry, "isIntersecting">[]) => void,
      ) {
        setInView = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function home(lang: "ru" | "en" = "ru") {
  const { container, unmount } = render(
    <VisionHero lang={lang} id="vision" scenes={visionScenes} />,
  );
  const [video, training, duet] = container.querySelectorAll("video");
  const chapters = within(screen.getByRole("navigation")).getAllByRole("link");
  return { container, video, training, duet, chapters, unmount };
}

describe("VisionHero", () => {
  it("показывает три зацикленных ролика, загружая только активный", () => {
    const { container, video, training, duet, chapters } = home();
    expect(container.querySelectorAll("video")).toHaveLength(3);
    expect(duet).not.toHaveAttribute("src");
    expect(video).toHaveAttribute("src", visionScenes[0].film?.desktop);
    expect(training).not.toHaveAttribute("src");
    expect(container.querySelectorAll("img")).toHaveLength(3);
    expect(chapters).toHaveLength(3);
    expect(chapters[0]).toHaveAttribute("aria-current", "step");
    expect(chapters[1]).toHaveAttribute("href", "/ru/services/corporate-ai-training/");
    expect(chapters[2]).toHaveAttribute("href", "/ru/services/speech-analytics/");
    for (const film of [video, training, duet]) {
      expect(film.autoplay && film.loop && film.muted && film.playsInline).toBe(true);
      expect(film.controls).toBe(false);
    }
    expect(play).toHaveBeenCalledOnce();
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByRole("link", { name: "Обсудить задачу" })).toHaveAttribute(
      "data-open-contact-form",
      "true",
    );
  });

  it("меняет главу при прокрутке, не перематывает фильм и снимает обработчики", () => {
    const { video, training, duet, chapters, unmount } = home();
    const update = scroll.create.mock.calls[0][0].onUpdate;
    video.currentTime = 2.8;
    act(() => update({ progress: 0.2 }));
    expect(video.currentTime).toBe(2.8);
    expect(pause).not.toHaveBeenCalled();
    act(() => update({ progress: 0.45 }));
    expect(pause).toHaveBeenCalledOnce();
    expect(pause.mock.contexts).toEqual([video]);
    expect(play.mock.contexts).toEqual([video, training]);
    expect(training).toHaveAttribute("src", visionScenes[1].film?.desktop);
    expect(chapters[1]).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("heading")).toHaveTextContent("Обучение работе с ИИ");
    expect(screen.getByRole("link", { name: "Как это работает" })).toHaveAttribute(
      "href",
      "/ru/services/corporate-ai-training/",
    );
    training.currentTime = 3.2;
    act(() => update({ progress: 0.7 }));
    expect(training.currentTime).toBe(3.2);
    act(() => update({ progress: 1 }));
    expect(pause.mock.contexts).toEqual([video, training]);
    expect(play.mock.contexts).toEqual([video, training, duet]);
    duet.currentTime = 5.5;
    act(() => update({ progress: 0.87 }));
    expect(duet.currentTime).toBe(5.5);
    expect(screen.getByRole("heading")).toHaveTextContent("Работа с людьми");
    act(() => update({ progress: 0.5 }));
    expect(training.currentTime).toBe(3.2);
    act(() => update({ progress: 0 }));
    expect(play.mock.contexts).toEqual([video, training, duet, training, video]);
    expect(video.currentTime).toBe(2.8);
    unmount();
    expect(scroll.kill).toHaveBeenCalledOnce();
  });

  it("переходит сразу к нужному решению и сохраняет язык ссылок", () => {
    const jump = vi.spyOn(window, "scrollTo");
    const { training, duet, chapters } = home("en");
    fireEvent.click(chapters[2]);
    expect(duet).toHaveAttribute("src", visionScenes[2].film?.desktop);
    expect(training).not.toHaveAttribute("src");
    expect(jump).toHaveBeenCalledWith({ top: 1400, behavior: "instant" });
    expect(chapters[2]).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/en/services/speech-analytics/",
    );
    fireEvent.click(chapters[0]);
    expect(screen.getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/en/solutions/computer-vision/",
    );
  });

  it("загружает только лёгкую версию ролика для узкого экрана", () => {
    const match = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...match(query),
      matches: query === "(max-width: 900px)",
    }));
    const { video, training, duet, chapters } = home();
    expect(video).toHaveAttribute("src", visionScenes[0].film?.mobile);
    fireEvent.click(chapters[1]);
    expect(training).toHaveAttribute("src", visionScenes[1].film?.mobile);
    expect(pause).toHaveBeenCalledOnce();
    fireEvent.click(chapters[2]);
    expect(duet).toHaveAttribute("src", visionScenes[2].film?.mobile);
    fireEvent.click(chapters[0]);
    expect(play.mock.contexts).toEqual([video, training, duet, video]);
    expect(video).toHaveAttribute("src", visionScenes[0].film?.mobile);
  });

  it("при повороте сохраняет позицию в главе, но не возвращает читателя от новостей", () => {
    const refresh = vi.fn();
    scroll.create.mockReturnValue({ start: 0, end: 1400, kill: scroll.kill, refresh });
    const jump = vi.spyOn(window, "scrollTo");
    const { container, chapters, unmount } = home();
    const track = container.querySelector("#vision")?.firstElementChild as HTMLElement;
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(390);
    const y = vi.spyOn(window, "scrollY", "get").mockReturnValue(700);
    vi.spyOn(track, "getBoundingClientRect").mockReturnValue(new DOMRect(0, -700, 844, 1000));
    fireEvent.click(chapters[1]);
    jump.mockClear();
    fireEvent(window, new Event("resize"));
    expect(jump).toHaveBeenCalledWith({ top: 305, behavior: "instant" });
    expect(refresh).toHaveBeenCalledOnce();
    y.mockReturnValue(1550);
    fireEvent(window, new Event("resize"));
    expect(jump).toHaveBeenCalledOnce();
    unmount();
    y.mockReturnValue(700);
    fireEvent(window, new Event("resize"));
    expect(jump).toHaveBeenCalledOnce();
  });

  it("кадрирует диалог вертикально и сохраняет время при повороте телефона", () => {
    const match = window.matchMedia;
    const events = new EventTarget();
    const upright = {
      ...match(portraitGate),
      matches: true,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: vi.fn(events.removeEventListener.bind(events)),
    };
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
      query === portraitGate ? upright : match(query),
    );
    const { chapters, container, duet } = home();
    const portrait = visionScenes[2].film?.portrait;
    expect(container.querySelector("picture source")).toHaveAttribute("srcset", portrait?.poster);
    fireEvent.click(chapters[2]);
    expect(duet).toHaveAttribute("src", portrait?.src);
    duet.currentTime = 2.45;
    upright.matches = false;
    act(() => {
      events.dispatchEvent(new Event("change"));
    });
    expect(duet).toHaveAttribute("src", visionScenes[2].film?.desktop);
    expect(duet.currentTime).toBe(2.45);
    fireEvent.click(chapters[0]);
    expect(upright.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("открывает третью главу по прямой ссылке без загрузки первых двух роликов", () => {
    const jump = vi.spyOn(window, "scrollTo");
    const initial = location.href;
    try {
      window.history.replaceState(null, "", "#people-operations");
      const { video, training, duet, chapters } = home();
      expect(jump).toHaveBeenCalledWith({ top: 1400, behavior: "instant" });
      expect(duet).toHaveAttribute("src", visionScenes[2].film?.desktop);
      expect(play.mock.contexts).toEqual([duet]);
      expect(video).not.toHaveAttribute("src");
      expect(training).not.toHaveAttribute("src");
      expect(chapters[2]).toHaveAttribute("aria-current", "step");
      window.history.replaceState(null, "", "#ai-training");
      fireEvent(window, new HashChangeEvent("hashchange"));
      expect(play.mock.contexts).toEqual([duet, training]);
    } finally {
      window.history.replaceState(null, "", initial);
    }
  });

  it("после обновления сразу выбирает сохранённую главу и не подгружает первую", () => {
    window.history.replaceState({ source: "home" }, "", "/");
    const first = home();
    fireEvent.click(first.chapters[2]);
    expect(window.history.state).toEqual({ source: "home", visionChapter: "people-operations" });
    expect(location.hash).toBe("");
    first.unmount();
    play.mockClear();
    const { video, training, duet } = home();
    expect(screen.getByRole("heading")).toHaveTextContent("Работа с людьми");
    expect(play.mock.contexts).toEqual([duet]);
    expect(video).not.toHaveAttribute("src");
    expect(training).not.toHaveAttribute("src");
  });

  it("не перезапускает заголовок на границе глав при отскоке трекпада", () => {
    home();
    const update = scroll.create.mock.calls[0][0].onUpdate;
    const first = screen.getByRole("heading");
    for (const progress of [0.251, 0.248, 0.26, 0.245]) {
      act(() => update({ progress }));
      expect(screen.getByRole("heading")).toBe(first);
    }
    act(() => update({ progress: 0.29 }));
    const second = screen.getByRole("heading");
    expect(second).toHaveTextContent("Обучение работе с ИИ");
    act(() => update({ progress: 0.241 }));
    expect(screen.getByRole("heading")).toBe(second);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("восстанавливает главу по позиции страницы после возврата из раздела", () => {
    const { chapters } = home();
    const refresh = scroll.create.mock.calls[0][0].onRefresh;
    act(() => refresh({ progress: 0.99 }));
    expect(chapters[2]).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("heading")).toHaveTextContent("Работа с людьми");
    expect(screen.getByRole("link", { name: "Как это работает" })).toHaveAttribute(
      "href",
      "/ru/services/speech-analytics/",
    );
  });

  it("возобновляет показ с того же кадра только на видимой вкладке и в области просмотра", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    const { video, unmount } = home();
    video.currentTime = 6.25;
    act(() => setInView(true));
    expect(play).toHaveBeenCalledOnce();
    act(() => setInView(false));
    expect(pause).toHaveBeenCalledOnce();
    hidden.mockReturnValue(true);
    act(() => setInView(true));
    expect(play).toHaveBeenCalledOnce();
    hidden.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    expect(play).toHaveBeenCalledTimes(2);
    expect(video.currentTime).toBe(6.25);
    unmount();
    fireEvent(document, new Event("visibilitychange"));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("возвращает первый кадр, если браузер не может воспроизвести ролик", () => {
    const { container, video } = home();
    const poster = container.querySelector("img");
    const posterStyle = poster?.className;
    expect(poster).toHaveAttribute("src", visionScenes[0].poster);
    fireEvent.playing(video);
    expect(poster?.className).not.toBe(posterStyle);
    fireEvent.error(video);
    expect(poster?.className).toBe(posterStyle);
    expect(video.controls).toBe(false);
  });

  it("сохраняет навигацию без загрузки ролика в режиме экономии трафика", () => {
    vi.stubGlobal(
      "navigator",
      Object.create(navigator, {
        connection: { value: { saveData: true } },
      }),
    );
    const { video, training, duet, chapters } = home();
    fireEvent.click(chapters[1]);
    expect(training).not.toHaveAttribute("src");
    expect(video).not.toHaveAttribute("src");
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(chapters[2]);
    expect(duet).not.toHaveAttribute("src");
    expect(screen.getByRole("heading")).toHaveTextContent("Работа с людьми");
    fireEvent.click(chapters[0]);
    expect(video).not.toHaveAttribute("src");
  });

  it("оставляет три доступные обложки без видео и закрепления при снижении движения", () => {
    const original = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...original(query),
      matches: query.includes("prefers-reduced-motion"),
    }));
    const { video, training, duet, chapters } = home();
    fireEvent.click(chapters[1]);
    expect(training).not.toHaveAttribute("src");
    expect(video).not.toHaveAttribute("src");
    expect(play).not.toHaveBeenCalled();
    expect(scroll.create).not.toHaveBeenCalled();
    expect(chapters[1]).toHaveAttribute("aria-current", "step");
    fireEvent.click(chapters[2]);
    expect(duet).not.toHaveAttribute("src");
    expect(chapters[2]).toHaveAttribute("aria-current", "step");
  });
});
