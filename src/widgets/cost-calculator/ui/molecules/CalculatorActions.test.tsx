import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalculatorActions } from "./CalculatorActions";

describe("CalculatorActions", () => {
  it("отправляет основное действие в диалог, а вторичное оставляет без цели", () => {
    render(<CalculatorActions config="volume=12" lang="en" />);
    const primary = screen.getByRole("link", { name: "Discuss the project" });
    const secondary = screen.getByRole("link", { name: "Ask a question" });
    expect(primary).toHaveAttribute("href", "/en/contacts/?config=volume%3D12");
    expect(primary).toHaveAttribute("data-ym-goal", "calculator_primary");
    expect(secondary).toHaveAttribute("href", "/en/contacts/?config=volume%3D12");
    expect(secondary).toHaveAttribute("data-open-contact-form", "true");
    expect(secondary).not.toHaveAttribute("data-ym-goal");
  });
});
