import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Chart from "./Chart";

afterEach(() => cleanup());

describe("Blood pressure chart", () => {
  it("displays the chart image", () => {
    render(<Chart sys={110} dia={70} />);

    expect(
      screen.getByAltText("Blood pressure classification chart"),
    ).toBeTruthy();
  });

  it("positions the dot correctly for 110/70", () => {
    render(<Chart sys={110} dia={70} />);

    const dot = screen.getByRole("img", { name: "Reading 110 over 70" });

    expect(parseFloat(dot.style.left)).toBeCloseTo(55.72, 2);
    expect(parseFloat(dot.style.top)).toBeCloseTo(54.67, 2);
  });

  it("updates the dot when readings change", () => {
    const { rerender } = render(<Chart sys={110} dia={70} />);

    const firstDot = screen.getByRole("img", {
      name: "Reading 110 over 70",
    });
    const firstX = firstDot.style.left;
    const firstY = firstDot.style.top;

    rerender(<Chart sys={150} dia={90} />);

    const updatedDot = screen.getByRole("img", {
      name: "Reading 150 over 90",
    });

    expect(updatedDot.style.left).not.toBe(firstX);
    expect(updatedDot.style.top).not.toBe(firstY);
  });

  it("displays the dot at the correct position for 100/60", () => {
    render(<Chart sys={100} dia={60} />);

    const dot = screen.getByRole("img", {
      name: "Reading 100 over 60",
    });

    expect(parseFloat(dot.style.left)).toBeCloseTo(42.12, 2);
    expect(parseFloat(dot.style.top)).toBeCloseTo(60.75, 2);
  });
});
