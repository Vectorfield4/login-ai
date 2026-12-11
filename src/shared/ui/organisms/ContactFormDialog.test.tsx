import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ContactFormDialog } from "./ContactFormDialog";

describe("ContactFormDialog", () => {
  afterEach(() => {
    window.contactFormDialogReady = false;
  });

  it("открывает форму на нужном языке и передаёт конфигурацию калькулятора", () => {
    render(<ContactFormDialog lang="en" />);

    expect(window.contactFormDialogReady).toBe(true);
    fireEvent(window, new CustomEvent("contact-form:open", { detail: { config: "volume=12" } }));

    expect(screen.getByRole("dialog", { name: "Discuss your project" })).toBeInTheDocument();
    expect(screen.getByTitle("Discuss your project")).toHaveAttribute(
      "src",
      "https://forms.yandex.ru/cloud/6b1c6ab2c45c07a1e9de1f7c?iframe=1&config=volume%3D12",
    );
  });

  it("закрывается клавишей Escape и локализованной кнопкой", () => {
    render(<ContactFormDialog lang="ru" />);
    fireEvent(window, new CustomEvent("contact-form:open"));
    expect(screen.getByRole("dialog", { name: "Обсудить проект" })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent(window, new CustomEvent("contact-form:open"));
    fireEvent.click(screen.getByRole("button", { name: "Закрыть форму" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
