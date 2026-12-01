import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button primitive", () => {
  it("renders variants, sizes, and retains label with aria-busy while loading", async () => {
    const onClick = vi.fn();
    const { container } = render(
      <Button variant="primary" size="md" loading onClick={onClick}>
        Submitting
      </Button>
    );

    const btn = screen.getByRole("button", { name: "Submitting" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");

    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("supports keyboard activation and asChild link rendering", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="secondary" onClick={onClick}>
        Continue
      </Button>
    );

    const btn = screen.getByRole("button", { name: "Continue" });
    btn.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);

    const { container } = render(
      <Button asChild variant="outline">
        <a href="/chat">Open chat</a>
      </Button>
    );
    expect(screen.getByRole("link", { name: "Open chat" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
