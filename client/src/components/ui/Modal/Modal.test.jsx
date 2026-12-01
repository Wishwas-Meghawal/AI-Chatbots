import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

describe("Modal & ConfirmDialog", () => {
  it("opens, passes axe a11y checks, closes on Escape, and fires confirm", async () => {
    const onConfirm = vi.fn();

    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete chat?"
          description="This permanently removes all messages."
          confirmLabel="Delete"
          onConfirm={onConfirm}
        />
      );
    }

    const { baseElement } = render(<Harness />);
    expect(screen.getByRole("dialog", { name: "Delete chat?" })).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
