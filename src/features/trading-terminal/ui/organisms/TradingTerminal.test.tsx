import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { YM_GOAL_TARGETS, YM_GOALS } from "@/shared/data/ymGoals";
import { TradingTerminal } from "./TradingTerminal";

const createRenderer = vi.hoisted(() => vi.fn());
vi.mock("../../model/terminalRenderer", () => ({ createTerminalRenderer: createRenderer }));

const props = {
  title: "servicePage.featuresTitle",
  description: "servicePage.alertInterest",
  tagline: "servicePage.fitTitle",
};

afterEach(() => vi.unstubAllGlobals());

describe("Торговый терминал", () => {
  it.each(["ru", "en"] as const)("выводит оффер и контакты без WebGL и JS (%s)", (lang) => {
    const root = document.createElement("div");
    root.innerHTML = renderToStaticMarkup(<TradingTerminal lang={lang} {...props} />);
    expect(root.querySelector("h1[itemprop=name]")?.textContent).toBeTruthy();
    expect(root.querySelector("[itemprop=description]")?.textContent).toBeTruthy();
    expect(root.textContent).not.toMatch(/servicePage\.|tradingTerminal\./);
    expect(root.querySelector("a[data-ym-goal]")).toHaveAttribute("href", `/${lang}/contacts/`);
    expect(root.querySelector("img")).toHaveAttribute("src", "/models/trading/terminal.webp");
    expect(root.querySelector("button")).toBeNull();
  });

  it("останавливает и возобновляет демо, отправляет цель только при первой остановке", () => {
    const ym = vi.fn();
    vi.stubGlobal("ym", ym);
    render(<TradingTerminal lang="ru" {...props} />);
    const toggle = screen.getByRole("button", { name: /обрыв связи/i });
    expect(ym).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(screen.getByRole("status")).toHaveTextContent(/заявки заблокированы/i);
    expect(ym).toHaveBeenCalledWith(
      109615934,
      "reachGoal",
      YM_GOAL_TARGETS[YM_GOALS.tradingTerminal],
      { lang: "ru", page: window.location.pathname, placement: YM_GOALS.tradingTerminal },
    );
    fireEvent.click(screen.getByRole("button", { name: /восстановить связь/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/связь установлена/i);
    fireEvent.click(toggle);
    expect(ym).toHaveBeenCalledTimes(1);
  });

  it("отключает 3D при ограничении движения и восстанавливает после отмены", async () => {
    const changes = new EventTarget();
    vi.stubGlobal("matchMedia", () => Object.assign(changes, { matches: false }));
    vi.stubGlobal("WebGL2RenderingContext", class {});
    const dispose = vi.fn();
    const play = vi.fn();
    createRenderer.mockResolvedValue({ play, dispose });
    const { unmount } = render(<TradingTerminal lang="ru" {...props} />);
    function allowMotion(matches: boolean) {
      act(() => {
        changes.dispatchEvent(Object.assign(new Event("change"), { matches }));
      });
    }

    expect(createRenderer).not.toHaveBeenCalled();
    allowMotion(true);
    await waitFor(() => expect(play).toHaveBeenCalledWith(false));
    allowMotion(false);
    expect(dispose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button"));
    allowMotion(true);
    await waitFor(() => expect(play).toHaveBeenCalledWith(true));
    unmount();
    expect(dispose).toHaveBeenCalledTimes(2);
  });

  it("отдаёт локальную модель с независимыми свечами и постер", () => {
    const glb = readFileSync("public/models/trading/terminal.glb");
    expect(glb.toString("ascii", 0, 4)).toBe("glTF");
    expect(glb.length).toBeLessThan(800_000);
    const gltf = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
    expect(
      gltf.nodes.filter(({ name }: { name: string }) => name.startsWith("Candle")),
    ).toHaveLength(11);
    expect(gltf.buffers).toHaveLength(1);
    expect(gltf.buffers[0].uri).toBeUndefined();
    expect(readFileSync("public/models/trading/terminal.webp").toString("ascii", 8, 12)).toBe(
      "WEBP",
    );
  });
});
