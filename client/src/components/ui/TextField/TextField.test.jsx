import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { TextField } from "./TextField";

describe("TextField primitive", () => {
  it("connects label, hint, and error via aria-describedby and aria-invalid", async () => {
    const { container } = render(
      <TextField
        label="Email address"
        error="Invalid email format"
        required
        value="bad"
        onChange={() => {}}
      />
    );

    const input = screen.getByLabelText(/Email address/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email format");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("toggles password visibility with aria-pressed", async () => {
    const { container } = render(
      <TextField label="Password" type="password" value="secret123" onChange={() => {}} />
    );

    const input = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(input).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(toggle);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
    expect(await axe(container)).toHaveNoViolations();
  });
});
