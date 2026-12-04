import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalculatorActions } from "./CalculatorActions";

describe("CalculatorActions", () => {
  it("sends both actions to contacts with configuration and distinct goals", () => {
    render(<CalculatorActions config="volume=12" lang="en" />);
    const primary = screen.getByRole("link", { name: "Discuss the project" });
    const secondary = screen.getByRole("link", { name: "Ask a question" });
    expect(primary).toHaveAttribute("href", "/en/contacts/?config=volume%3D12");
    expect(primary).toHaveAttribute("data-ym-goal", "calculator_primary");
    expect(secondary).toHaveAttribute("href", "/en/contacts/?config=volume%3D12");
    expect(secondary).toHaveAttribute("data-ym-goal", "calculator_secondary");
  });
});
