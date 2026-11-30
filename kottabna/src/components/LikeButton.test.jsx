import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LikeButton from "./LikeButton";

describe("LikeButton", () => {
  it("increments the counter on click", async () => {
    render(<LikeButton />);
    const button = screen.getByRole("button");
    expect(button.textContent).toContain("0");
    await userEvent.click(button);
    expect(button.textContent).toContain("1");
  });
});
