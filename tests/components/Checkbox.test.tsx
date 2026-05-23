import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Checkbox } from "../../src/components/atoms/Checkbox";

describe("Checkbox Atom Component", () => {
  it("renders the label correctly", () => {
    render(<Checkbox checked={false} onChange={() => {}} label="Complete Assignment" />);
    expect(screen.getByText("Complete Assignment")).toBeInTheDocument();
  });

  it("calls onChange when clicked", () => {
    const handleChange = vi.fn();
    render(<Checkbox checked={false} onChange={handleChange} label="Click me" />);
    
    const clickTarget = screen.getByText("Click me");
    fireEvent.click(clickTarget);

    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it("does not trigger onChange when disabled is true", () => {
    const handleChange = vi.fn();
    render(<Checkbox checked={false} onChange={handleChange} label="Disabled task" disabled={true} />);
    
    const clickTarget = screen.getByText("Disabled task");
    fireEvent.click(clickTarget);

    expect(handleChange).not.toHaveBeenCalled();
  });
});
